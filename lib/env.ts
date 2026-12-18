import { z } from 'zod';

// ===== Граница 3: переменные окружения =====
const apiEnv = z.object({
  DUMMYJSON_URL: z.url({ error: 'DUMMYJSON_URL должен быть корректным URL' }).default('https://dummyjson.com'),
});
const authEnv = z.object({
  AUTH_SECRET: z.string({ error: 'Задайте AUTH_SECRET в .env.local' }).min(16, 'AUTH_SECRET должен быть не короче 16 символов'),
});

let cached: z.infer<typeof apiEnv> | undefined;
export const getEnv = () => (cached ??= apiEnv.parse(process.env));
export const assertAuthEnv = () => authEnv.parse(process.env);
