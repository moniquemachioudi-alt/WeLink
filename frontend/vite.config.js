import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // only matters when running `npm run dev` on my own laptop
  // `npm run build` ignores this, so it doesn't affect the common server
  server: {
    proxy: {
      // anything the app sends to /backend/... gets passed on to my local PHP server
      // on the common server /backend is already there, so same code works in both places
      '/backend': {
        // my local PHP server, start it from the backend folder with: php -S localhost:8000
        target: 'http://localhost:8000',

        // makes the request look like it was meant for the target (just keep this on)
        changeOrigin: true,

        // local PHP doesn't have a /backend folder in its urls, so cut it off
        // /backend/login.php -> /login.php
        rewrite: (path) => path.replace(/^\/backend/, ''),
      },
    },
  },
})
