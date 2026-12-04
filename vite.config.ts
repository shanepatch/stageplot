import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// PWA (offline + install) is added in milestone 6.
export default defineConfig({
  plugins: [react()],
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
