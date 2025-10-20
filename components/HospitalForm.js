"use client";

import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  XMarkIcon,
  PhotoIcon,
  CloudArrowUpIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import {
  bangladeshAdminData,
  commonFacilities,
} from "@/lib/bangladeshAdminData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MultiSelect } from "@/components/ui/multi-select";
import {
  Dropzone,
  DropzoneContent,
  DropzoneEmptyState,
} from "@/components/ui/shadcn-io/dropzone";
import { toast } from "sonner";
import Image from "next/image";

export default function HospitalForm({
  showForm,
  setShowForm,
  editingHospital,
  setEditingHospital,
  onHospitalSaved,
  specializations,
}) {
  const { t } = useLanguage();
  const submitButtonRef = useRef(null);

  // Image upload state
  const [imageUpload, setImageUpload] = useState({
    logo: null,
    gallery: [],
    logoAlt: "",
    logoCaption: "",
    galleryAlt: "",
    galleryCaption: "",
  });

  // Preview URLs for images
  const [previewUrls, setPreviewUrls] = useState({
    logo: null,
    gallery: [],
  });

  // Existing images from hospital data
  const [existingImages, setExistingImages] = useState({
    logo: null,
    gallery: [],
  });

  // Form state
  const [formData, setFormData] = useState({
    name: { en: "", bn: "" },
    type: "Government",
    address: {
      en: "",
      bn: "",
      division: "",
      district: "",
      upazila: "",
      union: "",
    },
    location: {
      type: "Point",
      coordinates: [90.4125, 23.8103], // Default Dhaka coordinates
    },
    contact: {
      phone: "",
      email: "",
      emergency: "",
      website: "",
      social_media: {
        facebook: "",
        twitter: "",
        instagram: "",
        linkedin: "",
      },
    },
    facilities: [],
    bed_info: {
      total: 0,
      available: 0,
    },
    specializations: [],
    is_active: true,
  });

  // Generate preview URLs when images are selected
  useEffect(() => {
    // Clean up previous URLs to avoid memory leaks
    if (previewUrls.logo) {
      URL.revokeObjectURL(previewUrls.logo);
    }
    previewUrls.gallery.forEach((url) => URL.revokeObjectURL(url));

    // Create new preview URLs
    const newPreviewUrls = {
      logo: imageUpload.logo ? URL.createObjectURL(imageUpload.logo) : null,
      gallery: imageUpload.gallery.map((file) => URL.createObjectURL(file)),
    };

    setPreviewUrls(newPreviewUrls);

    // Cleanup function
    return () => {
      if (newPreviewUrls.logo) {
        URL.revokeObjectURL(newPreviewUrls.logo);
      }
      newPreviewUrls.gallery.forEach((url) => URL.revokeObjectURL(url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUpload.logo, imageUpload.gallery]);

  // Reset form when editing hospital changes
  useEffect(() => {
    if (editingHospital) {
      setFormData({
        name: editingHospital.name,
        type: editingHospital.type,
        address: editingHospital.address,
        location: editingHospital.location,
        contact: {
          phone: editingHospital.contact?.phone || "",
          email: editingHospital.contact?.email || "",
          emergency: editingHospital.contact?.emergency || "",
          website: editingHospital.contact?.website || "",
          social_media: {
            facebook: editingHospital.contact?.social_media?.facebook || "",
            twitter: editingHospital.contact?.social_media?.twitter || "",
            instagram: editingHospital.contact?.social_media?.instagram || "",
            linkedin: editingHospital.contact?.social_media?.linkedin || "",
          },
        },
        facilities: editingHospital.facilities || [],
        bed_info: editingHospital.bed_info,
        specializations: editingHospital.specializations.map((s) => s._id),
        is_active: editingHospital.is_active,
      });

      // Set existing images from hospital data
      setExistingImages({
        logo: editingHospital.images?.logo || null,
        gallery: editingHospital.images?.gallery || [],
      });

      // Reset image upload state for editing
      setImageUpload({
        logo: null,
        gallery: [],
        logoAlt: "",
        logoCaption: "",
        galleryAlt: "",
        galleryCaption: "",
      });
    } else {
      // Reset form data
      setFormData({
        name: { en: "", bn: "" },
        type: "Government",
        address: {
          en: "",
          bn: "",
          division: "",
          district: "",
          upazila: "",
          union: "",
        },
        location: {
          type: "Point",
          coordinates: [90.4125, 23.8103],
        },
        contact: {
          phone: "",
          email: "",
          emergency: "",
          website: "",
          social_media: {
            facebook: "",
            twitter: "",
            instagram: "",
            linkedin: "",
          },
        },
        facilities: [],
        bed_info: {
          total: 0,
          available: 0,
        },
        specializations: [],
        is_active: true,
      });
      setImageUpload({
        logo: null,
        gallery: [],
        logoAlt: "",
        logoCaption: "",
        galleryAlt: "",
        galleryCaption: "",
      });

      // Reset existing images
      setExistingImages({
        logo: null,
        gallery: [],
      });
    }
  }, [editingHospital]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("Form submission started with data:", {
      formData,
      imageUpload,
      editingHospital: editingHospital?._id,
    });

    // Show loading state
    const submitButton = submitButtonRef.current;
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = editingHospital ? "Updating..." : "Creating...";

    try {
      const url = editingHospital
        ? `/api/hospitals/${editingHospital._id}`
        : "/api/hospitals";

      const method = editingHospital ? "PUT" : "POST";

      console.log("Sending hospital data to:", url, "Method:", method);

      // Prepare data for submission - filter out empty optional fields
      const submissionData = {
        ...formData,
        address: {
          en: formData.address.en,
          bn: formData.address.bn,
          division: formData.address.division,
          district: formData.address.district,
          // Only include upazila and union if they have values
          ...(formData.address.upazila &&
            formData.address.upazila.trim() && {
              upazila: formData.address.upazila,
            }),
          ...(formData.address.union &&
            formData.address.union.trim() && { union: formData.address.union }),
        },
        contact: {
          phone: formData.contact.phone,
          email: formData.contact.email,
          emergency: formData.contact.emergency,
          // Only include website if it has a value
          ...(formData.contact.website &&
            formData.contact.website.trim() && {
              website: formData.contact.website,
            }),
          // Only include social_media if any field has a value
          social_media: {
            ...(formData.contact.social_media?.facebook &&
              formData.contact.social_media.facebook.trim() && {
                facebook: formData.contact.social_media.facebook,
              }),
            ...(formData.contact.social_media?.twitter &&
              formData.contact.social_media.twitter.trim() && {
                twitter: formData.contact.social_media.twitter,
              }),
            ...(formData.contact.social_media?.instagram &&
              formData.contact.social_media.instagram.trim() && {
                instagram: formData.contact.social_media.instagram,
              }),
            ...(formData.contact.social_media?.linkedin &&
              formData.contact.social_media.linkedin.trim() && {
                linkedin: formData.contact.social_media.linkedin,
              }),
          },
        },
      };

      console.log("Submission data:", JSON.stringify(submissionData, null, 2));

      // First, save the hospital data
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submissionData),
      });

      console.log("Hospital API response status:", response.status);

      if (!response.ok) {
        const errorResult = await response.json();
        console.error(errorResult);

        // Show detailed error message
        if (errorResult.error) {
          toast.error(`${errorResult.error}`);
        } else if (errorResult.errors) {
          // Handle validation errors
          const errorMessages = Object.values(errorResult.errors)
            .map((err) => err.message || err)
            .join(", ");
          toast.error(`${errorMessages}`);
        } else {
          toast.error(`${response.status}`);
        }
        return;
      }

      const result = await response.json();
      console.log("Hospital API result:", result);

      if (result.success) {
        const hospitalId = result.data._id || editingHospital._id;
        console.log("Hospital saved successfully, ID:", hospitalId);

        let imageUploadSuccess = true;
        let imageUploadErrors = [];

        // Handle existing image deletions for editing
        if (editingHospital) {
          // Check if existing logo was removed
          if (editingHospital.images?.logo && !existingImages.logo) {
            console.log("Removing existing logo...");
            try {
              const deleteResponse = await fetch(
                `/api/hospitals/images?hospitalId=${hospitalId}&imageType=logo`,
                { method: "DELETE" }
              );
              const deleteResult = await deleteResponse.json();
              if (!deleteResult.success) {
                imageUploadErrors.push(
                  `Failed to remove logo: ${deleteResult.error}`
                );
              }
            } catch (error) {
              imageUploadErrors.push(`Error removing logo: ${error.message}`);
            }
          }

          // Check if any existing gallery images were removed
          const originalGallery = editingHospital.images?.gallery || [];
          const currentGallery = existingImages.gallery;

          // Find images that were removed
          const removedImages = originalGallery.filter(
            (originalImg, index) =>
              !currentGallery.some(
                (currentImg) => currentImg.url === originalImg.url
              )
          );

          // Delete removed gallery images
          for (const removedImg of removedImages) {
            const originalIndex = originalGallery.findIndex(
              (img) => img.url === removedImg.url
            );
            if (originalIndex !== -1) {
              console.log(
                `Removing gallery image at index ${originalIndex}...`
              );
              try {
                const deleteResponse = await fetch(
                  `/api/hospitals/images?hospitalId=${hospitalId}&imageType=gallery&imageIndex=${originalIndex}`,
                  { method: "DELETE" }
                );
                const deleteResult = await deleteResponse.json();
                if (!deleteResult.success) {
                  imageUploadErrors.push(
                    `Failed to remove gallery image: ${deleteResult.error}`
                  );
                }
              } catch (error) {
                imageUploadErrors.push(
                  `Error removing gallery image: ${error.message}`
                );
              }
            }
          }
        }

        // Upload images if any are selected
        if (imageUpload.logo || imageUpload.gallery.length > 0) {
          console.log("Starting image upload process...");

          // Upload logo if selected
          if (imageUpload.logo) {
            console.log("Uploading logo...");
            try {
              const logoFormData = new FormData();
              logoFormData.append("files", imageUpload.logo);
              logoFormData.append("hospitalId", hospitalId);
              logoFormData.append("imageType", "logo");
              logoFormData.append("alt", imageUpload.logoAlt);
              logoFormData.append("caption", imageUpload.logoCaption);

              console.log("Logo FormData prepared, sending request...");

              const logoResponse = await fetch("/api/hospitals/upload", {
                method: "POST",
                body: logoFormData,
              });

              console.log("Logo upload response status:", logoResponse.status);

              if (!logoResponse.ok) {
                throw new Error(
                  `Logo upload HTTP error! status: ${logoResponse.status}`
                );
              }

              const logoResult = await logoResponse.json();
              console.log("Logo upload result:", logoResult);

              if (!logoResult.success) {
                imageUploadSuccess = false;
                imageUploadErrors.push(
                  `Logo upload failed: ${logoResult.error}`
                );
                console.error("Logo upload error:", logoResult);
              } else {
                console.log("Logo uploaded successfully:", logoResult);
              }
            } catch (logoError) {
              imageUploadSuccess = false;
              imageUploadErrors.push(`Logo upload error: ${logoError.message}`);
              console.error("Logo upload error:", logoError);
            }
          }

          // Upload gallery images if selected
          if (imageUpload.gallery.length > 0) {
            console.log("Uploading gallery images...");
            try {
              const galleryFormData = new FormData();
              imageUpload.gallery.forEach((file, index) => {
                console.log(`Adding gallery file ${index + 1}:`, file.name);
                galleryFormData.append("files", file);
              });
              galleryFormData.append("hospitalId", hospitalId);
              galleryFormData.append("imageType", "gallery");
              galleryFormData.append("alt", imageUpload.galleryAlt);
              galleryFormData.append("caption", imageUpload.galleryCaption);

              console.log("Gallery FormData prepared, sending request...");

              const galleryResponse = await fetch("/api/hospitals/upload", {
                method: "POST",
                body: galleryFormData,
              });

              console.log(
                "Gallery upload response status:",
                galleryResponse.status
              );

              if (!galleryResponse.ok) {
                throw new Error(
                  `Gallery upload HTTP error! status: ${galleryResponse.status}`
                );
              }

              const galleryResult = await galleryResponse.json();
              console.log("Gallery upload result:", galleryResult);

              if (!galleryResult.success) {
                imageUploadSuccess = false;
                imageUploadErrors.push(
                  `Gallery upload failed: ${galleryResult.error}`
                );
                console.error("Gallery upload error:", galleryResult);
              } else {
                console.log("Gallery uploaded successfully:", galleryResult);
              }
            } catch (galleryError) {
              imageUploadSuccess = false;
              imageUploadErrors.push(
                `Gallery upload error: ${galleryError.message}`
              );
              console.error("Gallery upload error:", galleryError);
            }
          }
        } else {
          console.log("No images to upload");
        }

        // Show appropriate success/error messages
        if (imageUploadSuccess) {
          console.log("All operations completed successfully");
          toast.success(
            editingHospital ? t("hospitalUpdated") : t("hospitalCreated")
          );
          // Call onHospitalSaved to refresh the data
          await onHospitalSaved();
          resetForm();
        } else {
          // Hospital saved but image upload failed
          console.log("Hospital saved but image upload failed");
          toast.success(
            editingHospital ? t("hospitalUpdated") : t("hospitalCreated")
          );
          // Call onHospitalSaved to refresh the data
          await onHospitalSaved();
          resetForm();
          // Show image upload errors separately
          imageUploadErrors.forEach((error) => {
            toast.error(error);
          });
        }
      } else {
        // Show detailed error message
        const errorMessage =
          result.error || "An error occurred while saving the hospital";
        toast.error(errorMessage);
        console.error("Hospital save error:", result);
      }
    } catch (error) {
      console.error("Error saving hospital:", error);
      if (error.message.includes("Failed to fetch")) {
        toast.error(
          "Network error: Unable to connect to server. Please check your internet connection."
        );
      } else {
        toast.error(`Error: ${error.message}`);
      }
    } finally {
      // Reset button state
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: { en: "", bn: "" },
      type: "Government",
      address: {
        en: "",
        bn: "",
        division: "",
        district: "",
        upazila: "",
        union: "",
      },
      location: {
        type: "Point",
        coordinates: [90.4125, 23.8103],
      },
      contact: {
        phone: "",
        email: "",
        emergency: "",
        website: "",
        social_media: {
          facebook: "",
          twitter: "",
          instagram: "",
          linkedin: "",
        },
      },
      facilities: [],
      bed_info: {
        total: 0,
        available: 0,
      },
      specializations: [],
      is_active: true,
    });
    setImageUpload({
      logo: null,
      gallery: [],
      logoAlt: "",
      logoCaption: "",
      galleryAlt: "",
      galleryCaption: "",
    });
    setEditingHospital(null);
    setShowForm(false);
  };

  // Remove a gallery image
  const removeGalleryImage = (index) => {
    setImageUpload((prev) => {
      const newGallery = [...prev.gallery];
      newGallery.splice(index, 1);
      return { ...prev, gallery: newGallery };
    });
  };

  // Remove logo
  const removeLogo = () => {
    setImageUpload((prev) => ({ ...prev, logo: null }));
  };

  // Remove existing logo
  const removeExistingLogo = () => {
    setExistingImages((prev) => ({ ...prev, logo: null }));
  };

  // Remove existing gallery image
  const removeExistingGalleryImage = (index) => {
    setExistingImages((prev) => {
      const newGallery = [...prev.gallery];
      newGallery.splice(index, 1);
      return { ...prev, gallery: newGallery };
    });
  };

  // Get available districts based on selected division
  const getAvailableDistricts = () => {
    if (!formData.address.division) return [];
    return bangladeshAdminData.districts[formData.address.division] || [];
  };

  // Get available upazilas based on selected district
  const getAvailableUpazilas = () => {
    if (!formData.address.division || !formData.address.district) return [];
    return (
      bangladeshAdminData.upazilas[formData.address.division]?.[
        formData.address.district
      ] || []
    );
  };

  // Get available unions based on selected upazila
  const getAvailableUnions = () => {
    if (
      !formData.address.division ||
      !formData.address.district ||
      !formData.address.upazila
    )
      return [];
    return (
      bangladeshAdminData.unions[formData.address.division]?.[
        formData.address.district
      ]?.[formData.address.upazila] || []
    );
  };

  if (!showForm) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingHospital ? t("editHospital") : t("addHospital")}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {editingHospital
                    ? "Update hospital information"
                    : "Add new hospital to the system"}
                </p>
              </div>

              {/* Status Section in Header */}
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-3">
                  {/* Toggle Switch */}
                  <div className="relative">
                    <input
                      type="checkbox"
                      id="isActive"
                      checked={formData.is_active}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          is_active: e.target.checked,
                        }))
                      }
                      className="sr-only"
                    />
                    <label
                      htmlFor="isActive"
                      className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#1b3975] focus:ring-offset-2 ${
                        formData.is_active ? "bg-[#1b3975]" : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                          formData.is_active ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </label>
                  </div>

                  {/* Status Label with Badge */}
                  <div className="flex items-center space-x-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        formData.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                          formData.is_active ? "bg-green-400" : "bg-red-400"
                        }`}
                      />
                      {formData.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={resetForm}
            className="text-gray-400 hover:text-gray-600 ml-4"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Form Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">
                Basic Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nameEn">{t("hospitalNameEn")} *</Label>
                  <Input
                    id="nameEn"
                    type="text"
                    required
                    value={formData.name.en}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        name: { ...prev.name, en: e.target.value },
                      }))
                    }
                    placeholder="Enter hospital name in English"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nameBn">{t("hospitalNameBn")} *</Label>
                  <Input
                    id="nameBn"
                    type="text"
                    required
                    value={formData.name.bn}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        name: { ...prev.name, bn: e.target.value },
                      }))
                    }
                    placeholder="Enter hospital name in Bengali"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t("hospitalType")} *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, type: value }))
                  }
                >
                  <SelectTrigger className="w-full lg:w-1/2">
                    <SelectValue placeholder="Select hospital type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Government">
                      {t("government")}
                    </SelectItem>
                    <SelectItem value="Private">{t("private")}</SelectItem>
                    <SelectItem value="Specialized">
                      {t("specialized")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Address Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">
                Address Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="addressEn">{t("addressEn")} *</Label>
                  <Input
                    id="addressEn"
                    type="text"
                    required
                    value={formData.address.en}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: { ...prev.address, en: e.target.value },
                      }))
                    }
                    placeholder="Enter address in English"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="addressBn">{t("addressBn")} *</Label>
                  <Input
                    id="addressBn"
                    type="text"
                    required
                    value={formData.address.bn}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: { ...prev.address, bn: e.target.value },
                      }))
                    }
                    placeholder="Enter address in Bengali"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>{t("division")} *</Label>
                  <Select
                    value={formData.address.division}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: {
                          ...prev.address,
                          division: value,
                          district: "",
                          upazila: "",
                          union: "",
                        },
                      }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select division" />
                    </SelectTrigger>
                    <SelectContent>
                      {bangladeshAdminData.divisions.map((div) => (
                        <SelectItem key={div.name} value={div.name}>
                          {div.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>{t("district")} *</Label>
                  <Select
                    value={formData.address.district}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: {
                          ...prev.address,
                          district: value,
                          upazila: "",
                          union: "",
                        },
                      }))
                    }
                    disabled={!formData.address.division}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select district" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableDistricts().map((dist) => (
                        <SelectItem key={dist.name} value={dist.name}>
                          {dist.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>{t("upazila")}</Label>
                  <Select
                    value={formData.address.upazila}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: {
                          ...prev.address,
                          upazila: value,
                          union: "",
                        },
                      }))
                    }
                    disabled={!formData.address.district}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select upazila" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableUpazilas().map((upazila) => (
                        <SelectItem key={upazila.name} value={upazila.name}>
                          {upazila.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>{t("union")}</Label>
                  <Select
                    value={formData.address.union}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: {
                          ...prev.address,
                          union: value,
                        },
                      }))
                    }
                    disabled={!formData.address.upazila}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select union" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableUnions().map((union) => (
                        <SelectItem key={union.name} value={union.name}>
                          {union.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Location Coordinates */}
              <div className="space-y-4">
                <h4 className="text-md font-medium text-gray-800">
                  Location Coordinates
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="longitude">Longitude *</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="any"
                      required
                      placeholder="90.4125"
                      value={formData.location.coordinates[0]}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          location: {
                            ...prev.location,
                            coordinates: [
                              parseFloat(e.target.value) || 0,
                              prev.location.coordinates[1],
                            ],
                          },
                        }))
                      }
                    />
                    <p className="text-xs text-gray-500">
                      Longitude (X-axis): -180 to 180
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="latitude">Latitude *</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="any"
                      required
                      placeholder="23.8103"
                      value={formData.location.coordinates[1]}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          location: {
                            ...prev.location,
                            coordinates: [
                              prev.location.coordinates[0],
                              parseFloat(e.target.value) || 0,
                            ],
                          },
                        }))
                      }
                    />
                    <p className="text-xs text-gray-500">
                      Latitude (Y-axis): -90 to 90
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">
                Contact Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">{t("phone")} *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    required
                    placeholder="+880XXXXXXXXXX"
                    value={formData.contact.phone}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, phone: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{t("email")} *</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={formData.contact.email}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, email: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergency">{t("emergency")}</Label>
                  <Input
                    id="emergency"
                    type="tel"
                    placeholder="+880XXXXXXXXXX"
                    value={formData.contact.emergency}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, emergency: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              {/* Website */}
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  type="url"
                  placeholder="https://www.hospital-website.com"
                  value={formData.contact.website}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, website: e.target.value },
                    }))
                  }
                />
              </div>

              {/* Social Media Links */}
              <div className="space-y-4">
                <h4 className="text-md font-medium text-gray-800">
                  Social Media Links
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="facebook">Facebook</Label>
                    <Input
                      id="facebook"
                      type="url"
                      placeholder="https://facebook.com/hospital-page"
                      value={formData.contact.social_media?.facebook || ""}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            social_media: {
                              ...(prev.contact.social_media || {}),
                              facebook: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="twitter">Twitter</Label>
                    <Input
                      id="twitter"
                      type="url"
                      placeholder="https://twitter.com/hospital-handle"
                      value={formData.contact.social_media?.twitter || ""}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            social_media: {
                              ...(prev.contact.social_media || {}),
                              twitter: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instagram">Instagram</Label>
                    <Input
                      id="instagram"
                      type="url"
                      placeholder="https://instagram.com/hospital-handle"
                      value={formData.contact.social_media?.instagram || ""}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            social_media: {
                              ...(prev.contact.social_media || {}),
                              instagram: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <Input
                      id="linkedin"
                      type="url"
                      placeholder="https://linkedin.com/company/hospital-name"
                      value={formData.contact.social_media?.linkedin || ""}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            social_media: {
                              ...(prev.contact.social_media || {}),
                              linkedin: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Bed Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">
                Bed Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="totalBeds">{t("totalBeds")} *</Label>
                  <Input
                    id="totalBeds"
                    type="number"
                    min="1"
                    required
                    value={formData.bed_info.total}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        bed_info: {
                          ...prev.bed_info,
                          total: parseInt(e.target.value) || 0,
                        },
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="availableBeds">{t("availableBeds")} *</Label>
                  <Input
                    id="availableBeds"
                    type="number"
                    min="0"
                    max={formData.bed_info.total}
                    required
                    value={formData.bed_info.available}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        bed_info: {
                          ...prev.bed_info,
                          available: parseInt(e.target.value) || 0,
                        },
                      }))
                    }
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Specializations */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {t("hospitalSpecializations")}
                  {formData.type === "Specialized" && (
                    <span className="ml-2 text-sm text-gray-500">
                      ({t("selectOne")})
                    </span>
                  )}
                  {formData.type !== "Specialized" && (
                    <span className="ml-2 text-sm text-gray-500">
                      ({t("selectMultiple")})
                    </span>
                  )}
                </h3>
                <MultiSelect
                  options={specializations.map((spec) => ({
                    value: spec._id,
                    label: spec.name.en,
                  }))}
                  selected={formData.specializations}
                  onChange={(selected) => {
                    // If hospital type is "Specialized", allow only one selection
                    if (formData.type === "Specialized") {
                      setFormData((prev) => ({
                        ...prev,
                        specializations: selected.slice(-1), // Keep only the last selected
                      }));
                    } else {
                      setFormData((prev) => ({
                        ...prev,
                        specializations: selected,
                      }));
                    }
                  }}
                  placeholder="Select specializations..."
                  maxCount={2}
                />
              </div>

              {/* Facilities */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Facilities
                </h3>
                <MultiSelect
                  options={commonFacilities.map((facility) => ({
                    value: facility,
                    label: facility,
                  }))}
                  selected={formData.facilities}
                  onChange={(selected) => {
                    setFormData((prev) => ({
                      ...prev,
                      facilities: selected,
                    }));
                  }}
                  placeholder="Select facilities..."
                  maxCount={3}
                />
              </div>
            </div>

            <div className="space-y-6">
              {/* Header */}
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  Hospital Images
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Upload hospital logo and gallery images (optional)
                </p>
              </div>

              {/* Main Layout: Logo (Left) + Gallery (Right) */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {/* Left Column: Logo with Integrated Preview */}
                <div className="space-y-5">
                  <div>
                    <Label className="text-base font-medium text-gray-900">
                      Hospital Logo
                    </Label>
                    <p className="text-sm text-gray-500 mt-1">
                      Recommended: Square format, transparent background
                    </p>
                  </div>

                  {/* Logo Upload & Preview Container */}
                  <div className="bg-white rounded-xl border border-gray-200 p-5">
                    <div className="flex flex-col md:flex-row gap-6">
                      {/* Logo Preview Area */}
                      <div className="flex flex-col items-center space-y-4">
                        <div className="relative w-32 h-32 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden">
                          {existingImages.logo ? (
                            <div className="relative w-full h-full">
                              <Image
                                src={existingImages.logo}
                                alt="Current hospital logo"
                                width={128}
                                height={128}
                                className="w-full h-full object-contain p-2"
                              />
                              <button
                                type="button"
                                onClick={removeExistingLogo}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1.5 shadow-lg hover:bg-red-600 transition-colors"
                                title="Remove current logo"
                              >
                                <XMarkIcon className="w-3 h-3" />
                              </button>
                            </div>
                          ) : previewUrls.logo ? (
                            <div className="relative w-full h-full">
                              <Image
                                src={previewUrls.logo}
                                alt="New logo preview"
                                width={128}
                                height={128}
                                className="w-full h-full object-contain p-2"
                              />
                              <button
                                type="button"
                                onClick={removeLogo}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1.5 shadow-lg hover:bg-red-600 transition-colors"
                              >
                                <XMarkIcon className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <div className="text-center p-4">
                              <PhotoIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                              <p className="text-xs text-gray-500">
                                Logo Preview
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Upload Area */}
                      <div className="flex-1">
                        <Dropzone
                          accept={{
                            "image/*": [
                              ".jpeg",
                              ".jpg",
                              ".png",
                              ".webp",
                              ".svg",
                            ],
                          }}
                          maxFiles={1}
                          maxSize={2 * 1024 * 1024}
                          onDrop={(acceptedFiles) => {
                            setImageUpload((prev) => ({
                              ...prev,
                              logo: acceptedFiles[0] || null,
                            }));
                          }}
                          onError={(error) => {
                            toast.error(`Logo upload error: ${error.message}`);
                          }}
                          src={imageUpload.logo ? [imageUpload.logo] : []}
                        >
                          <DropzoneEmptyState
                            icon={
                              <CloudArrowUpIcon className="w-8 h-8 text-gray-400" />
                            }
                            title="Upload logo"
                            description="PNG, JPG, WEBP or SVG. Max 2MB."
                          />
                          <DropzoneContent />
                        </Dropzone>

                        {/* Logo Metadata */}
                        {(imageUpload.logo || existingImages.logo) && (
                          <div className="mt-4 space-y-3 p-3 bg-gray-50 rounded-lg">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Alt Text
                              </label>
                              <Input
                                type="text"
                                placeholder="Describe the logo for accessibility"
                                value={imageUpload.logoAlt}
                                onChange={(e) =>
                                  setImageUpload((prev) => ({
                                    ...prev,
                                    logoAlt: e.target.value,
                                  }))
                                }
                                className="text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Caption
                              </label>
                              <Input
                                type="text"
                                placeholder="Optional caption"
                                value={imageUpload.logoCaption}
                                onChange={(e) =>
                                  setImageUpload((prev) => ({
                                    ...prev,
                                    logoCaption: e.target.value,
                                  }))
                                }
                                className="text-sm"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Gallery */}
                <div className="space-y-5">
                  <div>
                    <Label className="text-base font-medium text-gray-900">
                      Gallery Images
                    </Label>
                    <p className="text-sm text-gray-500 mt-1">
                      Showcase your hospital facilities and environment
                    </p>
                  </div>

                  {/* Gallery Container */}
                  <div className="bg-white rounded-xl border border-gray-200 p-5">
                    {/* Gallery Upload */}
                    <Dropzone
                      accept={{ "image/*": [".jpeg", ".jpg", ".png", ".webp"] }}
                      maxFiles={10}
                      maxSize={5 * 1024 * 1024}
                      onDrop={(acceptedFiles) => {
                        setImageUpload((prev) => ({
                          ...prev,
                          gallery: [...prev.gallery, ...acceptedFiles].slice(
                            0,
                            10
                          ),
                        }));
                      }}
                      onError={(error) => {
                        toast.error(`Gallery upload error: ${error.message}`);
                      }}
                      src={imageUpload.gallery}
                    >
                      <DropzoneEmptyState
                        icon={
                          <Squares2X2Icon className="w-8 h-8 text-gray-400" />
                        }
                        title="Upload gallery images"
                        description="Up to 10 images, 5MB each"
                      />
                      <DropzoneContent />
                    </Dropzone>

                    {/* Gallery Preview Grid */}
                    {(existingImages.gallery.length > 0 ||
                      previewUrls.gallery.length > 0) && (
                      <div className="mt-6 space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="text-sm font-medium text-gray-900">
                            Gallery Preview (
                            {existingImages.gallery.length +
                              previewUrls.gallery.length}
                            /10)
                          </h4>
                          <span className="text-xs text-gray-500">
                            {existingImages.gallery.length} current •{" "}
                            {previewUrls.gallery.length} new
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                          {/* Existing Images */}
                          {existingImages.gallery.map((image, index) => (
                            <div
                              key={`existing-${index}`}
                              className="relative group"
                            >
                              <div className="aspect-square rounded-lg border border-gray-200 overflow-hidden bg-gray-50">
                                <Image
                                  src={image.url}
                                  alt={
                                    image.alt || `Gallery image ${index + 1}`
                                  }
                                  width={120}
                                  height={120}
                                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  removeExistingGalleryImage(index)
                                }
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                                title="Remove image"
                              >
                                <XMarkIcon className="w-3 h-3" />
                              </button>
                              <div className="absolute bottom-1 left-1 bg-[#fff] text-[#1b3975] text-[10px] px-1.5 py-0.1 rounded-full">
                                Current
                              </div>
                            </div>
                          ))}

                          {/* New Images */}
                          {previewUrls.gallery.map((url, index) => (
                            <div
                              key={`new-${index}`}
                              className="relative group"
                            >
                              <div className="aspect-square rounded-lg border border-gray-200 overflow-hidden bg-gray-50">
                                <Image
                                  src={url}
                                  alt={`New gallery image ${index + 1}`}
                                  width={120}
                                  height={120}
                                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => removeGalleryImage(index)}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                              >
                                <XMarkIcon className="w-3 h-3" />
                              </button>
                              <div className="absolute bottom-1 left-1 bg-green-600 text-white text-[10px] px-1.5 py-0.5 rounded">
                                New
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Gallery Metadata */}
                        {(imageUpload.gallery.length > 0 ||
                          existingImages.gallery.length > 0) && (
                          <div className="pt-4 border-t border-gray-200 space-y-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Gallery Alt Text
                              </label>
                              <Input
                                type="text"
                                placeholder="Describe the gallery for accessibility"
                                value={imageUpload.galleryAlt}
                                onChange={(e) =>
                                  setImageUpload((prev) => ({
                                    ...prev,
                                    galleryAlt: e.target.value,
                                  }))
                                }
                                className="text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Gallery Caption
                              </label>
                              <Input
                                type="text"
                                placeholder="Optional gallery caption"
                                value={imageUpload.galleryCaption}
                                onChange={(e) =>
                                  setImageUpload((prev) => ({
                                    ...prev,
                                    galleryCaption: e.target.value,
                                  }))
                                }
                                className="text-sm"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button type="button" variant="outline" onClick={resetForm}>
                {t("cancel")}
              </Button>
              <Button
                ref={submitButtonRef}
                type="submit"
                className="bg-[#1b3975] hover:bg-[#148B7D] text-white"
              >
                {editingHospital ? t("update") : t("save")}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
