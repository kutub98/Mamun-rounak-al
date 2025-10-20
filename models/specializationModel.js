import mongoose from "mongoose";

const specializationSchema = new mongoose.Schema(
  {
    name: {
      en: {
        type: String,
        required: [true, "English name is required"],
        trim: true,
        maxlength: [100, "English name cannot exceed 100 characters"],
      },
      bn: {
        type: String,
        required: [true, "Bengali name is required"],
        trim: true,
        maxlength: [100, "Bengali name cannot exceed 100 characters"],
      },
      alias: [
        {
          type: String,
          trim: true,
          maxlength: [50, "Alias cannot exceed 50 characters"],
        },
      ],
    },
    parent_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Specialization",
      default: null,
    },
    description: {
      en: {
        type: String,
        trim: true,
        maxlength: [500, "English description cannot exceed 500 characters"],
      },
      bn: {
        type: String,
        trim: true,
        maxlength: [500, "Bengali description cannot exceed 500 characters"],
      },
    },
    icon: {
      type: String,
      trim: true,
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
specializationSchema.index({ "name.en": 1 });
specializationSchema.index({ "name.bn": 1 });
specializationSchema.index({ parent_id: 1 });
specializationSchema.index({ is_active: 1 });

// Virtual for getting children
specializationSchema.virtual("children", {
  ref: "Specialization",
  localField: "_id",
  foreignField: "parent_id",
});

// Ensure virtual fields are serialized
specializationSchema.set("toJSON", { virtuals: true });

// Pre-save middleware to update updated_at
specializationSchema.pre("save", function (next) {
  this.updated_at = new Date();
  next();
});

// Static method to get all specializations with hierarchy
specializationSchema.statics.getHierarchy = async function () {
  const specializations = await this.find({ is_active: true })
    .populate("children")
    .sort({ "name.en": 1 });

  return specializations.filter((spec) => !spec.parent_id);
};

// Static method to get specializations by parent
specializationSchema.statics.getByParent = async function (parentId = null) {
  return await this.find({ parent_id: parentId, is_active: true }).sort({
    "name.en": 1,
  });
};

// Static method to search specializations
specializationSchema.statics.search = async function (query) {
  const searchRegex = new RegExp(query, "i");
  return await this.find({
    is_active: true,
    $or: [
      { "name.en": searchRegex },
      { "name.bn": searchRegex },
      { "name.alias": { $in: [searchRegex] } },
    ],
  }).sort({ "name.en": 1 });
};

const Specialization =
  mongoose.models.Specialization ||
  mongoose.model("Specialization", specializationSchema);

export default Specialization;
