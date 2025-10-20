import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    // Reference to the user in auth collection
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // Basic Information
    firstName: {
      type: String,
      trim: true,
      maxlength: [100, "First name cannot exceed 100 characters"],
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: [100, "Last name cannot exceed 100 characters"],
    },
    phone: {
      type: String,
      trim: true,
      validate: {
        validator: function (phone) {
          if (!phone) return true; // Optional field
          return /^\+880[0-9]{10}$/.test(phone);
        },
        message: "Phone number must be in +880XXXXXXXXXX format",
      },
    },

    // Professional Information
    position: {
      type: String,
      trim: true,
      maxlength: [200, "Position cannot exceed 200 characters"],
    },
    department: {
      type: String,
      trim: true,
      maxlength: [200, "Department cannot exceed 200 characters"],
    },

    // Profile Image
    profileImage: {
      type: String,
      trim: true,
    },

    // Additional Information
    bio: {
      type: String,
      trim: true,
      maxlength: [1000, "Bio cannot exceed 1000 characters"],
    },

    // System Information
    permissions: [
      {
        type: String,
        enum: [
          "manage_users",
          "manage_doctors",
          "manage_hospitals",
          "manage_specializations",
          "view_analytics",
          "system_settings",
        ],
      },
    ],

    // Status
    isActive: {
      type: Boolean,
      default: true,
    },

    // Timestamps
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

// Indexes for better query performance
adminSchema.index({ userId: 1 });
adminSchema.index({ isActive: 1 });

// Pre-save middleware to update updatedAt
adminSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

// Static method to get admin by user ID
adminSchema.statics.getByUserId = async function (userId) {
  return await this.findOne({ userId }).populate("userId", "email role");
};

// Static method to get all active admins
adminSchema.statics.getActiveAdmins = async function () {
  return await this.find({ isActive: true })
    .populate("userId", "email role")
    .sort({ createdAt: -1 });
};

export default mongoose.models.Admin || mongoose.model("Admin", adminSchema);
