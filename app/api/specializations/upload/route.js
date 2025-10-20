import { NextResponse } from "next/server";
import {
  parseForm,
  saveFile,
  getFileUrl,
  validateIconFile,
} from "@/lib/specializationUpload";
import connectDB from "@/lib/mongodb";
import Specialization from "@/models/specializationModel";

// POST /api/specializations/upload - Upload specialization icon
export async function POST(request) {
  try {
    await connectDB();

    const { fields, files } = await parseForm(request);
    const { specializationId, imageType, alt, caption } = fields;

    // Validate required fields
    if (!specializationId) {
      return NextResponse.json(
        { success: false, error: "Specialization ID is required" },
        { status: 400 }
      );
    }

    if (!imageType || imageType !== "icon") {
      return NextResponse.json(
        { success: false, error: "Image type must be 'icon'" },
        { status: 400 }
      );
    }

    if (!files || files.length === 0) {
      return NextResponse.json(
        { success: false, error: "No files uploaded" },
        { status: 400 }
      );
    }

    // Check if specialization exists
    const specialization = await Specialization.findById(specializationId);
    if (!specialization) {
      return NextResponse.json(
        { success: false, error: "Specialization not found" },
        { status: 404 }
      );
    }

    const uploadedFiles = [];

    // Process each uploaded file
    for (const file of files) {
      console.log("Processing file:", file.name, "Size:", file.size);

      // Validate file
      const validation = validateIconFile(file);
      if (!validation.valid) {
        return NextResponse.json(
          { success: false, error: validation.error },
          { status: 400 }
        );
      }

      // Save file to filesystem
      const savedFile = await saveFile(file);
      uploadedFiles.push({
        url: savedFile.url,
        alt: alt || "",
        caption: caption || "",
        uploaded_at: new Date(),
      });
    }

    // Update specialization with new icon
    specialization.icon = uploadedFiles[0].url;
    await specialization.save();

    console.log(
      "Specialization icon updated successfully:",
      specialization.icon
    );

    return NextResponse.json({
      success: true,
      data: {
        specializationId: specialization._id,
        imageType,
        uploadedFiles,
      },
      message: "Icon uploaded successfully",
    });
  } catch (error) {
    console.error("Error uploading icon:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to upload icon",
        details:
          process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}

// GET /api/specializations/upload - Get specialization icon
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const specializationId = searchParams.get("specializationId");

    if (!specializationId) {
      return NextResponse.json(
        { success: false, error: "Specialization ID is required" },
        { status: 400 }
      );
    }

    const specialization = await Specialization.findById(
      specializationId
    ).select("icon");
    if (!specialization) {
      return NextResponse.json(
        { success: false, error: "Specialization not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        specializationId: specialization._id,
        icon: specialization.icon,
      },
    });
  } catch (error) {
    console.error("Error fetching specialization icon:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch specialization icon" },
      { status: 500 }
    );
  }
}
