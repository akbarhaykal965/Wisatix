import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/xendit': {
        target: 'https://api.xendit.co',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/xendit/, ''),
      },
    },
  },
});
