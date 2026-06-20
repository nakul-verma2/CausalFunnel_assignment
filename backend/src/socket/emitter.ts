import { Server as SocketIOServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import Redis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL as string;

export function setupSocketIO(httpServer: HttpServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || '*',
      methods: ['GET', 'POST'],
    },
    path: '/socket.io',
  });

  const subscriber = new Redis(REDIS_URL, {
    tls: REDIS_URL.startsWith('rediss') ? {} : undefined,
  });

  subscriber.subscribe('events:live', (err) => {
    if (err) console.error('Redis subscribe error:', err.message);
  });

  subscriber.on('message', (_channel: string, message: string) => {
    io.emit('event:new', JSON.parse(message));
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
}
