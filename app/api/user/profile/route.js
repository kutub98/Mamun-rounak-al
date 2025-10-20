import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import User from "@/models/authModel";
import Patient from "@/models/patientModel";
import Doctor from "@/models/doctorModel";
import Staff from "@/models/staffModel";
import Admin from "@/models/adminModel";
import connectDB from "@/lib/mongodb";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for profile image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(process.cwd(), "public", "uploads", "profiles");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"));
    }
  },
});

// Helper function to run multer middleware
const runMiddleware = (req, res, fn) => {
  return new Promise((resolve, reject) => {
    fn(req, res, (result) => {
      if (result instanceof Error) {
        return reject(result);
      }
      return resolve(result);
    });
  });
};

export async function GET(request) {
  try {
    await connectDB();

    // Get token from cookies
    const token = request.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-secret-key"
    );
    const userId = decoded.userId;

    // Get user data
    const user = await User.findById(userId).select("-password");
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let profileData = null;

    // Get profile data based on role
    switch (user.role) {
      case "patient":
        profileData = await Patient.findOne({ userId });
        break;
      case "doctor":
        profileData = await Doctor.findOne({ userId });
        break;
      case "staff":
        profileData = await Staff.findOne({ userId });
        break;
      case "admin":
        profileData = await Admin.findOne({ userId });
        break;
    }

    // Combine user and profile data
    const userData = {
      auth: user,
      profile: profileData,
    };

    return NextResponse.json(userData);
  } catch (error) {
    console.error("Profile fetch error:", error);

    if (error.name === "JsonWebTokenError") {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to fetch profile data" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    await connectDB();

    // Get token from cookies
    const token = request.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-secret-key"
    );
    const userId = decoded.userId;

    // Get user data
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Create a mock request object for multer
    const formData = await request.formData();
    const profileImage = formData.get("profileImage");

    let profileImagePath = null;

    // Handle profile image upload
    if (profileImage && profileImage.size > 0) {
      const uploadDir = path.join(
        process.cwd(),
        "public",
        "uploads",
        "profiles"
      );
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const fileName = uniqueSuffix + path.extname(profileImage.name);
      const filePath = path.join(uploadDir, fileName);

      const bytes = await profileImage.arrayBuffer();
      const buffer = Buffer.from(bytes);

      fs.writeFileSync(filePath, buffer);
      profileImagePath = `/uploads/profiles/${fileName}`;
    }

    // Update user email if provided
    const email = formData.get("email");
    if (email && email !== user.email) {
      user.email = email;
      await user.save();
    }

    // Update profile data based on role
    let profileData = null;
    let updateData = {};

    // Extract form data
    const firstName = formData.get("firstName");
    const lastName = formData.get("lastName");
    const phone = formData.get("phone");

    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (phone) updateData.phone = phone;
    if (profileImagePath) updateData.profileImage = profileImagePath;

    switch (user.role) {
      case "patient":
        // Patient specific fields
        const dateOfBirth = formData.get("dateOfBirth");
        const gender = formData.get("gender");
        const bloodGroup = formData.get("bloodGroup");
        const allergies = formData.get("allergies");
        const addressStreet = formData.get("addressStreet");
        const addressCity = formData.get("addressCity");
        const addressState = formData.get("addressState");
        const addressZipCode = formData.get("addressZipCode");
        const emergencyContactName = formData.get("emergencyContactName");
        const emergencyContactPhone = formData.get("emergencyContactPhone");
        const emergencyContactRelationship = formData.get(
          "emergencyContactRelationship"
        );

        if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth);
        if (gender) updateData.gender = gender;
        if (bloodGroup) updateData.bloodGroup = bloodGroup;
        if (allergies)
          updateData.allergies = allergies
            .split(",")
            .map((a) => a.trim())
            .filter((a) => a);

        if (addressStreet || addressCity || addressState || addressZipCode) {
          updateData.address = {
            street: addressStreet || "",
            city: addressCity || "",
            state: addressState || "",
            zipCode: addressZipCode || "",
          };
        }

        if (
          emergencyContactName ||
          emergencyContactPhone ||
          emergencyContactRelationship
        ) {
          updateData.emergencyContact = {
            name: emergencyContactName || "",
            phone: emergencyContactPhone || "",
            relationship: emergencyContactRelationship || "",
          };
        }

        profileData = await Patient.findOneAndUpdate({ userId }, updateData, {
          upsert: true,
          new: true,
        });
        break;

      case "doctor":
        // Doctor specific fields
        const specialization = formData.get("specialization");
        const experience = formData.get("experience");
        const consultationFee = formData.get("consultationFee");
        const bio = formData.get("bio");
        const hospitalName = formData.get("hospitalName");
        const hospitalAddress = formData.get("hospitalAddress");

        if (specialization) updateData.specialization = specialization;
        if (experience) updateData.experience = parseInt(experience);
        if (consultationFee)
          updateData.consultationFee = parseInt(consultationFee);
        if (bio) updateData.bio = bio;

        if (hospitalName || hospitalAddress) {
          updateData.hospital = {
            name: hospitalName || "",
            address: hospitalAddress || "",
          };
        }

        profileData = await Doctor.findOneAndUpdate({ userId }, updateData, {
          upsert: true,
          new: true,
        });
        break;

      case "staff":
        // Staff specific fields
        const position = formData.get("position");
        const department = formData.get("department");

        if (position) updateData.position = position;
        if (department) updateData.department = department;

        profileData = await Staff.findOneAndUpdate({ userId }, updateData, {
          upsert: true,
          new: true,
        });
        break;

      case "admin":
        // Admin specific fields
        const adminPosition = formData.get("position");
        const adminDepartment = formData.get("department");
        const adminBio = formData.get("bio");

        if (adminPosition) updateData.position = adminPosition;
        if (adminDepartment) updateData.department = adminDepartment;
        if (adminBio) updateData.bio = adminBio;

        profileData = await Admin.findOneAndUpdate({ userId }, updateData, {
          upsert: true,
          new: true,
        });
        break;
    }

    return NextResponse.json({
      message: "Profile updated successfully",
      profile: profileData,
    });
  } catch (error) {
    console.error("Profile update error:", error);

    if (error.name === "JsonWebTokenError") {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
