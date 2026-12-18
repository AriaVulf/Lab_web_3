import type { NextConfig } from 'next';

const config: NextConfig = {
  cacheComponents: true, // включает директиву 'use cache'
  turbopack: { root: process.cwd() }, // убирает предупреждение о нескольких lockfile
};
export default config;
