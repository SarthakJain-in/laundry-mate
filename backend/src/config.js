import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/laundry_mate',
  jwtSecret: process.env.JWT_SECRET,
  isProduction: process.env.NODE_ENV === 'production',
};

if (!config.jwtSecret) {
  throw new Error('JWT_SECRET is missing. Copy .env.example to .env and set it.');
}
