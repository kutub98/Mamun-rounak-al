import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, ChevronLeft, ChevronRight, Upload } from "lucide-react";
import HospitalLogo from "./HospitalLogo";

export default function HospitalImageSlider({
  hospital,
  onDeleteImage,
  onUploadClick,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Combine logo and gallery images for the slider
  const allImages = [];

  if (hospital?.images?.logo) {
    allImages.push({
      url: hospital.images.logo,
      type: "logo",
      alt: "Hospital Logo",
      caption: "Hospital Logo",
    });
  }

  if (hospital?.images?.gallery) {
    hospital.images.gallery.forEach((img, index) => {
      allImages.push({
        ...img,
        type: "gallery",
        index,
      });
    });
  }

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const goToImage = (index) => {
    setCurrentIndex(index);
  };

  if (allImages.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="p-8 text-center">
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Images Yet
          </h3>
          <p className="text-gray-500 mb-4">
            Upload images to showcase your hospital
          </p>
          {onUploadClick && (
            <Button onClick={onUploadClick} variant="outline">
              Upload Images
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  // Separate logo and gallery images
  const logoImage = hospital?.images?.logo
    ? {
        url: hospital.images.logo,
        type: "logo",
        alt: "Hospital Logo",
        caption: "Hospital Logo",
      }
    : null;

  const galleryImages = hospital?.images?.gallery || [];

  return (
    <div className="space-y-6">
      {/* Logo Section */}
      {logoImage && (
        <div className="bg-white rounded-lg border p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Badge variant="default" className="mr-2">
              Logo
            </Badge>
            Hospital Logo
          </h3>
          <div className="flex items-center space-x-4">
            <HospitalLogo
              logo={logoImage.url}
              hospitalName={hospital?.name?.en || "Hospital"}
              size="large"
              showDelete={!!onDeleteImage}
              onDelete={() => onDeleteImage("logo")}
            />
            <div className="flex-1">
              <p className="text-sm text-gray-600">
                Official hospital logo displayed in the header and throughout
                the system.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Section */}
      {galleryImages.length > 0 && (
        <div className="bg-white rounded-lg border p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Badge variant="secondary" className="mr-2">
              Gallery
            </Badge>
            Hospital Gallery ({galleryImages.length} images)
          </h3>

          {/* Main Gallery Display */}
          <div className="relative mb-4">
            <div className="aspect-video bg-gray-100 relative overflow-hidden rounded-lg">
              <img
                src={galleryImages[currentIndex]?.url || galleryImages[0]?.url}
                alt={galleryImages[currentIndex]?.alt || "Gallery Image"}
                className="w-full h-full object-cover"
              />

              {/* Delete Button */}
              {onDeleteImage && galleryImages.length > 0 && (
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={() => onDeleteImage("gallery", currentIndex)}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {/* Navigation Arrows */}
            {galleryImages.length > 1 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute left-2 top-1/2 transform -translate-y-1/2"
                  onClick={prevImage}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2"
                  onClick={nextImage}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>

          {/* Gallery Info */}
          {galleryImages.length > 0 && (
            <div className="mb-4">
              <h4 className="font-medium text-gray-900 mb-1">
                {galleryImages[currentIndex]?.caption ||
                  galleryImages[currentIndex]?.alt ||
                  "Gallery Image"}
              </h4>
              {galleryImages[currentIndex]?.caption &&
                galleryImages[currentIndex]?.alt &&
                galleryImages[currentIndex]?.caption !==
                  galleryImages[currentIndex]?.alt && (
                  <p className="text-sm text-gray-600 mb-2">
                    {galleryImages[currentIndex]?.alt}
                  </p>
                )}
              <p className="text-sm text-gray-500">
                {currentIndex + 1} of {galleryImages.length}
              </p>
            </div>
          )}

          {/* Thumbnail Navigation */}
          {galleryImages.length > 1 && (
            <div className="mb-4">
              <div className="flex space-x-2 overflow-x-auto">
                {galleryImages.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => goToImage(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 ${
                      index === currentIndex
                        ? "border-blue-500"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.alt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Upload Button */}
      {onUploadClick && (
        <div className="text-center">
          <Button onClick={onUploadClick} variant="outline" className="w-full">
            <Upload className="h-4 w-4 mr-2" />
            {logoImage || galleryImages.length > 0
              ? "Upload More Images"
              : "Upload Images"}
          </Button>
        </div>
      )}
    </div>
  );
}
