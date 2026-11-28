import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { handleApiRequest } from './server/apiRouter.js';

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    watch: {
      ignored: ['**/server/data/**', '**/.env*']
    }
  },
  plugins: [
    react(),
    {
      name: 'portfolio-backend-api',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (req.url && req.url.startsWith('/api')) {
            try {
              await handleApiRequest(req, res);
            } catch (err) {
              console.error('API Error in Vite middleware:', err);
              if (!res.headersSent) {
                res.statusCode = 500;
                res.end(JSON.stringify({ error: err.message }));
              }
            }
          } else {
            next();
          }
        });
      }
    }
  ],
});
