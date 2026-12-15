import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { installMock } from './mock/server.mjs';

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/web-todo/' : '/',
  plugins: [
    react(),
    { name: 'course-mock', configureServer: installMock, configurePreviewServer: installMock },
  ],
}));
