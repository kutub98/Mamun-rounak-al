import bcrypt from "bcryptjs";
import User from "../models/authModel.js";
import connectDB from "../lib/mongodb.js";

async function seedAdmin() {
  try {
    await connectDB();

    // Check if admin already exists
    const existingAdmin = await User.findOne({
      email: "admin@healthsathi.com",
    });

    if (!existingAdmin) {
      // Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash("admin123", saltRounds);

      // Create admin user
      const adminUser = new User({
        email: "admin@healthsathi.com",
        password: hashedPassword,
        role: "admin",
        isVerified: true,
      });

      await adminUser.save();
      console.log("Admin user created successfully");
    } else {
      console.log("Admin user already exists");
    }

    process.exit(0);
  } catch (error) {
    console.error("Error seeding admin:", error);
    process.exit(1);
  }
}

seedAdmin();
