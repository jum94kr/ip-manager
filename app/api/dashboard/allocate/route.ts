import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { allocateLowestAvailableIp } from "@/lib/ip-management";
import { allocationSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const payload = allocationSchema.parse(await request.json());
    const result = await allocateLowestAvailableIp({
      userId: user.id,
      rangeId: payload.rangeId,
      status: payload.status,
      description: payload.description
    });

    return NextResponse.json({
      ok: true,
      assignedIp: result.assignedIp.address,
      cidr: result.range.cidr,
      gateway: result.range.gateway
    });
  } catch (error) {
    return apiError(error);
  }
}
