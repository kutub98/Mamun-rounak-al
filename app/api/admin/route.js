// app/api/admin/users/route.js
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import User from '@/models/authModel';
import Patient from '@/models/patientModel';
import Doctor from '@/models/doctorModel';
import Staff from '@/models/staffModel';
import connectDB from '@/lib/mongodb';

export async function GET(request) {
  try {
    await connectDB();
    
    // Verify admin access
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    if (decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Get all users with their profile data
    const users = await User.find().select('-password');
    
    const usersWithProfiles = await Promise.all(
      users.map(async (user) => {
        let profileData = null;
        
        switch (user.role) {
          case 'patient':
            profileData = await Patient.findOne({ userId: user._id });
            break;
          case 'doctor':
            profileData = await Doctor.findOne({ userId: user._id });
            break;
          case 'staff':
            profileData = await Staff.findOne({ userId: user._id });
            break;
        }
        
        return {
          auth: user,
          profile: profileData
        };
      })
    );

    return NextResponse.json(usersWithProfiles);
  } catch (error) {
    console.error('Users fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users data' },
      { status: 500 }
    );
  }
}