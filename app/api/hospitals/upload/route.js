import { NextResponse } from "next/server";
import {
  parseFormData,
  saveFile,
  getFileUrl,
  validateImageFile,
} from "@/lib/upload";
import connectDB from "@/lib/mongodb";
import Hospital from "@/models/hospitalModel";

// POST /api/hospitals/upload - Upload hospital images
export async function POST(request) {
  try {
    console.log("Upload API called");
    await connectDB();

    const { fields, files } = await parseFormData(request);
    console.log("Upload API - Fields:", fields);
    console.log("Upload API - Files count:", files.length);

    const hospitalId = fields.hospitalId;
    const imageType = fields.imageType;
    const alt = fields.alt || "";
    const caption = fields.caption || "";

    // Validate required fields
    if (!hospitalId) {
      console.error("Hospital ID is missing");
      return NextResponse.json(
        { success: false, error: "Hospital ID is required" },
        { status: 400 }
      );
    }

    if (!imageType || !["logo", "gallery"].includes(imageType)) {
      console.error("Invalid image type:", imageType);
      return NextResponse.json(
        { success: false, error: "Image type must be 'logo' or 'gallery'" },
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

    // Check if hospital exists
    const hospital = await Hospital.findById(hospitalId);
    if (!hospital) {
      console.error("Hospital not found:", hospitalId);
      return NextResponse.json(
        { success: false, error: "Hospital not found" },
        { status: 404 }
      );
    }

    console.log("Hospital found:", hospital.name.en);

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
      const savedFile = await saveFile(file);
      console.log("File saved:", savedFile.filename);

      const fileUrl = getFileUrl(savedFile.filename);
      uploadedFiles.push({
        url: fileUrl,
        alt: alt || "",
        caption: caption || "",
        uploaded_at: new Date(),
        filename: savedFile.filename,
      });
    }

    // Update hospital with new images
    if (imageType === "logo") {
      // For logo, replace the existing logo
      hospital.images.logo = uploadedFiles[0].url;
      console.log("Updated hospital logo:", uploadedFiles[0].url);
    } else if (imageType === "gallery") {
      // For gallery, add to existing gallery
      if (!hospital.images.gallery) {
        hospital.images.gallery = [];
      }
      hospital.images.gallery.push(...uploadedFiles);
      console.log(
        "Added gallery images. Total:",
        hospital.images.gallery.length
      );
    }

    await hospital.save();
    console.log("Hospital saved successfully");

    return NextResponse.json({
      success: true,
      data: {
        hospitalId: hospital._id,
        imageType,
        uploadedFiles,
        totalGalleryImages: hospital.images.gallery?.length || 0,
      },
      message: `${
        imageType === "logo" ? "Logo" : "Gallery images"
      } uploaded successfully`,
    });
  } catch (error) {
    console.error("Error uploading images:", error);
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

// GET /api/hospitals/upload - Get hospital images
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get("hospitalId");

    if (!hospitalId) {
      return NextResponse.json(
        { success: false, error: "Hospital ID is required" },
        { status: 400 }
      );
    }

    const hospital = await Hospital.findById(hospitalId).select("images");
    if (!hospital) {
      return NextResponse.json(
        { success: false, error: "Hospital not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        hospitalId: hospital._id,
        images: hospital.images,
      },
    });
  } catch (error) {
    console.error("Error fetching hospital images:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch hospital images" },
      { status: 500 }
    );
  }
}
