import { IpStatus, UserRole } from "@prisma/client";
import { z } from "zod";
import { cidrSchema } from "./ip";

export const loginSchema = z.object({
  loginId: z.string().trim().min(1, "아이디를 입력하세요."),
  password: z.string().min(1, "비밀번호를 입력하세요.")
});

export const userCreateSchema = z.object({
  loginId: z.string().trim().min(3, "아이디는 3자 이상이어야 합니다."),
  password: z
    .string()
    .min(8, "비밀번호는 8자 이상이어야 합니다.")
    .regex(/[A-Z]/, "비밀번호에 영문 대문자를 포함하세요.")
    .regex(/[a-z]/, "비밀번호에 영문 소문자를 포함하세요.")
    .regex(/[0-9]/, "비밀번호에 숫자를 포함하세요.")
    .regex(/[^A-Za-z0-9]/, "비밀번호에 특수문자를 포함하세요."),
  role: z.nativeEnum(UserRole)
});

export const userUpdateSchema = z.object({
  role: z.nativeEnum(UserRole),
  password: z
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined)
    .refine(
      (value) =>
        !value ||
        (value.length >= 8 &&
          /[A-Z]/.test(value) &&
          /[a-z]/.test(value) &&
          /[0-9]/.test(value) &&
          /[^A-Za-z0-9]/.test(value)),
      "비밀번호를 변경하려면 대소문자/숫자/특수문자를 포함한 8자 이상이어야 합니다."
    )
});

export const cidrRangeCreateSchema = z.object({
  userId: z.string().cuid("유효한 사용자 ID가 아닙니다."),
  cidr: cidrSchema,
  includeReservedAddresses: z.boolean().default(false)
});

export const templateSchema = z.object({
  name: z.string().trim().min(2, "템플릿 이름은 2자 이상이어야 합니다."),
  description: z.string().trim().optional(),
  content: z.string().trim().min(1, "템플릿 본문을 입력하세요.")
});

export const allocationSchema = z.object({
  rangeId: z.string().cuid("유효한 대역 ID가 아닙니다."),
  status: z.nativeEnum(IpStatus),
  description: z.string().trim().optional()
});

export const generationSchema = z.object({
  rangeId: z.string().cuid("유효한 대역 ID가 아닙니다."),
  templateId: z.string().cuid("유효한 템플릿 ID가 아닙니다."),
  status: z.nativeEnum(IpStatus),
  hostname: z.string().trim().min(1, "호스트명을 입력하세요."),
  description: z.string().trim().optional()
});
