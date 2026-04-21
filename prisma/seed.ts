import bcrypt from "bcrypt";
import { PrismaClient, UserRole } from "@prisma/client";
import { deriveRangeMetadata, expandCidrToIpRecords } from "../lib/ip";

const prisma = new PrismaClient();

async function main() {
  await prisma.history.deleteMany();
  await prisma.ipAddress.deleteMany();
  await prisma.cidrRange.deleteMany();
  await prisma.session.deleteMany();
  await prisma.template.deleteMany();
  await prisma.user.deleteMany();

  const adminPasswordHash = await bcrypt.hash("Admin1234!", 10);
  const userPasswordHash = await bcrypt.hash("User1234!", 10);

  const [admin, user] = await Promise.all([
    prisma.user.create({
      data: {
        loginId: "admin",
        passwordHash: adminPasswordHash,
        role: UserRole.ADMIN
      }
    }),
    prisma.user.create({
      data: {
        loginId: "user1",
        passwordHash: userPasswordHash,
        role: UserRole.USER
      }
    })
  ]);

  const cidr = "10.200.86.0/24";
  const metadata = deriveRangeMetadata(cidr);

  const range = await prisma.cidrRange.create({
    data: {
      userId: user.id,
      cidr,
      includeReservedAddresses: false,
      subnetMask: metadata.subnetMask,
      gateway: metadata.gateway,
      networkAddress: metadata.networkAddress,
      broadcastAddress: metadata.broadcastAddress
    }
  });

  const ipRecords = expandCidrToIpRecords({
    cidr,
    includeReservedAddresses: false
  });

  await prisma.ipAddress.createMany({
    data: ipRecords.map((item) => ({
      userId: user.id,
      rangeId: range.id,
      address: item.address,
      numericAddress: BigInt(item.numericAddress)
    }))
  });

  await prisma.template.create({
    data: {
      name: "기본 서버 설정 템플릿",
      description: "할당된 IP와 게이트웨이를 이용해 기본 네트워크 설정을 생성합니다.",
      content: [
        "hostname {{HOSTNAME}}",
        "user {{USER_NAME}}",
        "ip {{IP_ADDRESS}}",
        "cidr {{CIDR}}",
        "mask {{SUBNET_MASK}}",
        "gateway {{GATEWAY}}",
        "date {{DATE}}"
      ].join("\n")
    }
  });

  console.log("Seed complete", {
    adminLogin: admin.loginId,
    userLogin: user.loginId,
    cidr
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
