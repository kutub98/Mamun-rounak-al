// components/SpecializationIcon.js
import React, { useState } from "react";

const SpecializationIcon = ({ icon, name, size = "medium" }) => {
  const [imgError, setImgError] = useState(false);

  // Debug logging
  console.log("SpecializationIcon props:", { icon, name, size });

  // Determine size classes
  const sizeClasses = {
    small: "w-8 h-8 text-sm",
    medium: "w-12 h-12 text-lg",
    large: "w-16 h-16 text-xl",
  };

  const iconSizeClass = sizeClasses[size] || sizeClasses.medium;

  // Get the first character of the name for fallback
  const firstChar = name ? name.charAt(0).toUpperCase() : "";

  return (
    <div
      className={`${iconSizeClass} rounded-lg flex items-center justify-center bg-[#1b3975]/10 text-[#1b3975] border border-[#1b3975]/20 overflow-hidden`}
    >
      {icon && !imgError ? (
        <img
          src={icon}
          alt={`${name} icon`}
          className="w-full h-full object-cover"
          onError={(e) => {
            console.log("Image load error for:", icon, e);
            setImgError(true);
          }}
          onLoad={() => {
            console.log("Image loaded successfully:", icon);
          }}
        />
      ) : (
        <span className="font-semibold">{firstChar}</span>
      )}
    </div>
  );
};

export default SpecializationIcon;
