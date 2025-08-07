import { z } from "zod";

// リクエストスキーマ
export const createUserSchema = z.object({
  id: z.string().uuid("Invalid UUID format"),
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  email: z.string().email("Invalid email format"),
});

export const getUserParamsSchema = z.object({
  id: z.string().uuid("Invalid UUID format"),
});

// レスポンススキーマ
export const userResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const errorResponseSchema = z.object({
  error: z.string(),
  message: z.string().optional(),
});

// 型エクスポート
export type CreateUserRequest = z.infer<typeof createUserSchema>;
export type GetUserParams = z.infer<typeof getUserParamsSchema>;
export type UserResponse = z.infer<typeof userResponseSchema>;
export type ErrorResponse = z.infer<typeof errorResponseSchema>;
