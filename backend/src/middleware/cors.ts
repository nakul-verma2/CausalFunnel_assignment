import cors from 'cors';

const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    // If no origin (e.g. server-to-server or Curl) or origin is 'null' (file:// scheme in local browser)
    if (!origin || origin === 'null') {
      callback(null, true);
      return;
    }
    if (CORS_ORIGIN === '*') {
      callback(null, true);
      return;
    }
    const allowedOrigins = CORS_ORIGIN.split(',');
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, false);
    }
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  credentials: false,
});
