import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import User from '@/models/authModel';
import Patient from '@/models/patientModel';
import connectDB from '../../../../lib/mongodb';

export async function POST(request) {
  try {
    await connectDB();
    
    const { email, password, firstName, lastName, phone, dateOfBirth, gender } = await request.json();

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists with this email' },
        { status: 400 }
      );
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = new User({
      email,
      password: hashedPassword,
      role: 'patient'
    });

    const savedUser = await user.save();

    // Create patient profile
    const patient = new Patient({
      userId: savedUser._id,
      firstName,
      lastName,
      phone,
      dateOfBirth,
      gender
    });

    await patient.save();

    return NextResponse.json(
      { message: 'Patient registered successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}