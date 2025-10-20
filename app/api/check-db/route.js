import connectDB from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

export async function GET() {
  try {
    await connectDB();
    const connectionState = mongoose.connection.readyState;
    if (connectionState === 1) {
      return NextResponse.json({ message: 'MongoDB is connected' });
    } else {
      return NextResponse.json({ message: 'MongoDB is not connected', state: connectionState });
    }
  } catch (error) {
    return NextResponse.json({ message: 'Error connecting to MongoDB', error: error.message }, { status: 500 });
  }
}