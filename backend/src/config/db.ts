import mongoose from 'mongoose';

const MONGO_URI = process.env.MONGO_URI as string;

export async function connectDB(): Promise<void> {
  await mongoose.connect(MONGO_URI, { dbName: 'analytics' });
  console.log('MongoDB connected');
}
