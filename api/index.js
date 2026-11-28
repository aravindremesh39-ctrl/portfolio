import { handleApiRequest } from '../server/apiRouter.js';

export default async function handler(req, res) {
  try {
    await handleApiRequest(req, res);
  } catch (err) {
    console.error('Vercel API Handler Error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: err.message || 'Internal Server Error' }));
    }
  }
}
