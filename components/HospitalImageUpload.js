import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function HospitalImageUpload({ hospitalId, onUploadSuccess }) {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [imageType, setImageType] = useState("gallery");
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);
    setError("");
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      setError("Please select at least one file");
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();

      // Add files
      selectedFiles.forEach((file) => {
        formData.append("files", file);
      });

      // Add metadata
      formData.append("hospitalId", hospitalId);
      formData.append("imageType", imageType);
      formData.append("alt", alt);
      formData.append("caption", caption);

      const response = await fetch("/api/hospitals/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        setMessage(result.message);
        setSelectedFiles([]);
        setAlt("");
        setCaption("");

        // Call success callback if provided
        if (onUploadSuccess) {
          onUploadSuccess(result.data);
        }
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError("Failed to upload images. Please try again.");
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (imageType, imageIndex = null) => {
    if (!confirm("Are you sure you want to delete this image?")) {
      return;
    }

    try {
      const params = new URLSearchParams({
        hospitalId,
        imageType,
      });

      if (imageIndex !== null) {
        params.append("imageIndex", imageIndex);
      }

      const response = await fetch(`/api/hospitals/images?${params}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        setMessage(result.message);
        if (onUploadSuccess) {
          onUploadSuccess(result.data);
        }
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError("Failed to delete image. Please try again.");
      console.error("Delete error:", err);
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Hospital Image Upload</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {message && (
          <Alert>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <Label htmlFor="imageType">Image Type</Label>
          <select
            id="imageType"
            value={imageType}
            onChange={(e) => setImageType(e.target.value)}
            className="w-full p-2 border rounded-md"
          >
            <option value="gallery">Gallery Image</option>
            <option value="logo">Logo</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="files">Select Images</Label>
          <Input
            id="files"
            type="file"
            multiple={imageType === "gallery"}
            accept="image/*"
            onChange={handleFileChange}
            className="cursor-pointer"
          />
          <p className="text-sm text-gray-500">
            {imageType === "logo"
              ? "Select one logo image (JPEG, PNG, WebP, max 5MB)"
              : "Select multiple gallery images (JPEG, PNG, WebP, max 5MB each)"}
          </p>
        </div>

        {selectedFiles.length > 0 && (
          <div className="space-y-2">
            <Label>Selected Files:</Label>
            <ul className="text-sm text-gray-600">
              {selectedFiles.map((file, index) => (
                <li key={index}>
                  • {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="alt">Alt Text (Optional)</Label>
          <Input
            id="alt"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder="Describe the image for accessibility"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="caption">Caption (Optional)</Label>
          <Input
            id="caption"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Image caption"
          />
        </div>

        <Button
          onClick={handleUpload}
          disabled={uploading || selectedFiles.length === 0}
          className="w-full"
        >
          {uploading ? "Uploading..." : "Upload Images"}
        </Button>
      </CardContent>
    </Card>
  );
}
