import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['components/**/*.tsx', 'lib/schemas.ts', 'lib/permissions.ts', 'lib/result.ts'],
      // серверные компоненты и тривиальные обёртки не покрываем компонентными тестами
      exclude: ['components/ExtremumSection.tsx', 'components/UserMenu.tsx', 'components/Forbidden.tsx', 'components/CartsSkeleton.tsx', 'components/useNavigate.ts'],
    },
  },
});
