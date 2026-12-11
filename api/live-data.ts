import type { IncomingMessage, ServerResponse } from 'node:http';
import { fetchAllLiveData } from '../server/liveDataService.js';

export default async function handler(
  _req: IncomingMessage,
  res: ServerResponse
) {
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
}
