import { defineConfig, type Connect } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  fetchAllLiveData,
  updateDisputeInSupabase,
} from './server/liveDataService.ts';

function readJsonBody(req: IncomingMessage): Promise<Record<string, any>> {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function registerLiveApi(middlewares: Connect.Server) {
  const handleLiveData = async (_req: IncomingMessage, res: ServerResponse) => {
    try {
      const payload = await fetchAllLiveData();
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'no-store');
      res.end(JSON.stringify({ success: true, ...payload }));
    } catch (err: any) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          success: false,
          error: err?.message || 'Failed to fetch live data',
        })
      );
    }
  };

  const handleDecision = async (req: IncomingMessage, res: ServerResponse) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.end('Method not allowed');
      return;
    }
    try {
      const body = await readJsonBody(req);
      const disputeId = String(body.disputeId || '');
      if (!disputeId) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: 'Missing disputeId' }));
        return;
      }
      const result = await updateDisputeInSupabase(disputeId, body.patch || {});
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: true, ...result }));
    } catch (err: any) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          success: false,
          error: err?.message || 'Update failed',
        })
      );
    }
  };

  middlewares.use('/admin/api/live-data', handleLiveData);
  middlewares.use('/api/live-data', handleLiveData);
  middlewares.use('/admin/api/disputes/decision', handleDecision);
  middlewares.use('/api/disputes/decision', handleDecision);
}

export default defineConfig({
  base: '/admin/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'promec-live-data-api',
      configureServer(server) {
        registerLiveApi(server.middlewares);
      },
      configurePreviewServer(server) {
        registerLiveApi(server.middlewares);
      },
    },
  ],
});
