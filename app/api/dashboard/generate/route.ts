import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { generateConfigWithAutoAssignment } from "@/lib/ip-management";
import { generationSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const payload = generationSchema.parse(await request.json());
    const result = await generateConfigWithAutoAssignment({
      userId: user.id,
      rangeId: payload.rangeId,
      templateId: payload.templateId,
      status: payload.status,
      hostname: payload.hostname,
      description: payload.description,
      userName: user.loginId
    });

    return NextResponse.json({
      ok: true,
      assignedIp: result.assignedIp.address,
      renderedText: result.renderedText,
      cidr: result.range.cidr,
      templateName: result.template.name,
      historyId: result.history.id
    });
  } catch (error) {
    return apiError(error);
  }
}
