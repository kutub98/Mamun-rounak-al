import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Doctor from "@/models/doctorModel";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Generate OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Store OTP temporarily (in production, use Redis or database)
const otpStore = new Map();

export async function POST(request) {
  try {
    await connectDB();

    const { email, phone, password, otp, loginMethod } = await request.json();

    // Validate input
    if (!loginMethod || (loginMethod !== "password" && loginMethod !== "otp")) {
      return NextResponse.json(
        { success: false, error: "Invalid login method" },
        { status: 400 }
      );
    }

    if (loginMethod === "password") {
      // Password login
      if (!password) {
        return NextResponse.json(
          { success: false, error: "Password is required" },
          { status: 400 }
        );
      }

      // Find doctor by email or phone
      const doctor = await Doctor.findOne({
        $or: [{ email: email?.toLowerCase() }, { phone: phone }],
        is_active: true,
      }).select("+password");

      if (!doctor) {
        return NextResponse.json(
          { success: false, error: "Invalid credentials" },
          { status: 401 }
        );
      }

      // Verify password
      const isPasswordValid = await doctor.comparePassword(password);
      if (!isPasswordValid) {
        return NextResponse.json(
          { success: false, error: "Invalid credentials" },
          { status: 401 }
        );
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          id: doctor._id,
          email: doctor.email,
          role: "doctor",
          name: doctor.name.en,
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return NextResponse.json({
        success: true,
        message: "Login successful",
        data: {
          token,
          user: {
            id: doctor._id,
            name: doctor.name,
            email: doctor.email,
            phone: doctor.phone,
            role: "doctor",
            profile_image: doctor.profile_image,
          },
        },
      });
    } else if (loginMethod === "otp") {
      // OTP login
      if (!otp) {
        // Generate and send OTP
        const doctor = await Doctor.findOne({
          $or: [{ email: email?.toLowerCase() }, { phone: phone }],
          is_active: true,
        });

        if (!doctor) {
          return NextResponse.json(
            { success: false, error: "No account found with this email/phone" },
            { status: 404 }
          );
        }

        const generatedOTP = generateOTP();
        const otpKey = email || phone;

        // Store OTP with expiration (5 minutes)
        otpStore.set(otpKey, {
          otp: generatedOTP,
          doctorId: doctor._id,
          expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
        });

        // In production, send OTP via SMS/Email
        console.log(`OTP for ${otpKey}: ${generatedOTP}`);

        return NextResponse.json({
          success: true,
          message: "OTP sent successfully",
          data: {
            otpSent: true,
            // In development, include OTP for testing
            ...(process.env.NODE_ENV === "development" && {
              otp: generatedOTP,
            }),
          },
        });
      } else {
        // Verify OTP
        const otpKey = email || phone;
        const storedOTP = otpStore.get(otpKey);

        if (!storedOTP) {
          return NextResponse.json(
            { success: false, error: "OTP not found or expired" },
            { status: 400 }
          );
        }

        if (Date.now() > storedOTP.expiresAt) {
          otpStore.delete(otpKey);
          return NextResponse.json(
            { success: false, error: "OTP expired" },
            { status: 400 }
          );
        }

        if (storedOTP.otp !== otp) {
          return NextResponse.json(
            { success: false, error: "Invalid OTP" },
            { status: 400 }
          );
        }

        // OTP verified, get doctor data
        const doctor = await Doctor.findById(storedOTP.doctorId);

        if (!doctor) {
          return NextResponse.json(
            { success: false, error: "Doctor not found" },
            { status: 404 }
          );
        }

        // Generate JWT token
        const token = jwt.sign(
          {
            id: doctor._id,
            email: doctor.email,
            role: "doctor",
            name: doctor.name.en,
          },
          process.env.JWT_SECRET,
          { expiresIn: "7d" }
        );

        // Clean up OTP
        otpStore.delete(otpKey);

        return NextResponse.json({
          success: true,
          message: "Login successful",
          data: {
            token,
            user: {
              id: doctor._id,
              name: doctor.name,
              email: doctor.email,
              phone: doctor.phone,
              role: "doctor",
              profile_image: doctor.profile_image,
            },
          },
        });
      }
    }
  } catch (error) {
    console.error("Doctor login error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
