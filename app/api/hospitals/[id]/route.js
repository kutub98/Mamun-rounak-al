import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Hospital from "@/models/hospitalModel";
import Specialization from "@/models/specializationModel";

// GET /api/hospitals/[id] - Get single hospital
export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = await params;
    const hospital = await Hospital.findById(id).populate(
      "specializations",
      "name"
    );

    if (!hospital) {
      return NextResponse.json(
        { success: false, error: "Hospital not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: hospital,
    });
  } catch (error) {
    console.error("Error fetching hospital:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch hospital" },
      { status: 500 }
    );
  }
}

// PUT /api/hospitals/[id] - Update hospital
export async function PUT(request, { params }) {
  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const {
      name,
      type,
      address,
      location,
      contact,
      facilities,
      bed_info,
      specializations,
      is_active,
    } = body;

    const hospital = await Hospital.findById(id);
    if (!hospital) {
      return NextResponse.json(
        { success: false, error: "Hospital not found" },
        { status: 404 }
      );
    }

    // Validation
    if (name && (!name.en || !name.bn)) {
      return NextResponse.json(
        {
          success: false,
          error: "Both English and Bengali names are required",
        },
        { status: 400 }
      );
    }

    if (type && !["Government", "Private", "Specialized"].includes(type)) {
      return NextResponse.json(
        { success: false, error: "Valid hospital type is required" },
        { status: 400 }
      );
    }

    if (
      address &&
      (!address.en || !address.bn || !address.division || !address.district)
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Complete address information is required (upazila and union are optional)",
        },
        { status: 400 }
      );
    }

    if (
      location &&
      (!location.coordinates || location.coordinates.length !== 2)
    ) {
      return NextResponse.json(
        { success: false, error: "Valid coordinates are required" },
        { status: 400 }
      );
    }

    if (contact && (!contact.phone || !contact.email)) {
      return NextResponse.json(
        { success: false, error: "Phone and email are required" },
        { status: 400 }
      );
    }

    if (bed_info) {
      if (bed_info.total && bed_info.total < 1) {
        return NextResponse.json(
          { success: false, error: "Valid total bed count is required" },
          { status: 400 }
        );
      }

      if (
        bed_info.available !== undefined &&
        (bed_info.available < 0 ||
          bed_info.available > (bed_info.total || hospital.bed_info.total))
      ) {
        return NextResponse.json(
          { success: false, error: "Available beds cannot exceed total beds" },
          { status: 400 }
        );
      }
    }

    // Validate specializations
    if (specializations && specializations.length > 0) {
      const validSpecializations = await Specialization.find({
        _id: { $in: specializations },
        is_active: true,
      });

      if (validSpecializations.length !== specializations.length) {
        return NextResponse.json(
          { success: false, error: "One or more specializations are invalid" },
          { status: 400 }
        );
      }
    }

    // Check for duplicate names (excluding current hospital)
    if (name) {
      const existingHospital = await Hospital.findOne({
        "name.en": name.en,
        "address.division": address?.division || hospital.address.division,
        "address.district": address?.district || hospital.address.district,
        _id: { $ne: id },
      });

      if (existingHospital) {
        return NextResponse.json(
          {
            success: false,
            error: "Hospital with this name already exists in this location",
          },
          { status: 400 }
        );
      }
    }

    // Update fields
    if (name) hospital.name = name;
    if (type) hospital.type = type;
    if (address) hospital.address = address;
    if (location) hospital.location = location;
    if (contact) hospital.contact = contact;
    if (facilities) hospital.facilities = facilities;
    if (bed_info) hospital.bed_info = bed_info;
    if (specializations) hospital.specializations = specializations;
    if (is_active !== undefined) hospital.is_active = is_active;

    await hospital.save();

    // Populate specializations for response
    await hospital.populate("specializations", "name");

    // Ensure images field exists
    if (!hospital.images) {
      hospital.images = { logo: null, gallery: [] };
    }

    return NextResponse.json({
      success: true,
      data: hospital,
      message: "Hospital updated successfully",
    });
  } catch (error) {
    console.error("Error updating hospital:", error);

    // Handle specific MongoDB errors
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map(
        (err) => err.message
      );
      return NextResponse.json(
        {
          success: false,
          error: `Validation failed: ${validationErrors.join(", ")}`,
        },
        { status: 400 }
      );
    }

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          error: "Hospital with this name already exists in this location",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error.message || "Failed to update hospital" },
      { status: 500 }
    );
  }
}

// DELETE /api/hospitals/[id] - Delete hospital (hard delete)
export async function DELETE(request, { params }) {
  try {
    await connectDB();

    const { id } = await params;
    const hospital = await Hospital.findById(id);

    if (!hospital) {
      return NextResponse.json(
        { success: false, error: "Hospital not found" },
        { status: 404 }
      );
    }

    // Delete associated images from filesystem
    if (hospital.images) {
      const { deleteFile } = await import("@/lib/upload");
      const path = await import("path");

      // Delete logo if exists
      if (hospital.images.logo) {
        const logoFilename = path.basename(hospital.images.logo);
        const logoPath = path.join(
          process.cwd(),
          "public",
          "uploads",
          "hospitals",
          logoFilename
        );
        try {
          deleteFile(logoPath);
        } catch (error) {
          console.warn("Failed to delete logo file:", error);
        }
      }

      // Delete gallery images if exist
      if (hospital.images.gallery && hospital.images.gallery.length > 0) {
        hospital.images.gallery.forEach((image) => {
          const galleryFilename = path.basename(image.url);
          const galleryPath = path.join(
            process.cwd(),
            "public",
            "uploads",
            "hospitals",
            galleryFilename
          );
          try {
            deleteFile(galleryPath);
          } catch (error) {
            console.warn("Failed to delete gallery file:", error);
          }
        });
      }
    }

    // Hard delete - completely remove from database
    await Hospital.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Hospital deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting hospital:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete hospital" },
      { status: 500 }
    );
  }
}
