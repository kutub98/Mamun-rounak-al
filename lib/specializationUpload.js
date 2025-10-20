import fs from "fs";
import path from "path";

// Create uploads directory if it doesn't exist
const uploadDir = path.join(
  process.cwd(),
  "public",
  "uploads",
  "specializations"
);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Generate unique filename
const generateFileName = (originalName) => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const extension = path.extname(originalName);
  return `${timestamp}_${randomString}${extension}`;
};

// Parse form data using FormData API
export const parseForm = async (request) => {
  try {
    const formData = await request.formData();
    const fields = {};
    const files = [];

    // Extract fields and files
    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        files.push(value);
      } else {
        fields[key] = value;
      }
    }

    return { fields, files };
  } catch (error) {
    console.error("Error parsing form data:", error);
    throw new Error("Failed to parse form data");
  }
};

// Save file to filesystem
export const saveFile = async (file) => {
  const filename = generateFileName(file.name);
  const filepath = path.join(uploadDir, filename);

  // Convert file to buffer and save
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  fs.writeFileSync(filepath, buffer);

  return {
    filename,
    filepath,
    url: getFileUrl(filename),
  };
};

// Delete file from filesystem
export const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error("Error deleting file:", error);
    return false;
  }
};

// Get file URL
export const getFileUrl = (filename) => {
  return `/uploads/specializations/${filename}`;
};

// Validate icon file
export const validateIconFile = (file) => {
  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/svg+xml",
    "image/x-icon",
  ];
  const maxSize = 2 * 1024 * 1024; // 2MB

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error:
        "Invalid file type. Only JPEG, PNG, WebP, SVG, and ICO images are allowed.",
    };
  }

  if (file.size > maxSize) {
    return { valid: false, error: "File size too large. Maximum size is 2MB." };
  }

  return { valid: true };
};
