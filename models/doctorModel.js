import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const doctorSchema = new mongoose.Schema(
  {
    // Basic Information
    name: {
      en: {
        type: String,
        required: [true, "English name is required"],
        trim: true,
        maxlength: [200, "English name cannot exceed 200 characters"],
      },
      bn: {
        type: String,
        required: [true, "Bengali name is required"],
        trim: true,
        maxlength: [200, "Bengali name cannot exceed 200 characters"],
      },
    },

    // Authentication
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      validate: {
        validator: function (email) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        },
        message: "Invalid email format",
      },
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      validate: {
        validator: function (phone) {
          return /^\+880[0-9]{10}$/.test(phone);
        },
        message: "Phone number must be in +880XXXXXXXXXX format",
      },
    },

    // Professional Information
    bmdc_license: {
      type: String,
      required: [true, "BMDC license is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },

    qualifications: [
      {
        degree: {
          type: String,
          required: false, // Made optional for admin-created doctors
          trim: true,
        },
        institute: {
          type: String,
          required: false, // Made optional for admin-created doctors
          trim: true,
        },
        year: {
          type: Number,
          required: false, // Made optional for admin-created doctors
          min: [1900, "Year must be after 1900"],
          max: [new Date().getFullYear(), "Year cannot be in the future"],
        },
      },
    ],

    experience: {
      type: Number,
      required: false, // Made optional for admin-created doctors
      min: [0, "Experience cannot be negative"],
      default: 0,
      max: [50, "Experience cannot exceed 50 years"],
    },

    // Hospital and Specialization
    hospital_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
      default: null, // Optional - doctor can be independent (kept for backward compatibility)
    },

    // Multiple hospital affiliations
    hospital_ids: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Hospital",
      },
    ],

    specializations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Specialization",
        required: true,
      },
    ],

    // Affiliations
    affiliations: [
      {
        type: {
          type: String,
          enum: ["Hospital", "Clinic", "Independent"],
          required: true,
        },
        hospital_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Hospital",
          default: null,
        },
        clinic_name: {
          type: String,
          trim: true,
        },
        address: {
          en: {
            type: String,
            trim: true,
          },
          bn: {
            type: String,
            trim: true,
          },
          division: {
            type: String,
            trim: true,
          },
          district: {
            type: String,
            trim: true,
          },
          upazila: {
            type: String,
            trim: true,
          },
        },
        location: {
          type: {
            type: String,
            enum: ["Point"],
            default: "Point",
          },
          coordinates: {
            type: [Number], // [longitude, latitude]
            validate: {
              validator: function (coords) {
                if (!coords || coords.length === 0) return true; // Optional
                return (
                  coords.length === 2 &&
                  coords[0] >= -180 &&
                  coords[0] <= 180 && // longitude
                  coords[1] >= -90 &&
                  coords[1] <= 90
                ); // latitude
              },
              message: "Invalid coordinates format",
            },
          },
        },
      },
    ],

    // Professional Details
    consultation_fee: {
      type: Number,
      required: false, // Made optional for admin-created doctors
      min: [0, "Consultation fee cannot be negative"],
      default: 0,
    },

    // Updated availability structure to support hospital-specific availability and private chamber
    availability: {
      hospitals: [
        {
          hospital_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital",
            required: false, // Made optional for admin-created doctors
          },
          hospital_name: {
            type: String,
            required: false, // Made optional for admin-created doctors
          },
          availability: [
            {
              day: {
                type: String,
                required: false, // Made optional for admin-created doctors
                enum: [
                  "Saturday",
                  "Sunday",
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                ],
              },
              slots: [
                {
                  type: String,
                  required: false, // Made optional for admin-created doctors
                  validate: {
                    validator: function (slot) {
                      if (!slot) return true; // Allow empty slots
                      return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]-([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(
                        slot
                      );
                    },
                    message: "Time slot must be in HH:MM-HH:MM format",
                  },
                },
              ],
            },
          ],
        },
      ],
      private_chamber: {
        has_chamber: {
          type: Boolean,
          default: false,
        },
        location: {
          en: {
            type: String,
            trim: true,
          },
          bn: {
            type: String,
            trim: true,
          },
          division: {
            type: String,
            trim: true,
          },
          district: {
            type: String,
            trim: true,
          },
          upazila: {
            type: String,
            trim: true,
          },
        },
        availability: [
          {
            day: {
              type: String,
              required: false, // Made optional for admin-created doctors
              enum: [
                "Saturday",
                "Sunday",
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
              ],
            },
            slots: [
              {
                type: String,
                required: false, // Made optional for admin-created doctors
                validate: {
                  validator: function (slot) {
                    if (!slot) return true; // Allow empty slots
                    return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]-([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(
                      slot
                    );
                  },
                  message: "Time slot must be in HH:MM-HH:MM format",
                },
              },
            ],
          },
        ],
      },
    },

    languages: [
      {
        type: String,
        trim: true,
      },
    ],

    // Profile and Media
    profile_image: {
      type: String,
      default: null,
    },

    // Status and Rating
    is_active: {
      type: Boolean,
      default: true,
    },

    rating: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be negative"],
      max: [5, "Rating cannot exceed 5"],
    },

    // Timestamps
    created_at: {
      type: Date,
      default: Date.now,
    },
    updated_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

