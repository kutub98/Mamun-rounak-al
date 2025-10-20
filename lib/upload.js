import fs from "fs";
import path from "path";

// Create uploads directory if it doesn't exist
const hospitalUploadDir = path.join(
  process.cwd(),
  "public",
  "uploads",
  "hospitals"
);
const doctorUploadDir = path.join(
  process.cwd(),
  "public",
  "uploads",
  "doctors"
);

if (!fs.existsSync(hospitalUploadDir)) {
  fs.mkdirSync(hospitalUploadDir, { recursive: true });
}

if (!fs.existsSync(doctorUploadDir)) {
  fs.mkdirSync(doctorUploadDir, { recursive: true });
}

// File filter function
const fileFilter = (file) => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!allowedTypes.includes(file.type)) {
    throw new Error(
      "Invalid file type. Only JPEG, PNG, and WebP images are allowed."
    );
  }

  if (file.size > maxSize) {
    throw new Error("File size too large. Maximum size is 5MB.");
  }

  return true;
};

// Generate unique filename
const generateFileName = (originalName) => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const extension = path.extname(originalName);
  return `${timestamp}_${randomString}${extension}`;
};

// Parse form data using built-in FormData
export const parseFormData = async (request) => {
  try {
    const formData = await request.formData();
    const fields = {};
    const files = [];

    // Extract fields and files
    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        // Validate file
        fileFilter(value);
        files.push(value);
      } else {
        // Store field value
        if (fields[key]) {
          if (Array.isArray(fields[key])) {
            fields[key].push(value);
          } else {
            fields[key] = [fields[key], value];
          }
        } else {
          fields[key] = value;
        }
      }
    }

    console.log("Parsed fields:", fields);
    console.log("Parsed files:", files.length, "files");

    return { fields, files };
  } catch (error) {
    console.error("Error parsing form data:", error);
    throw error;
  }
};

// Save file to filesystem
export const saveFile = async (file, uploadType = "hospitals") => {
  try {
    const filename = generateFileName(file.name);
    const uploadDir =
      uploadType === "doctors" ? doctorUploadDir : hospitalUploadDir;
    const filepath = path.join(uploadDir, filename);

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    fs.writeFileSync(filepath, buffer);

    return {
      filename,
      filepath,
      originalName: file.name,
      size: file.size,
      type: file.type,
    };
  } catch (error) {
    console.error("Error saving file:", error);
    throw error;
  }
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
export const getFileUrl = (filename, uploadType = "hospitals") => {
  return `/uploads/${uploadType}/${filename}`;
};

// Validate image file
export const validateImageFile = (file) => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: "Invalid file type. Only JPEG, PNG, and WebP images are allowed.",
    };
  }

  if (file.size > maxSize) {
    return { valid: false, error: "File size too large. Maximum size is 5MB." };
  }

  return { valid: true };
};

// Clean up old files (optional utility)
export const cleanupOldFiles = (maxAge = 24 * 60 * 60 * 1000) => {
  try {
    const files = fs.readdirSync(uploadDir);
    const now = Date.now();

    files.forEach((file) => {
      const filePath = path.join(uploadDir, file);
      const stats = fs.statSync(filePath);

      if (now - stats.mtime.getTime() > maxAge) {
        fs.unlinkSync(filePath);
        console.log(`Deleted old file: ${file}`);
      }
    });
  } catch (error) {
    console.error("Error cleaning up old files:", error);
  }
};
