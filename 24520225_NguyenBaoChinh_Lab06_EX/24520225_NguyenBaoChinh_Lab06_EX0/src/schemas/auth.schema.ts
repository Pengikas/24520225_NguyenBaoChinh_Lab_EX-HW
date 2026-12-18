import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

export const signUpSchema = signInSchema.extend({
  username: z
    .string()
    .trim()
    .min(3, 'Username phải có ít nhất 3 ký tự')
    .max(30, 'Username tối đa 30 ký tự'),
});

export type SignInPayload = z.infer<typeof signInSchema>;
export type SignUpPayload = z.infer<typeof signUpSchema>;

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}
