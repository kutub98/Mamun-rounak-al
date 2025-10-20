"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import HospitalImageUpload from "@/components/HospitalImageUpload";
import HospitalImageSlider from "@/components/HospitalImageSlider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

export default function HospitalImagesPage() {
  const params = useParams();
  const hospitalId = params.id; // Assuming the hospital ID is in the URL params

  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("view");

  // Fetch hospital data
  useEffect(() => {
    const fetchHospital = async () => {
      try {
        const response = await fetch(`/api/hospitals/${hospitalId}`);
        const result = await response.json();

        if (result.success) {
          setHospital(result.data);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError("Failed to fetch hospital data");
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };

    if (hospitalId) {
      fetchHospital();
    }
  }, [hospitalId]);

  const handleUploadSuccess = (uploadData) => {
    // Refresh hospital data after successful upload
    const fetchUpdatedHospital = async () => {
      try {
        const response = await fetch(`/api/hospitals/${hospitalId}`);
        const result = await response.json();

        if (result.success) {
          setHospital(result.data);
        }
      } catch (err) {
        console.error("Error refreshing hospital data:", err);
      }
    };

    fetchUpdatedHospital();
  };

  const handleDeleteImage = async (imageType, imageIndex = null) => {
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
        // Refresh hospital data
        handleUploadSuccess(result.data);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError("Failed to delete image. Please try again.");
      console.error("Delete error:", err);
    }
  };

  // Loading state is now handled by top loader

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!hospital) {
    return (
      <div className="container mx-auto p-6">
        <Alert>
          <AlertDescription>Hospital not found</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{hospital.name.en}</h1>
          <p className="text-gray-600">{hospital.name.bn}</p>
        </div>
        <Button onClick={() => setActiveTab("upload")} variant="outline">
          Manage Images
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="view">View Images</TabsTrigger>
          <TabsTrigger value="upload">Upload Images</TabsTrigger>
        </TabsList>

        <TabsContent value="view" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Hospital Images</CardTitle>
            </CardHeader>
            <CardContent>
              <HospitalImageSlider
                hospital={hospital}
                onDeleteImage={handleDeleteImage}
                onUploadClick={() => setActiveTab("upload")}
              />
            </CardContent>
          </Card>

          {/* Image Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#1b3975]">
                    {hospital.images?.logo ? 1 : 0}
                  </div>
                  <div className="text-sm text-gray-600">Logo</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {hospital.images?.gallery?.length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Gallery Images</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {(hospital.images?.logo ? 1 : 0) +
                      (hospital.images?.gallery?.length || 0)}
                  </div>
                  <div className="text-sm text-gray-600">Total Images</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="upload" className="space-y-4">
          <HospitalImageUpload
            hospitalId={hospitalId}
            onUploadSuccess={handleUploadSuccess}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
