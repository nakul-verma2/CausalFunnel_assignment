import 'dotenv/config';
import http from 'http';
import path from 'path';
import express from 'express';
import helmet from 'helmet';
import { connectDB } from './config/db';
import { corsMiddleware } from './middleware/cors';
import eventsRouter from './routes/events';
import { setupSocketIO } from './socket/emitter';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet({
  contentSecurityPolicy: false // Disabled for dev tracker integration
}));
app.use(corsMiddleware);
app.use(express.json({ limit: '10kb' }));

// Request Logger Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  if (req.method === 'POST' && req.body) {
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

// Serve Tracker script and Demo UI
app.use('/dist', express.static(path.join(__dirname, '../../tracker/dist')));
app.use('/demo', express.static(path.join(__dirname, '../../tracker/demo')));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'analytics-backend' });
});

app.use('/api/events', eventsRouter);


const httpServer = http.createServer(app);
setupSocketIO(httpServer);

async function start() {
  await connectDB();
  httpServer.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
