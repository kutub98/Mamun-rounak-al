"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function UploadDebugger() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      console.log("File selected:", file);
    }
  };

  const testUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file first");
      return;
    }

    setUploading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("files", selectedFile);
      formData.append("testField", "test value");

      console.log("Sending test upload...");
      console.log("FormData entries:");
      for (let [key, value] of formData.entries()) {
        console.log(key, value);
      }

      const response = await fetch("/api/test-upload", {
        method: "POST",
        body: formData,
      });

      console.log("Test upload response status:", response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Test upload result:", result);

      setResult(result);
      toast.success("Test upload successful!");
    } catch (error) {
      console.error("Test upload error:", error);
      toast.error(`Test upload failed: ${error.message}`);
      setResult({ error: error.message });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-6 border rounded-lg bg-gray-50">
      <h3 className="text-lg font-semibold mb-4">Upload Debugger</h3>

      <div className="space-y-4">
        <div>
          <Label htmlFor="testFile">Select Test File</Label>
          <Input
            id="testFile"
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="mt-1"
          />
          {selectedFile && (
            <p className="text-sm text-gray-600 mt-1">
              Selected: {selectedFile.name} ({selectedFile.size} bytes)
            </p>
          )}
        </div>

        <Button
          onClick={testUpload}
          disabled={!selectedFile || uploading}
          className="w-full"
        >
          {uploading ? "Testing..." : "Test Upload"}
        </Button>

        {result && (
          <div className="mt-4 p-4 bg-white border rounded">
            <h4 className="font-semibold mb-2">Result:</h4>
            <pre className="text-sm overflow-auto">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
