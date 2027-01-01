import { existsSync } from 'node:fs';
import path from 'node:path';
import express, { Router } from 'express';

/** Serves the built React app, so the site and the API share one address. */
export function frontend(dir) {
  const index = path.join(dir, 'index.html');
  if (!existsSync(index)) {
    throw new Error(`The frontend is not built: ${index} is missing. Run "npm run build" in frontend.`);
  }
  const router = Router();
  // Built files have a hash in their name, so browsers can keep them for good.
  router.use('/assets', express.static(path.join(dir, 'assets'), { immutable: true, maxAge: '1y', index: false }));
  router.use(express.static(dir, { index: false }));
  router.get('/{*page}', (req, res, next) => {
    if (/^\/(api|assets)(\/|$)/i.test(req.path)) return next();
    res.set('Cache-Control', 'no-cache').sendFile(index);
  });
  return router;
}
