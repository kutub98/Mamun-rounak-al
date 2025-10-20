import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Hospital from "@/models/hospitalModel";
import { deleteFile } from "@/lib/upload";
import path from "path";

// DELETE /api/hospitals/images - Delete hospital images
export async function DELETE(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get("hospitalId");
    const imageType = searchParams.get("imageType"); // 'logo' or 'gallery'
    const imageIndex = searchParams.get("imageIndex"); // For gallery images

    // Validate required fields
    if (!hospitalId) {
      return NextResponse.json(
        { success: false, error: "Hospital ID is required" },
        { status: 400 }
      );
    }

    if (!imageType || !["logo", "gallery"].includes(imageType)) {
      return NextResponse.json(
        { success: false, error: "Image type must be 'logo' or 'gallery'" },
        { status: 400 }
      );
    }

    // Check if hospital exists
    const hospital = await Hospital.findById(hospitalId);
    if (!hospital) {
      return NextResponse.json(
        { success: false, error: "Hospital not found" },
        { status: 404 }
      );
    }

    let deletedImage = null;

    if (imageType === "logo") {
      // Delete logo
      if (hospital.images.logo) {
        deletedImage = hospital.images.logo;

        // Delete file from filesystem
        const filename = path.basename(hospital.images.logo);
        const filePath = path.join(
          process.cwd(),
          "public",
          "uploads",
          "hospitals",
          filename
        );
        deleteFile(filePath);

        hospital.images.logo = null;
      }
    } else if (imageType === "gallery") {
      // Delete gallery image
      if (imageIndex === null || imageIndex === undefined) {
        return NextResponse.json(
          {
            success: false,
            error: "Image index is required for gallery images",
          },
          { status: 400 }
        );
      }

      const index = parseInt(imageIndex);
      if (index < 0 || index >= hospital.images.gallery.length) {
        return NextResponse.json(
          { success: false, error: "Invalid image index" },
          { status: 400 }
        );
      }

      deletedImage = hospital.images.gallery[index];

      // Delete file from filesystem
      const filename = path.basename(deletedImage.url);
      const filePath = path.join(
        process.cwd(),
        "public",
        "uploads",
        "hospitals",
        filename
      );
      deleteFile(filePath);

      // Remove from gallery array
      hospital.images.gallery.splice(index, 1);
    }

    await hospital.save();

    return NextResponse.json({
      success: true,
      data: {
        hospitalId: hospital._id,
        deletedImage,
        remainingImages: {
          logo: hospital.images.logo,
          galleryCount: hospital.images.gallery.length,
        },
      },
      message: `${
        imageType === "logo" ? "Logo" : "Gallery image"
      } deleted successfully`,
    });
  } catch (error) {
    console.error("Error deleting image:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete image" },
      { status: 500 }
    );
  }
}

// PUT /api/hospitals/images - Update image metadata (alt text, caption)
export async function PUT(request) {
  try {
    await connectDB();

    const body = await request.json();
    const { hospitalId, imageType, imageIndex, alt, caption } = body;

    // Validate required fields
    if (!hospitalId) {
      return NextResponse.json(
        { success: false, error: "Hospital ID is required" },
        { status: 400 }
      );
    }

    if (!imageType || !["logo", "gallery"].includes(imageType)) {
      return NextResponse.json(
        { success: false, error: "Image type must be 'logo' or 'gallery'" },
        { status: 400 }
      );
    }

    // Check if hospital exists
    const hospital = await Hospital.findById(hospitalId);
    if (!hospital) {
      return NextResponse.json(
        { success: false, error: "Hospital not found" },
        { status: 404 }
      );
    }

    if (imageType === "gallery") {
      if (imageIndex === null || imageIndex === undefined) {
        return NextResponse.json(
          {
            success: false,
            error: "Image index is required for gallery images",
          },
          { status: 400 }
        );
      }

      const index = parseInt(imageIndex);
      if (index < 0 || index >= hospital.images.gallery.length) {
        return NextResponse.json(
          { success: false, error: "Invalid image index" },
          { status: 400 }
        );
      }

      // Update gallery image metadata
      if (alt !== undefined) hospital.images.gallery[index].alt = alt;
      if (caption !== undefined)
        hospital.images.gallery[index].caption = caption;
    }

    await hospital.save();

    return NextResponse.json({
      success: true,
      data: {
        hospitalId: hospital._id,
        updatedImage:
          imageType === "logo"
            ? hospital.images.logo
            : hospital.images.gallery[imageIndex],
      },
      message: "Image metadata updated successfully",
    });
  } catch (error) {
    console.error("Error updating image metadata:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to update image metadata",
      },
      { status: 500 }
    );
  }
}
