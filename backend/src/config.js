import 'dotenv/config';
import { fileURLToPath } from 'node:url';

export const config = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/laundry_mate',
  jwtSecret: process.env.JWT_SECRET,
  isProduction: process.env.NODE_ENV === 'production',
  frontendDir: fileURLToPath(new URL('../../frontend/dist', import.meta.url)),
  // Header in which the host's proxy gives the visitor's address. Leave unset without such a
  // proxy, because visitors could then fake it.
  clientIpHeader: process.env.CLIENT_IP_HEADER?.toLowerCase(),
};

if (!config.jwtSecret) {
  throw new Error('JWT_SECRET is missing. Copy .env.example to .env and set it.');
}