// Indexes for better query performance
doctorSchema.index({ email: 1 });
doctorSchema.index({ bmdc_license: 1 });
doctorSchema.index({ phone: 1 });
doctorSchema.index({ hospital_id: 1 });
doctorSchema.index({ hospital_ids: 1 }); // Index for multiple hospital affiliations
doctorSchema.index({ specializations: 1 });
doctorSchema.index({ is_active: 1 });
doctorSchema.index({ "name.en": 1 });
doctorSchema.index({ "name.bn": 1 });

// Pre-save middleware to hash password
doctorSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to update updated_at
doctorSchema.pre("save", function (next) {
  this.updated_at = new Date();
  next();
});

// Instance method to compare password
doctorSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Static method to get doctors by hospital
doctorSchema.statics.getByHospital = async function (hospitalId) {
  return await this.find({
    is_active: true,
    $or: [{ hospital_id: hospitalId }, { hospital_ids: hospitalId }],
  })
    .populate("specializations", "name")
    .populate("hospital_id", "name")
    .populate("hospital_ids", "name")
    .sort({ "name.en": 1 });
};

// Static method to get doctors by multiple hospitals
doctorSchema.statics.getByHospitals = async function (hospitalIds) {
  return await this.find({
    is_active: true,
    $or: [
      { hospital_id: { $in: hospitalIds } },
      { hospital_ids: { $in: hospitalIds } },
    ],
  })
    .populate("specializations", "name")
    .populate("hospital_id", "name")
    .populate("hospital_ids", "name")
    .sort({ "name.en": 1 });
};

// Static method to get doctors by specialization
doctorSchema.statics.getBySpecialization = async function (specializationId) {
  return await this.find({
    is_active: true,
    specializations: specializationId,
  })
    .populate("specializations", "name")
    .populate("hospital_id", "name")
    .populate("hospital_ids", "name")
    .sort({ "name.en": 1 });
};

// Static method to search doctors
doctorSchema.statics.search = async function (query) {
  const searchRegex = new RegExp(query, "i");
  return await this.find({
    is_active: true,
    $or: [
      { "name.en": searchRegex },
      { "name.bn": searchRegex },
      { bmdc_license: searchRegex },
      { email: searchRegex },
    ],
  })
    .populate("specializations", "name")
    .populate("hospital_id", "name")
    .populate("hospital_ids", "name")
    .sort({ "name.en": 1 });
};

// Static method to get nearby doctors
doctorSchema.statics.getNearby = async function (
  longitude,
  latitude,
  maxDistance = 10000
) {
  return await this.find({
    is_active: true,
    "affiliations.location": {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
        $maxDistance: maxDistance, // in meters
      },
    },
  })
    .populate("specializations", "name")
    .populate("hospital_id", "name")
    .populate("hospital_ids", "name")
    .limit(20);
};

// Virtual for getting full name
doctorSchema.virtual("fullName").get(function () {
  return `${this.name.en} (${this.name.bn})`;
});

// Ensure virtual fields are serialized
doctorSchema.set("toJSON", { virtuals: true });

const Doctor = mongoose.models.Doctor || mongoose.model("Doctor", doctorSchema);

export default Doctor;
