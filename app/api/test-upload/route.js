import { NextResponse } from "next/server";
import { parseFormData, saveFile } from "@/lib/upload";

// Test upload API for debugging
export async function POST(request) {
  try {
    console.log("Test upload API called");

    const { fields, files } = await parseFormData(request);
    console.log("Test API - Fields:", fields);
    console.log("Test API - Files count:", files.length);

    const results = [];

    for (const file of files) {
      console.log("Processing test file:", file.name, "Size:", file.size);
      const savedFile = await saveFile(file);
      results.push({
        originalName: file.name,
        savedName: savedFile.filename,
        size: file.size,
        type: file.type,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Test upload successful",
      data: {
        fields,
        results,
      },
    });
  } catch (error) {
    console.error("Test upload error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
