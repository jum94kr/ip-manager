import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { deriveRangeMetadata, expandCidrToIpRecords } from "@/lib/ip";
import { prisma } from "@/lib/prisma";
import { cidrRangeCreateSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    await requireApiAdmin();
    const payload = cidrRangeCreateSchema.parse(await request.json());
    const ipRecords = expandCidrToIpRecords(payload);

    if (ipRecords.length === 0) {
      throw new Error("선택한 CIDR에서 생성 가능한 IP가 없습니다.");
    }

    const metadata = deriveRangeMetadata(payload.cidr);

    const result = await prisma.$transaction(async (tx) => {
      const range = await tx.cidrRange.create({
        data: {
          userId: payload.userId,
          cidr: payload.cidr,
          includeReservedAddresses: payload.includeReservedAddresses,
          subnetMask: metadata.subnetMask,
          gateway: metadata.gateway,
          networkAddress: metadata.networkAddress,
          broadcastAddress: metadata.broadcastAddress
        }
      });

      await tx.ipAddress.createMany({
        data: ipRecords.map((item) => ({
          userId: payload.userId,
          rangeId: range.id,
          address: item.address,
          numericAddress: BigInt(item.numericAddress)
        }))
      });

      return range;
    });

    return NextResponse.json({ ok: true, range: result });
  } catch (error) {
    return apiError(error);
  }
}
