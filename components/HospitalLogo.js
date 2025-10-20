"use client";

import { useState } from "react";
import { BuildingOfficeIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export default function HospitalLogo({
  logo,
  hospitalName,
  onDelete,
  size = "medium",
  showDelete = false,
}) {
  const [imageError, setImageError] = useState(false);

  const sizeClasses = {
    small: "w-12 h-12",
    medium: "w-20 h-20",
    large: "w-32 h-32",
  };

  const iconSizes = {
    small: "w-6 h-6",
    medium: "w-8 h-8",
    large: "w-12 h-12",
  };

  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <div className="relative inline-block">
      {logo && !imageError ? (
        <div className="relative">
          <img
            src={logo}
            alt={`${hospitalName} Logo`}
            className={`${sizeClasses[size]} rounded-lg object-cover border-2 border-gray-200 shadow-sm`}
            onError={handleImageError}
          />
          {/* Logo Badge */}
          <div className="absolute -top-2 -right-2 bg-[#1b3975] text-white text-xs px-2 py-1 rounded-full font-medium">
            Logo
          </div>
          {/* Delete Button */}
          {showDelete && onDelete && (
            <Button
              variant="destructive"
              size="sm"
              className="absolute -top-2 -left-2 w-6 h-6 p-0"
              onClick={onDelete}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      ) : (
        <div
          className={`${sizeClasses[size]} rounded-lg bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center`}
        >
          <BuildingOfficeIcon className={`${iconSizes[size]} text-gray-400`} />
        </div>
      )}
    </div>
  );
}
