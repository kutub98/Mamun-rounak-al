// components/SpecializationForm.js
"use client";

import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  XMarkIcon,
  PhotoIcon,
  CloudArrowUpIcon,
} from "@heroicons/react/24/outline";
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
import { commonAliases } from "@/lib/specializationAliases";
import Image from "next/image";

export default function SpecializationForm({
  showForm,
  setShowForm,
  editingSpecialization,
  setEditingSpecialization,
  onSpecializationSaved,
  topLevelSpecializations,
}) {
  const { t } = useLanguage();
  const submitButtonRef = useRef(null);

  // Icon upload state
  const [iconUpload, setIconUpload] = useState({
    file: null,
    alt: "",
    caption: "",
  });

  // Form state
  const [formData, setFormData] = useState({
    name: { en: "", bn: "", alias: [] },
    parent_id: null,
    description: { en: "", bn: "" },
    icon: "",
    is_active: true,
  });

  // Reset form when editing specialization changes
  useEffect(() => {
    if (editingSpecialization) {
      setFormData({
        name: {
          en: editingSpecialization.name.en,
          bn: editingSpecialization.name.bn,
          alias: editingSpecialization.name.alias || [],
        },
        parent_id: editingSpecialization.parent_id,
        description: editingSpecialization.description || { en: "", bn: "" },
        icon: editingSpecialization.icon || "",
        is_active: editingSpecialization.is_active,
      });
    } else {
      // Reset form data directly
      setFormData({
        name: { en: "", bn: "", alias: [] },
        parent_id: null,
        description: { en: "", bn: "" },
        icon: "",
        is_active: true,
      });
      setIconUpload({
        file: null,
        alt: "",
        caption: "",
      });
    }
  }, [editingSpecialization]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("Form submission started with data:", {
      formData,
      iconUpload,
      editingSpecialization: editingSpecialization?._id,
    });

    // Show loading state
    const submitButton = submitButtonRef.current;
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = editingSpecialization
      ? "Updating..."
      : "Creating...";

    try {
      const url = editingSpecialization
        ? `/api/specializations/${editingSpecialization._id}`
        : "/api/specializations";

      const method = editingSpecialization ? "PUT" : "POST";

      console.log("Sending specialization data to:", url, "Method:", method);

      // First, save the specialization data
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      console.log("Specialization API response status:", response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Specialization API result:", result);

      if (result.success) {
        const specializationId = result.data._id || editingSpecialization._id;
        console.log("Specialization saved successfully, ID:", specializationId);

        let iconUploadSuccess = true;
        let iconUploadErrors = [];

        // Upload icon if selected
        if (iconUpload.file) {
          console.log("Uploading icon...");
          try {
            const iconFormData = new FormData();
            iconFormData.append("files", iconUpload.file);
            iconFormData.append("specializationId", specializationId);
            iconFormData.append("imageType", "icon");
            iconFormData.append("alt", iconUpload.alt);
            iconFormData.append("caption", iconUpload.caption);

            console.log("Icon FormData prepared, sending request...");

            const iconResponse = await fetch("/api/specializations/upload", {
              method: "POST",
              body: iconFormData,
            });

            console.log("Icon upload response status:", iconResponse.status);
            console.log("Icon upload response headers:", iconResponse.headers);
            console.log("Icon upload response ok:", iconResponse.ok);

            if (!iconResponse.ok) {
              throw new Error(
                `Icon upload HTTP error! status: ${iconResponse.status}`
              );
            }

            const iconResult = await iconResponse.json();
            console.log("Icon upload result:", iconResult);

            if (!iconResult.success) {
              iconUploadSuccess = false;
              iconUploadErrors.push(`Icon upload failed: ${iconResult.error}`);
              console.error("Icon upload error:", iconResult);
            } else {
              console.log("Icon uploaded successfully:", iconResult);
            }
          } catch (iconError) {
            iconUploadSuccess = false;
            iconUploadErrors.push(`Icon upload error: ${iconError.message}`);
            console.error("Icon upload error:", iconError);
          }
        }

        // Show appropriate success/error messages
        if (iconUploadSuccess) {
          console.log("All operations completed successfully");
          onSpecializationSaved();
          resetForm();
          toast.success(
            editingSpecialization
              ? t("specializationUpdated")
              : t("specializationCreated")
          );
        } else {
          // Specialization saved but icon upload failed
          console.log("Specialization saved but icon upload failed");
          onSpecializationSaved();
          resetForm();
          toast.success(
            editingSpecialization
              ? t("specializationUpdated")
              : t("specializationCreated")
          );
          // Show icon upload errors separately
          iconUploadErrors.forEach((error) => {
            toast.error(error);
          });
        }
      } else {
        // Show detailed error message
        const errorMessage =
          result.error || "An error occurred while saving the specialization";
        toast.error(errorMessage);
        console.error("Specialization save error:", result);
      }
    } catch (error) {
      console.error("Error saving specialization:", error);
      toast.error(`Network error: ${error.message}`);
    } finally {
      // Reset button state
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: { en: "", bn: "", alias: [] },
      parent_id: null,
      description: { en: "", bn: "" },
      icon: "",
      is_active: true,
    });
    setIconUpload({
      file: null,
      alt: "",
      caption: "",
    });
    setEditingSpecialization(null);
    setShowForm(false);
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
                  {editingSpecialization
                    ? t("editSpecialization")
                    : t("addSpecialization")}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {editingSpecialization
                    ? "Update specialization information"
                    : "Add a new specialization to the system"}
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
                  <Label htmlFor="nameEn">{t("specializationNameEn")} *</Label>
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
                    placeholder="Enter specialization name in English"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nameBn">{t("specializationNameBn")} *</Label>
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
                    placeholder="Enter specialization name in Bengali"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t("parentCategory")}</Label>
                <Select
                  value={formData.parent_id || "none"}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      parent_id: value === "none" ? null : value,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select parent category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t("noParent")}</SelectItem>
                    {topLevelSpecializations
                      .filter(
                        (spec) =>
                          !editingSpecialization ||
                          spec._id !== editingSpecialization._id
                      )
                      .map((spec) => (
                        <SelectItem key={spec._id} value={spec._id}>
                          {spec.name.en}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Alias Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">
                {t("specializationAlias")}
              </h3>

              {/* Unified alias selection with custom input */}
              <div className="space-y-3">
                <Label>Select aliases (common + custom):</Label>

                {/* Multi-select with custom input capability */}
                <div className="space-y-2">
                  <MultiSelect
                    options={commonAliases.map((alias) => ({
                      value: alias,
                      label: alias,
                    }))}
                    selected={formData.name.alias}
                    onChange={(selected) => {
                      setFormData((prev) => ({
                        ...prev,
                        name: { ...prev.name, alias: selected },
                      }));
                    }}
                    placeholder="Search common aliases or type custom ones..."
                    maxCount={10}
                    allowCustom={true}
                    onCustomAdd={(customAlias) => {
                      if (
                        customAlias &&
                        !formData.name.alias.includes(customAlias)
                      ) {
                        setFormData((prev) => ({
                          ...prev,
                          name: {
                            ...prev.name,
                            alias: [...prev.name.alias, customAlias],
                          },
                        }));
                      }
                    }}
                  />
                </div>

                {/* Display selected aliases with type indicators */}
                {formData.name.alias.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-sm text-gray-600">
                      Selected aliases ({formData.name.alias.length}):
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {formData.name.alias.map((alias, index) => {
                        const isCommon = commonAliases.includes(alias);
                        return (
                          <span
                            key={index}
                            className={`inline-flex items-center px-3 py-1 rounded-full text-sm border ${
                              isCommon
                                ? "bg-[#1b3975]/10 text-[#1b3975] border-[#1b3975]/20"
                                : "bg-blue-50 text-blue-700 border-blue-200"
                            }`}
                          >
                            {alias}
                            {!isCommon && (
                              <span className="ml-1 text-xs text-blue-500">
                                (custom)
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                const newAliases = formData.name.alias.filter(
                                  (_, i) => i !== index
                                );
                                setFormData((prev) => ({
                                  ...prev,
                                  name: { ...prev.name, alias: newAliases },
                                }));
                              }}
                              className={`ml-2 hover:opacity-70 ${
                                isCommon
                                  ? "text-[#1b3975] hover:text-[#148B7D]"
                                  : "text-blue-600 hover:text-blue-800"
                              }`}
                            >
                              <XMarkIcon className="w-3 h-3" />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Help text */}
                <div className="text-xs text-gray-500">
                  💡 You can select from common medical aliases or type custom
                  ones directly in the search box.
                </div>
              </div>
            </div>

            {/* Description Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Description</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="descriptionEn">{t("descriptionEn")}</Label>
                  <textarea
                    id="descriptionEn"
                    value={formData.description.en}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: {
                          ...prev.description,
                          en: e.target.value,
                        },
                      }))
                    }
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1b3975] focus:border-[#1b3975] transition-colors"
                    placeholder="Enter description in English"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="descriptionBn">{t("descriptionBn")}</Label>
                  <textarea
                    id="descriptionBn"
                    value={formData.description.bn}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: {
                          ...prev.description,
                          bn: e.target.value,
                        },
                      }))
                    }
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1b3975] focus:border-[#1b3975] transition-colors"
                    placeholder="Enter description in Bengali"
                  />
                </div>
              </div>
            </div>

            {/* Icon Upload Section */}
            <div className="space-y-6">
              {/* Header */}
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  Specialization Icon
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Upload specialization icon (optional)
                </p>
              </div>

              {/* Icon Upload Container */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Icon Preview Area */}
                  <div className="flex flex-col items-center space-y-4">
                    <div className="relative w-32 h-32 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden">
                      {editingSpecialization && formData.icon ? (
                        <div className="relative w-full h-full">
                          <Image
                            src={formData.icon}
                            alt={`${formData.name.en} icon`}
                            width={128}
                            height={128}
                            className="w-full h-full object-contain p-2"
                          />
                        </div>
                      ) : iconUpload.file ? (
                        <div className="relative w-full h-full">
                          <Image
                            src={URL.createObjectURL(iconUpload.file)}
                            alt="New icon preview"
                            width={128}
                            height={128}
                            className="w-full h-full object-contain p-2"
                          />
                        </div>
                      ) : (
                        <div className="text-center p-4">
                          <PhotoIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-xs text-gray-500">Icon Preview</p>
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
                          ".ico",
                        ],
                      }}
                      maxFiles={1}
                      maxSize={2 * 1024 * 1024} // 2MB
                      onDrop={(acceptedFiles) => {
                        setIconUpload((prev) => ({
                          ...prev,
                          file: acceptedFiles[0] || null,
                        }));
                      }}
                      onError={(error) => {
                        console.error("Icon upload error:", error);
                        toast.error(`Icon upload error: ${error.message}`);
                      }}
                      src={iconUpload.file ? [iconUpload.file] : []}
                    >
                      <DropzoneEmptyState
                        icon={
                          <CloudArrowUpIcon className="w-8 h-8 text-gray-400" />
                        }
                        title="Upload icon"
                        description="PNG, JPG, WEBP, SVG or ICO. Max 2MB."
                      />
                      <DropzoneContent />
                    </Dropzone>

                    {/* Icon Metadata */}
                    {iconUpload.file && (
                      <div className="mt-4 space-y-3 p-3 bg-gray-50 rounded-lg">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Alt Text
                          </label>
                          <Input
                            type="text"
                            placeholder="Describe the icon for accessibility"
                            value={iconUpload.alt}
                            onChange={(e) =>
                              setIconUpload((prev) => ({
                                ...prev,
                                alt: e.target.value,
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
                            value={iconUpload.caption}
                            onChange={(e) =>
                              setIconUpload((prev) => ({
                                ...prev,
                                caption: e.target.value,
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
                {editingSpecialization ? t("update") : t("save")}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
