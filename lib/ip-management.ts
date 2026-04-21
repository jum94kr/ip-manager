import { IpStatus, Prisma } from "@prisma/client";
import { format } from "date-fns";
import { prisma } from "./prisma";
import { renderTemplate } from "./template";

class RetryAllocationError extends Error {}

type AllocationArgs = {
  userId: string;
  rangeId: string;
  status: IpStatus;
  description?: string;
};

type GenerateArgs = AllocationArgs & {
  templateId: string;
  hostname: string;
  userName: string;
};

async function selectAndAssignIp(
  tx: Prisma.TransactionClient,
  { userId, rangeId, status, description }: AllocationArgs
) {
  const range = await tx.cidrRange.findFirst({
    where: {
      id: rangeId,
      userId
    }
  });

  if (!range) {
    throw new Error("선택한 CIDR 대역을 찾을 수 없습니다.");
  }

  const candidate = await tx.ipAddress.findFirst({
    where: {
      userId,
      rangeId,
      status: "AVAILABLE"
    },
    orderBy: {
      numericAddress: "asc"
    }
  });

  if (!candidate) {
    throw new Error("할당 가능한 IP가 없습니다.");
  }

  const updated = await tx.ipAddress.updateMany({
    where: {
      id: candidate.id,
      status: "AVAILABLE"
    },
    data: {
      status,
      description: description || null,
      assignedAt: new Date()
    }
  });

  if (updated.count === 0) {
    throw new RetryAllocationError("다른 요청이 먼저 IP를 할당했습니다.");
  }

  const assignedIp = await tx.ipAddress.findUnique({
    where: {
      id: candidate.id
    }
  });

  if (!assignedIp) {
    throw new Error("IP 상태 반영 중 오류가 발생했습니다.");
  }

  return {
    range,
    assignedIp
  };
}

async function withRetry<T>(callback: () => Promise<T>) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await callback();
    } catch (error) {
      const prismaError = error as { code?: string };

      if (
        error instanceof RetryAllocationError ||
        prismaError?.code === "P2034"
      ) {
        continue;
      }

      throw error;
    }
  }

  throw new Error("동시 요청 처리 중 충돌이 반복되어 다시 시도해주세요.");
}

export async function allocateLowestAvailableIp(args: AllocationArgs) {
  return withRetry(() =>
    prisma.$transaction(
      async (tx) => {
        const { assignedIp, range } = await selectAndAssignIp(tx, args);
        return { assignedIp, range };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable
      }
    )
  );
}

export async function generateConfigWithAutoAssignment(args: GenerateArgs) {
  return withRetry(() =>
    prisma.$transaction(
      async (tx) => {
        const template = await tx.template.findUnique({
          where: {
            id: args.templateId
          }
        });

        if (!template) {
          throw new Error("선택한 템플릿을 찾을 수 없습니다.");
        }

        const { assignedIp, range } = await selectAndAssignIp(tx, args);

        const renderedText = renderTemplate(template.content, {
          IP_ADDRESS: assignedIp.address,
          CIDR: range.cidr,
          SUBNET_MASK: range.subnetMask,
          GATEWAY: range.gateway,
          HOSTNAME: args.hostname,
          USER_NAME: args.userName,
          DATE: format(new Date(), "yyyy-MM-dd HH:mm:ss")
        });

        const history = await tx.history.create({
          data: {
            userId: args.userId,
            templateId: template.id,
            ipAddress: assignedIp.address,
            renderedText,
            inputVariables: {
              IP_ADDRESS: assignedIp.address,
              CIDR: range.cidr,
              SUBNET_MASK: range.subnetMask,
              GATEWAY: range.gateway,
              HOSTNAME: args.hostname,
              USER_NAME: args.userName,
              DATE: format(new Date(), "yyyy-MM-dd HH:mm:ss")
            }
          }
        });

        return {
          assignedIp,
          range,
          template,
          renderedText,
          history
        };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable
      }
    )
  );
}
