export type Role = 'user' | 'admin';
export type Action = 'create' | 'update' | 'delete';

const RULES: Record<Action, Role[]> = {
  create: ['user', 'admin'],
  update: ['user', 'admin'],
  delete: ['admin'],
};

/** Единая таблица прав: её используют и интерфейс, и сервер. */
export const can = (role: Role | null | undefined, action: Action): boolean => !!role && RULES[action].includes(role);
