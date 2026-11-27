import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // The suite is small and pure; running files one at a time keeps the output readable and
    // avoids concurrent workers competing for the same transform cache.
    fileParallelism: false,
  },
});
