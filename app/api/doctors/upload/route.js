import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Doctor from "@/models/doctorModel";
import {
  parseFormData,
  saveFile,
  getFileUrl,
  validateImageFile,
} from "@/lib/upload";

// POST /api/doctors/upload - Upload doctor images
export async function POST(request) {
  try {
    console.log("Doctor upload API called");
    await connectDB();

    const { fields, files } = await parseFormData(request);
    console.log("Doctor upload API - Fields:", fields);
    console.log("Doctor upload API - Files count:", files.length);

    const doctorId = fields.doctorId;
    const imageType = fields.imageType;
    const alt = fields.alt || "";
    const caption = fields.caption || "";

    // Validate required fields
    if (!doctorId) {
      console.error("Doctor ID is missing");
      return NextResponse.json(
        { success: false, error: "Doctor ID is required" },
        { status: 400 }
      );
    }

    if (!imageType || !["profile"].includes(imageType)) {
      console.error("Invalid image type:", imageType);
      return NextResponse.json(
        { success: false, error: "Image type must be 'profile'" },
        { status: 400 }
      );
    }

    if (!files || files.length === 0) {
      console.error("No files uploaded");
      return NextResponse.json(
        { success: false, error: "No files uploaded" },
        { status: 400 }
      );
    }

    // Check if doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      console.error("Doctor not found:", doctorId);
      return NextResponse.json(
        { success: false, error: "Doctor not found" },
        { status: 404 }
      );
    }

    console.log("Doctor found:", doctor.name.en);

    const uploadedFiles = [];

    // Process each uploaded file
    for (const file of files) {
      console.log("Processing file:", file.name, "Size:", file.size);

      // Validate file
      const validation = validateImageFile(file);
      if (!validation.valid) {
        console.error("File validation failed:", validation.error);
        return NextResponse.json(
          { success: false, error: validation.error },
          { status: 400 }
        );
      }

      // Save file to filesystem
      const savedFile = await saveFile(file, "doctors");
      console.log("File saved:", savedFile.filename);

      const fileUrl = getFileUrl(savedFile.filename, "doctors");
      uploadedFiles.push({
        url: fileUrl,
        alt: alt || "",
        caption: caption || "",
        uploaded_at: new Date(),
        filename: savedFile.filename,
      });
    }

    // Update doctor with new image(s)
    if (imageType === "profile") {
      // For profile image, replace the existing one
      doctor.profile_image = uploadedFiles[0].url;
      console.log("Updated doctor profile image:", uploadedFiles[0].url);
    }

    await doctor.save();
    console.log("Doctor saved successfully");

    return NextResponse.json({
      success: true,
      data: {
        doctorId: doctor._id,
        imageType,
        uploadedFiles,
      },
      message: "Profile image uploaded successfully",
    });
  } catch (error) {
    console.error("Error uploading doctor images:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to upload images",
        details:
          process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}

// DELETE /api/doctors/images - Delete doctor images
export async function DELETE(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");
    const imageType = searchParams.get("imageType");

    if (!doctorId || !imageType) {
      return NextResponse.json(
        { success: false, error: "Doctor ID and image type are required" },
        { status: 400 }
      );
    }

    // Find the doctor
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return NextResponse.json(
        { success: false, error: "Doctor not found" },
        { status: 404 }
      );
    }

    // Update the doctor to remove the image
    if (imageType === "profile") {
      doctor.profile_image = null;
    }

    await doctor.save();

    return NextResponse.json({
      success: true,
      data: doctor,
      message: "Image deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting doctor image:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete image" },
      { status: 500 }
    );
  }
}
