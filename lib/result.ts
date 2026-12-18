import type { z } from 'zod';

export interface Issue { path: string; message: string }
export type Failure = { ok: false; status: 400 | 401 | 403 | 404 | 502; error: string; issues?: Issue[] };
export type Success<T> = { ok: true; data: T };
export type Result<T> = Success<T> | Failure;
export interface LoginState { error?: string; fieldErrors?: Record<string, string> }

export const toIssues = (e: z.ZodError): Issue[] => e.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
/** Первое сообщение для каждого поля. */
export const issuesToMap = (issues: Issue[]): Record<string, string> =>
  issues.reduce<Record<string, string>>((acc, i) => { acc[i.path || '_form'] ??= i.message; return acc; }, {});
