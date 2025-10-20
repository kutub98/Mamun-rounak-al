import mongoose from "mongoose";

const hospitalSchema = new mongoose.Schema(
  {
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
    type: {
      type: String,
      required: [true, "Hospital type is required"],
      enum: {
        values: ["Government", "Private", "Specialized"],
        message: "Hospital type must be Government, Private, or Specialized",
      },
    },
    address: {
      en: {
        type: String,
        required: [true, "English address is required"],
        trim: true,
        maxlength: [500, "English address cannot exceed 500 characters"],
      },
      bn: {
        type: String,
        required: [true, "Bengali address is required"],
        trim: true,
        maxlength: [500, "Bengali address cannot exceed 500 characters"],
      },
      division: {
        type: String,
        required: [true, "Division is required"],
        trim: true,
      },
      district: {
        type: String,
        required: [true, "District is required"],
        trim: true,
      },
      upazila: {
        type: String,
        trim: true,
        default: null,
      },
      union: {
        type: String,
        trim: true,
        default: null,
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
        required: [true, "Coordinates are required"],
        validate: {
          validator: function (coords) {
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
    contact: {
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
      email: {
        type: String,
        required: [true, "Email is required"],
        validate: {
          validator: function (email) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
          },
          message: "Invalid email format",
        },
      },
      emergency: {
        type: String,
        validate: {
          validator: function (phone) {
            if (!phone) return true; // Optional field
            return /^\+880[0-9]{10}$/.test(phone);
          },
          message: "Emergency phone must be in +880XXXXXXXXXX format",
        },
      },
      website: {
        type: String,
        validate: {
          validator: function (url) {
            if (!url) return true; // Optional field
            return /^https?:\/\/.+/.test(url);
          },
          message:
            "Website must be a valid URL starting with http:// or https://",
        },
      },
      social_media: {
        facebook: {
          type: String,
          validate: {
            validator: function (url) {
              if (!url) return true; // Optional field
              return /^https?:\/\/.+/.test(url);
            },
            message: "Facebook URL must be a valid URL",
          },
        },
        twitter: {
          type: String,
          validate: {
            validator: function (url) {
              if (!url) return true; // Optional field
              return /^https?:\/\/.+/.test(url);
            },
            message: "Twitter URL must be a valid URL",
          },
        },
        instagram: {
          type: String,
          validate: {
            validator: function (url) {
              if (!url) return true; // Optional field
              return /^https?:\/\/.+/.test(url);
            },
            message: "Instagram URL must be a valid URL",
          },
        },
        linkedin: {
          type: String,
          validate: {
            validator: function (url) {
              if (!url) return true; // Optional field
              return /^https?:\/\/.+/.test(url);
            },
            message: "LinkedIn URL must be a valid URL",
          },
        },
      },
    },
    facilities: [
      {
        type: String,
        trim: true,
      },
    ],
    bed_info: {
      total: {
        type: Number,
        required: [true, "Total beds is required"],
        min: [1, "Total beds must be at least 1"],
      },
      available: {
        type: Number,
        required: [true, "Available beds is required"],
        min: [0, "Available beds cannot be negative"],
      },
    },
    specializations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Specialization",
        required: true,
      },
    ],
    images: {
      logo: {
        type: String,
        default: null,
      },
      gallery: [
        {
          url: {
            type: String,
            required: true,
          },
          alt: {
            type: String,
            default: "",
          },
          caption: {
            type: String,
            default: "",
          },
        },
      ],
    },
    is_active: {
      type: Boolean,
      default: true,
    },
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

// Index for better query performance
hospitalSchema.index({ "name.en": 1 });
hospitalSchema.index({ "name.bn": 1 });
hospitalSchema.index({ type: 1 });
hospitalSchema.index({ "address.division": 1 });
hospitalSchema.index({ "address.district": 1 });
hospitalSchema.index({ "address.upazila": 1 });
hospitalSchema.index({ specializations: 1 });
hospitalSchema.index({ is_active: 1 });
hospitalSchema.index({ location: "2dsphere" }); // For geospatial queries

// Pre-save middleware to update updated_at
hospitalSchema.pre("save", function (next) {
  this.updated_at = new Date();
  next();
});

// Static method to get hospitals by location
hospitalSchema.statics.getByLocation = async function (
  division,
  district = null,
  upazila = null
) {
  const query = {
    is_active: true,
    "address.division": division,
  };

  if (district) query["address.district"] = district;
  if (upazila) query["address.upazila"] = upazila;

  return await this.find(query)
    .populate("specializations", "name")
    .sort({ "name.en": 1 });
};

// Static method to get hospitals by specialization
hospitalSchema.statics.getBySpecialization = async function (specializationId) {
  return await this.find({
    is_active: true,
    specializations: specializationId,
  })
    .populate("specializations", "name")
    .sort({ "name.en": 1 });
};

// Static method to search hospitals
hospitalSchema.statics.search = async function (query) {
  const searchRegex = new RegExp(query, "i");
  return await this.find({
    is_active: true,
    $or: [
      { "name.en": searchRegex },
      { "name.bn": searchRegex },
      { "address.en": searchRegex },
      { "address.bn": searchRegex },
    ],
  })
    .populate("specializations", "name")
    .sort({ "name.en": 1 });
};

// Static method to get nearby hospitals
hospitalSchema.statics.getNearby = async function (
  longitude,
  latitude,
  maxDistance = 10000
) {
  return await this.find({
    is_active: true,
    location: {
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
    .limit(20);
};

const Hospital =
  mongoose.models.Hospital || mongoose.model("Hospital", hospitalSchema);

export default Hospital;
