"use client";

import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  XMarkIcon,
  PhotoIcon,
  CloudArrowUpIcon,
  PlusIcon,
  TrashIcon,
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
import Image from "next/image";

export default function DoctorForm({
  showForm,
  setShowForm,
  editingDoctor,
  setEditingDoctor,
  onDoctorSaved,
  hospitals,
  specializations,
}) {
  const { t } = useLanguage();
  const submitButtonRef = useRef(null);

  // Image upload state
  const [imageUpload, setImageUpload] = useState({
    profile: null,
    profileAlt: "",
    profileCaption: "",
  });

  // Preview URLs for images
  const [previewUrls, setPreviewUrls] = useState({
    profile: null,
  });

  // Existing images from doctor data
  const [existingImages, setExistingImages] = useState({
    profile: null,
  });

  // Form state
  const [formData, setFormData] = useState({
    name: { en: "", bn: "" },
    email: "",
    password: "",
    phone: "",
    bmdc_license: "",
    qualifications: [{ degree: "", institute: "", year: "" }],
    experience: 0,
    hospital_ids: [], // Changed to support multiple hospitals
    specializations: [],
    consultation_fee: 0,
    // Updated availability structure to be connected with hospitals
    availability: {
      hospitals: [], // Array of hospital availability
      private_chamber: {
        has_chamber: false,
        location: {
          en: "",
          bn: "",
          division: "",
          district: "",
          upazila: "",
        },
        availability: [],
      },
    },
    languages: [],
    is_active: true,
  });

  // State for filtered hospitals based on specializations
  const [filteredHospitals, setFilteredHospitals] = useState([]);

  // Two-step form state
  const [currentStep, setCurrentStep] = useState(1);
  const [step1Data, setStep1Data] = useState(null);

  // Function to fetch hospitals based on selected specializations
  const fetchHospitalsBySpecializations = async (specializationIds) => {
    if (!specializationIds || specializationIds.length === 0) {
      setFilteredHospitals([]);
      return;
    }

    try {
      const response = await fetch(
        `/api/hospitals?specializations=${specializationIds.join(
          ","
        )}&active=true`
      );
      const result = await response.json();

      if (result.success) {
        setFilteredHospitals(result.data);
      } else {
        console.error("Failed to fetch hospitals:", result.error);
        setFilteredHospitals([]);
      }
    } catch (error) {
      console.error("Error fetching hospitals:", error);
      setFilteredHospitals([]);
    }
  };

  // Generate preview URLs when images are selected
  useEffect(() => {
    // Clean up previous URLs to avoid memory leaks
    if (previewUrls.profile) {
      URL.revokeObjectURL(previewUrls.profile);
    }

    // Create new preview URLs
    const newPreviewUrls = {
      profile: imageUpload.profile
        ? URL.createObjectURL(imageUpload.profile)
        : null,
    };

    setPreviewUrls(newPreviewUrls);

    // Cleanup function
    return () => {
      if (newPreviewUrls.profile) {
        URL.revokeObjectURL(newPreviewUrls.profile);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUpload.profile]);

  // Fetch hospitals when specializations change
  useEffect(() => {
    if (formData.specializations && formData.specializations.length > 0) {
      fetchHospitalsBySpecializations(formData.specializations);
    } else {
      setFilteredHospitals([]);
    }
  }, [formData.specializations]);

  // Reset form when editing doctor changes
  useEffect(() => {
    if (editingDoctor) {
      setFormData({
        name: editingDoctor.name,
        email: editingDoctor.email,
        password: "", // Don't populate password for editing
        phone: editingDoctor.phone,
        bmdc_license: editingDoctor.bmdc_license,
        qualifications: editingDoctor.qualifications || [
          { degree: "", institute: "", year: "" },
        ],
        experience: editingDoctor.experience || 0,
        hospital_ids: editingDoctor.hospital_ids || [], // Updated to handle multiple hospitals
        specializations: editingDoctor.specializations?.map((s) => s._id) || [],
        consultation_fee: editingDoctor.consultation_fee || 0,
        // Updated availability structure
        availability: editingDoctor.availability || {
          hospitals: [],
          private_chamber: {
            has_chamber: false,
            location: {
              en: "",
              bn: "",
              division: "",
              district: "",
              upazila: "",
            },
            availability: [
              { day: "Saturday", slots: [] },
              { day: "Sunday", slots: [] },
            ],
          },
        },
        languages: editingDoctor.languages || [],
        is_active: editingDoctor.is_active,
      });

      // Set existing images from doctor data
      setExistingImages({
        profile: editingDoctor.profile_image || null,
      });

      // Reset image upload state for editing
      setImageUpload({
        profile: null,
        profileAlt: "",
        profileCaption: "",
      });
    } else {
      // Reset form data
      setFormData({
        name: { en: "", bn: "" },
        email: "",
        password: "",
        phone: "",
        bmdc_license: "",
        qualifications: [{ degree: "", institute: "", year: "" }],
        experience: 0,
        hospital_ids: [], // Updated to handle multiple hospitals
        specializations: [],
        consultation_fee: 0,
        availability: {
          hospitals: [],
          private_chamber: {
            has_chamber: false,
            location: {
              en: "",
              bn: "",
              division: "",
              district: "",
              upazila: "",
            },
            availability: [
              { day: "Saturday", slots: [] },
              { day: "Sunday", slots: [] },
            ],
          },
        },
        languages: [],
        is_active: true,
      });
      setImageUpload({
        profile: null,
        profileAlt: "",
        profileCaption: "",
      });

      // Reset existing images
      setExistingImages({
        profile: null,
      });
    }
  }, [editingDoctor]);

  // Handle form submission
  const handleSubmit = async (e, customData = null) => {
    e.preventDefault();

    console.log("Form submission started with data:", {
      formData,
      imageUpload,
      editingDoctor: editingDoctor?._id,
    });

    // Show loading state
    const submitButton = submitButtonRef.current;
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = editingDoctor ? "Updating..." : "Creating...";

    try {
      const url = editingDoctor
        ? `/api/doctors/${editingDoctor._id}`
        : "/api/doctors";

      const method = editingDoctor ? "PUT" : "POST";

      console.log("Sending doctor data to:", url, "Method:", method);

      // Use custom data if provided (for step 2), otherwise use formData
      const dataToUse = customData || formData;

      // Prepare data for submission
      const submissionData = {
        ...dataToUse,
        // Use hospital_ids instead of hospital_id
        hospital_ids: dataToUse.hospital_ids || [],
        // Filter out empty qualifications
        qualifications: dataToUse.qualifications.filter(
          (q) => q.degree.trim() && q.institute.trim() && q.year
        ),
        // Process availability data
        availability: {
          hospitals: dataToUse.availability.hospitals || [],
          private_chamber: {
            has_chamber:
              dataToUse.availability.private_chamber?.has_chamber || false,
            location: dataToUse.availability.private_chamber?.location || {
              en: "",
              bn: "",
              division: "",
              district: "",
              upazila: "",
            },
            availability:
              dataToUse.availability.private_chamber?.availability || [],
          },
        },
        // Filter out empty languages
        languages: dataToUse.languages.filter((lang) => lang.trim()),
      };

      // Remove password from submission data if editing and password is empty
      if (editingDoctor && !submissionData.password) {
        delete submissionData.password;
      }

      console.log("Submission data:", JSON.stringify(submissionData, null, 2));

      // First, save the doctor data
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submissionData),
      });

      console.log("Doctor API response status:", response.status);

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
      console.log("Doctor API result:", result);

      if (result.success) {
        const doctorId = result.data._id || editingDoctor._id;
        console.log("Doctor saved successfully, ID:", doctorId);

        let imageUploadSuccess = true;
        let imageUploadErrors = [];

        // Handle existing image deletions for editing
        if (editingDoctor) {
          // Check if existing profile image was removed
          if (editingDoctor.profile_image && !existingImages.profile) {
            console.log("Removing existing profile image...");
            try {
              const deleteResponse = await fetch(
                `/api/doctors/images?doctorId=${doctorId}&imageType=profile`,
                { method: "DELETE" }
              );
              const deleteResult = await deleteResponse.json();
              if (!deleteResult.success) {
                imageUploadErrors.push(
                  `Failed to remove profile image: ${deleteResult.error}`
                );
              }
            } catch (error) {
              imageUploadErrors.push(
                `Error removing profile image: ${error.message}`
              );
            }
          }
        }

        // Upload profile image if selected
        if (imageUpload.profile) {
          console.log("Uploading profile image...");
          try {
            const profileFormData = new FormData();
            profileFormData.append("files", imageUpload.profile);
            profileFormData.append("doctorId", doctorId);
            profileFormData.append("imageType", "profile");
            profileFormData.append("alt", imageUpload.profileAlt);
            profileFormData.append("caption", imageUpload.profileCaption);

            console.log("Profile FormData prepared, sending request...");

            const profileResponse = await fetch("/api/doctors/upload", {
              method: "POST",
              body: profileFormData,
            });

            console.log(
              "Profile upload response status:",
              profileResponse.status
            );

            if (!profileResponse.ok) {
              throw new Error(
                `Profile upload HTTP error! status: ${profileResponse.status}`
              );
            }

            const profileResult = await profileResponse.json();
            console.log("Profile upload result:", profileResult);

            if (!profileResult.success) {
              imageUploadSuccess = false;
              imageUploadErrors.push(
                `Profile upload failed: ${profileResult.error}`
              );
              console.error("Profile upload error:", profileResult);
            } else {
              console.log("Profile uploaded successfully:", profileResult);
            }
          } catch (profileError) {
            imageUploadSuccess = false;
            imageUploadErrors.push(
              `Profile upload error: ${profileError.message}`
            );
            console.error("Profile upload error:", profileError);
          }
        } else {
          console.log("No profile image to upload");
        }

        // Show appropriate success/error messages
        if (imageUploadSuccess) {
          console.log("All operations completed successfully");
          toast.success(
            editingDoctor ? t("doctorUpdated") : t("doctorCreated")
          );
          // Call onDoctorSaved to refresh the data
          await onDoctorSaved();
          resetForm();
        } else {
          // Doctor saved but image upload failed
          console.log("Doctor saved but image upload failed");
          toast.success(
            editingDoctor ? t("doctorUpdated") : t("doctorCreated")
          );
          // Call onDoctorSaved to refresh the data
          await onDoctorSaved();
          resetForm();
          // Show image upload errors separately
          imageUploadErrors.forEach((error) => {
            toast.error(error);
          });
        }
      } else {
        // Show detailed error message
        const errorMessage =
          result.error || "An error occurred while saving the doctor";
        toast.error(errorMessage);
        console.error("Doctor save error:", result);
      }
    } catch (error) {
      console.error("Error saving doctor:", error);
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
      email: "",
      password: "",
      phone: "",
      bmdc_license: "",
      qualifications: [{ degree: "", institute: "", year: "" }],
      experience: 0,
      hospital_ids: [], // Updated to handle multiple hospitals
      specializations: [],
      consultation_fee: 0,
      availability: {
        hospitals: [],
        private_chamber: {
          has_chamber: false,
          location: {
            en: "",
            bn: "",
            division: "",
            district: "",
            upazila: "",
          },
          availability: [],
        },
      },
      languages: [],
      is_active: true,
    });
    setImageUpload({
      profile: null,
      profileAlt: "",
      profileCaption: "",
    });
    setEditingDoctor(null);
    setShowForm(false);
    setCurrentStep(1);
    setStep1Data(null);
  };

  // Remove profile image
  const removeProfileImage = () => {
    setImageUpload((prev) => ({ ...prev, profile: null }));
  };

  // Remove existing profile image
  const removeExistingProfileImage = () => {
    setExistingImages((prev) => ({ ...prev, profile: null }));
  };

  // Add qualification
  const addQualification = () => {
    setFormData((prev) => ({
      ...prev,
      qualifications: [
        ...prev.qualifications,
        { degree: "", institute: "", year: "" },
      ],
    }));
  };

  // Remove qualification
  const removeQualification = (index) => {
    setFormData((prev) => ({
      ...prev,
      qualifications: prev.qualifications.filter((_, i) => i !== index),
    }));
  };

  // Update qualification
  const updateQualification = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      qualifications: prev.qualifications.map((qual, i) =>
        i === index ? { ...qual, [field]: value } : qual
      ),
    }));
  };

  // Add availability slot
  const addAvailabilitySlot = (dayIndex) => {
    setFormData((prev) => ({
      ...prev,
      availability: prev.availability.map((avail, i) =>
        i === dayIndex ? { ...avail, slots: [...avail.slots, ""] } : avail
      ),
    }));
  };

  // Remove availability slot
  const removeAvailabilitySlot = (dayIndex, slotIndex) => {
    setFormData((prev) => ({
      ...prev,
      availability: prev.availability.map((avail, i) =>
        i === dayIndex
          ? { ...avail, slots: avail.slots.filter((_, j) => j !== slotIndex) }
          : avail
      ),
    }));
  };

  // Update availability slot
  const updateAvailabilitySlot = (dayIndex, slotIndex, value) => {
    setFormData((prev) => ({
      ...prev,
      availability: prev.availability.map((avail, i) =>
        i === dayIndex
          ? {
              ...avail,
              slots: avail.slots.map((slot, j) =>
                j === slotIndex ? value : slot
              ),
            }
          : avail
      ),
    }));
  };

  // Add language
  const addLanguage = () => {
    setFormData((prev) => ({
      ...prev,
      languages: [...prev.languages, ""],
    }));
  };

  // Remove language
  const removeLanguage = (index) => {
    setFormData((prev) => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index),
    }));
  };

  // Update language
  const updateLanguage = (index, value) => {
    setFormData((prev) => ({
      ...prev,
      languages: prev.languages.map((lang, i) => (i === index ? value : lang)),
    }));
  };

  // Add hospital availability
  const addHospitalAvailability = (hospitalId) => {
    const hospital = filteredHospitals.find((h) => h._id === hospitalId);
    if (!hospital) return;

    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        hospitals: [
          ...prev.availability.hospitals,
          {
            hospital_id: hospitalId,
            hospital_name: hospital.name.en,
            availability: [
              { day: "Saturday", slots: [] },
              { day: "Sunday", slots: [] },
            ],
          },
        ],
      },
    }));
  };

  // Remove hospital availability
  const removeHospitalAvailability = (hospitalId) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        hospitals: prev.availability.hospitals.filter(
          (h) => h.hospital_id !== hospitalId
        ),
      },
    }));
  };

  // Update hospital availability slot
  const updateHospitalAvailabilitySlot = (
    hospitalId,
    dayIndex,
    slotIndex,
    value
  ) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        hospitals: prev.availability.hospitals.map((h) =>
          h.hospital_id === hospitalId
            ? {
                ...h,
                availability: h.availability.map((avail, i) =>
                  i === dayIndex
                    ? {
                        ...avail,
                        slots: avail.slots.map((slot, j) =>
                          j === slotIndex ? value : slot
                        ),
                      }
                    : avail
                ),
              }
            : h
        ),
      },
    }));
  };

  // Add hospital availability slot
  const addHospitalAvailabilitySlot = (hospitalId, dayIndex) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        hospitals: prev.availability.hospitals.map((h) =>
          h.hospital_id === hospitalId
            ? {
                ...h,
                availability: h.availability.map((avail, i) =>
                  i === dayIndex
                    ? { ...avail, slots: [...avail.slots, ""] }
                    : avail
                ),
              }
            : h
        ),
      },
    }));
  };

  // Remove hospital availability slot
  const removeHospitalAvailabilitySlot = (hospitalId, dayIndex, slotIndex) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        hospitals: prev.availability.hospitals.map((h) =>
          h.hospital_id === hospitalId
            ? {
                ...h,
                availability: h.availability.map((avail, i) =>
                  i === dayIndex
                    ? {
                        ...avail,
                        slots: avail.slots.filter((_, j) => j !== slotIndex),
                      }
                    : avail
                ),
              }
            : h
        ),
      },
    }));
  };

  // Update private chamber availability slot
  const updatePrivateChamberAvailabilitySlot = (dayIndex, slotIndex, value) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        private_chamber: {
          ...prev.availability.private_chamber,
          availability: prev.availability.private_chamber.availability.map(
            (avail, i) =>
              i === dayIndex
                ? {
                    ...avail,
                    slots: avail.slots.map((slot, j) =>
                      j === slotIndex ? value : slot
                    ),
                  }
                : avail
          ),
        },
      },
    }));
  };

  // Add private chamber availability slot
  const addPrivateChamberAvailabilitySlot = (dayIndex) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        private_chamber: {
          ...prev.availability.private_chamber,
          availability: prev.availability.private_chamber.availability.map(
            (avail, i) =>
              i === dayIndex ? { ...avail, slots: [...avail.slots, ""] } : avail
          ),
        },
      },
    }));
  };

  // Remove private chamber availability slot
  const removePrivateChamberAvailabilitySlot = (dayIndex, slotIndex) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        private_chamber: {
          ...prev.availability.private_chamber,
          availability: prev.availability.private_chamber.availability.map(
            (avail, i) =>
              i === dayIndex
                ? {
                    ...avail,
                    slots: avail.slots.filter((_, j) => j !== slotIndex),
                  }
                : avail
          ),
        },
      },
    }));
  };

  // Update private chamber location
  const updatePrivateChamberLocation = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        private_chamber: {
          ...prev.availability.private_chamber,
          location: {
            ...prev.availability.private_chamber.location,
            [field]: value,
          },
        },
      },
    }));
  };

  // Toggle private chamber
  const togglePrivateChamber = (hasChamber) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        private_chamber: {
          ...prev.availability.private_chamber,
          has_chamber: hasChamber,
        },
      },
    }));
  };

  // Step navigation functions
  const handleStep1Submit = (e) => {
    e.preventDefault();
    // Validate step 1 data
    if (
      !formData.name.en ||
      !formData.name.bn ||
      !formData.email ||
      !formData.phone ||
      !formData.bmdc_license
    ) {
      toast.error("Please fill in all required basic information fields");
      return;
    }

    setStep1Data({ ...formData });
    setCurrentStep(2);
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    // Use the combined data from step1 and current form data
    const finalData = { ...step1Data, ...formData };
    await handleSubmit(e, finalData);
  };

  const goBackToStep1 = () => {
    setCurrentStep(1);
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
                  {editingDoctor ? t("editDoctor") : t("addDoctor")}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {editingDoctor
                    ? "Update doctor information"
                    : "Add new doctor to the system"}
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
          {/* Enhanced Step Indicator */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center space-x-6">
              {/* Step 1 */}
              <div className="flex items-center space-x-3">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                    currentStep >= 1
                      ? "bg-[#1b3975] border-[#1b3975] text-white shadow-lg"
                      : "bg-white border-gray-300 text-gray-500"
                  }`}
                >
                  {currentStep > 1 ? (
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <span className="text-sm font-semibold">1</span>
                  )}
                </div>
                <div className="hidden sm:block">
                  <p
                    className={`text-sm font-medium ${
                      currentStep >= 1 ? "text-[#1b3975]" : "text-gray-500"
                    }`}
                  >
                    Basic Information
                  </p>
                  <p className="text-xs text-gray-400">Name, Email, Phone</p>
                </div>
              </div>

              {/* Connector */}
              <div
                className={`w-12 h-0.5 transition-all duration-300 ${
                  currentStep >= 2 ? "bg-[#1b3975]" : "bg-gray-300"
                }`}
              ></div>

              {/* Step 2 */}
              <div className="flex items-center space-x-3">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                    currentStep >= 2
                      ? "bg-[#1b3975] border-[#1b3975] text-white shadow-lg"
                      : "bg-white border-gray-300 text-gray-500"
                  }`}
                >
                  <span className="text-sm font-semibold">2</span>
                </div>
                <div className="hidden sm:block">
                  <p
                    className={`text-sm font-medium ${
                      currentStep >= 2 ? "text-[#1b3975]" : "text-gray-500"
                    }`}
                  >
                    Professional Details
                  </p>
                  <p className="text-xs text-gray-400">
                    Hospitals, Availability
                  </p>
                </div>
              </div>
            </div>
          </div>

          {currentStep === 1 ? (
            <form onSubmit={handleStep1Submit} className="space-y-6">
              {/* Basic Information - Step 1 */}
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nameEn">{t("doctorNameEn")} *</Label>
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
                      placeholder="Enter doctor name in English"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nameBn">{t("doctorNameBn")} *</Label>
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
                      placeholder="Enter doctor name in Bengali"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">{t("email")} *</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      placeholder="doctor@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">
                      {t("password")}{" "}
                      {editingDoctor ? "(leave blank to keep current)" : "*"}
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      required={!editingDoctor}
                      value={formData.password}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                      placeholder="Enter password"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">{t("phone")} *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      required
                      placeholder="+880XXXXXXXXXX"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bmdcLicense">{t("bmdcLicense")} *</Label>
                    <Input
                      id="bmdcLicense"
                      type="text"
                      required
                      value={formData.bmdc_license}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          bmdc_license: e.target.value,
                        }))
                      }
                      placeholder="BMDC-12345"
                    />
                  </div>
                </div>
              </div>

              {/* Step 1 Actions */}
              <div className="flex justify-end space-x-4 pt-6 border-t">
                <Button type="button" variant="outline" onClick={resetForm}>
                  {t("cancel")}
                </Button>
                <Button
                  type="submit"
                  className="bg-[#1b3975] hover:bg-[#148B7D] text-white"
                >
                  Next Step
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleStep2Submit} className="space-y-6">
              {/* Professional Information - Step 2 */}
              <div className="space-y-6">
                {/* Qualifications */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-medium">
                      {t("qualifications")} (Optional)
                    </Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addQualification}
                    >
                      <PlusIcon className="w-4 h-4 mr-1" />
                      Add Qualification
                    </Button>
                  </div>

                  {formData.qualifications.map((qual, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border border-gray-200 rounded-lg"
                    >
                      <div className="space-y-2">
                        <Label>Degree</Label>
                        <Input
                          value={qual.degree}
                          onChange={(e) =>
                            updateQualification(index, "degree", e.target.value)
                          }
                          placeholder="MBBS, FCPS, etc."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Institute</Label>
                        <Input
                          value={qual.institute}
                          onChange={(e) =>
                            updateQualification(
                              index,
                              "institute",
                              e.target.value
                            )
                          }
                          placeholder="DMC, BCPS, etc."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Year</Label>
                        <Input
                          type="number"
                          min="1900"
                          max={new Date().getFullYear()}
                          value={qual.year}
                          onChange={(e) =>
                            updateQualification(
                              index,
                              "year",
                              parseInt(e.target.value) || ""
                            )
                          }
                          placeholder="2010"
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeQualification(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="experience">
                      {t("experience")} (Years)
                    </Label>
                    <Input
                      id="experience"
                      type="number"
                      min="0"
                      max="50"
                      value={formData.experience}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          experience: parseInt(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="consultationFee">
                      {t("consultationFee")} (BDT)
                    </Label>
                    <Input
                      id="consultationFee"
                      type="number"
                      min="0"
                      value={formData.consultation_fee}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          consultation_fee: parseInt(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Hospital and Specializations */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Hospital and Specializations
                </h3>

                <div className="space-y-2">
                  <Label>{t("specializations")} (Optional)</Label>
                  <MultiSelect
                    options={specializations.map((spec) => ({
                      value: spec._id,
                      label: spec.name.en,
                    }))}
                    selected={formData.specializations}
                    onChange={(selected) => {
                      setFormData((prev) => ({
                        ...prev,
                        specializations: selected,
                      }));
                    }}
                    placeholder="Select specializations..."
                    maxCount={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label>
                    {t("hospitals")} (Select hospitals where you work)
                  </Label>
                  {formData.specializations.length === 0 ? (
                    <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                      <p className="text-sm text-gray-600">
                        Please select specializations first to see available
                        hospitals
                      </p>
                    </div>
                  ) : (
                    <MultiSelect
                      options={filteredHospitals.map((hospital) => ({
                        value: hospital._id,
                        label: hospital.name.en,
                      }))}
                      selected={formData.hospital_ids}
                      onChange={(selected) => {
                        setFormData((prev) => ({
                          ...prev,
                          hospital_ids: selected,
                        }));

                        // Add availability for newly selected hospitals
                        selected.forEach((hospitalId) => {
                          if (
                            !prev.availability.hospitals.find(
                              (h) => h.hospital_id === hospitalId
                            )
                          ) {
                            addHospitalAvailability(hospitalId);
                          }
                        });

                        // Remove availability for deselected hospitals
                        prev.availability.hospitals.forEach((hospital) => {
                          if (!selected.includes(hospital.hospital_id)) {
                            removeHospitalAvailability(hospital.hospital_id);
                          }
                        });
                      }}
                      placeholder="Select hospitals where you work..."
                      maxCount={5}
                    />
                  )}
                  {filteredHospitals.length === 0 &&
                    formData.specializations.length > 0 && (
                      <p className="text-sm text-gray-500">
                        No hospitals found with the selected specializations
                      </p>
                    )}
                </div>
              </div>

              {/* Hospital Availability */}
              {formData.availability.hospitals.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Hospital Availability
                  </h3>

                  {formData.availability.hospitals.map((hospital) => (
                    <div
                      key={hospital.hospital_id}
                      className="space-y-4 p-4 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-md font-medium text-gray-800">
                          {hospital.hospital_name}
                        </h4>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            removeHospitalAvailability(hospital.hospital_id)
                          }
                          className="text-red-600 hover:text-red-700"
                        >
                          <TrashIcon className="w-4 h-4 mr-1" />
                          Remove
                        </Button>
                      </div>

                      {hospital.availability.map((avail, dayIndex) => (
                        <div
                          key={dayIndex}
                          className="space-y-3 p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center justify-between">
                            <Label className="text-sm font-medium">
                              {avail.day}
                            </Label>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                addHospitalAvailabilitySlot(
                                  hospital.hospital_id,
                                  dayIndex
                                )
                              }
                            >
                              <PlusIcon className="w-4 h-4 mr-1" />
                              Add Time Slot
                            </Button>
                          </div>

                          {avail.slots.map((slot, slotIndex) => (
                            <div
                              key={slotIndex}
                              className="flex items-center gap-2"
                            >
                              <Input
                                value={slot}
                                onChange={(e) =>
                                  updateHospitalAvailabilitySlot(
                                    hospital.hospital_id,
                                    dayIndex,
                                    slotIndex,
                                    e.target.value
                                  )
                                }
                                placeholder="10:00-12:00"
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  removeHospitalAvailabilitySlot(
                                    hospital.hospital_id,
                                    dayIndex,
                                    slotIndex
                                  )
                                }
                                className="text-red-600 hover:text-red-700"
                              >
                                <TrashIcon className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {/* Private Chamber */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Private Chamber
                </h3>

                <div className="space-y-4 p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="hasPrivateChamber"
                      checked={
                        formData.availability.private_chamber.has_chamber
                      }
                      onChange={(e) => togglePrivateChamber(e.target.checked)}
                      className="w-4 h-4 text-[#1b3975] bg-gray-100 border-gray-300 rounded focus:ring-[#1b3975] focus:ring-2"
                    />
                    <Label
                      htmlFor="hasPrivateChamber"
                      className="text-base font-medium"
                    >
                      I have a private chamber
                    </Label>
                  </div>

                  {formData.availability.private_chamber.has_chamber && (
                    <div className="space-y-4">
                      {/* Private Chamber Location */}
                      <div className="space-y-4">
                        <h4 className="text-md font-medium text-gray-800">
                          Chamber Location
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Address (English) *</Label>
                            <Input
                              value={
                                formData.availability.private_chamber.location
                                  .en
                              }
                              onChange={(e) =>
                                updatePrivateChamberLocation(
                                  "en",
                                  e.target.value
                                )
                              }
                              placeholder="Enter chamber address in English"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Address (Bengali) *</Label>
                            <Input
                              value={
                                formData.availability.private_chamber.location
                                  .bn
                              }
                              onChange={(e) =>
                                updatePrivateChamberLocation(
                                  "bn",
                                  e.target.value
                                )
                              }
                              placeholder="Enter chamber address in Bengali"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label>Division *</Label>
                            <Input
                              value={
                                formData.availability.private_chamber.location
                                  .division
                              }
                              onChange={(e) =>
                                updatePrivateChamberLocation(
                                  "division",
                                  e.target.value
                                )
                              }
                              placeholder="Dhaka"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>District *</Label>
                            <Input
                              value={
                                formData.availability.private_chamber.location
                                  .district
                              }
                              onChange={(e) =>
                                updatePrivateChamberLocation(
                                  "district",
                                  e.target.value
                                )
                              }
                              placeholder="Dhaka"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Upazila *</Label>
                            <Input
                              value={
                                formData.availability.private_chamber.location
                                  .upazila
                              }
                              onChange={(e) =>
                                updatePrivateChamberLocation(
                                  "upazila",
                                  e.target.value
                                )
                              }
                              placeholder="Dhanmondi"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Private Chamber Availability */}
                      <div className="space-y-4">
                        <h4 className="text-md font-medium text-gray-800">
                          Chamber Availability
                        </h4>

                        {formData.availability.private_chamber.availability.map(
                          (avail, dayIndex) => (
                            <div
                              key={dayIndex}
                              className="space-y-3 p-3 bg-gray-50 rounded-lg"
                            >
                              <div className="flex items-center justify-between">
                                <Label className="text-sm font-medium">
                                  {avail.day}
                                </Label>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    addPrivateChamberAvailabilitySlot(dayIndex)
                                  }
                                >
                                  <PlusIcon className="w-4 h-4 mr-1" />
                                  Add Time Slot
                                </Button>
                              </div>

                              {avail.slots.map((slot, slotIndex) => (
                                <div
                                  key={slotIndex}
                                  className="flex items-center gap-2"
                                >
                                  <Input
                                    value={slot}
                                    onChange={(e) =>
                                      updatePrivateChamberAvailabilitySlot(
                                        dayIndex,
                                        slotIndex,
                                        e.target.value
                                      )
                                    }
                                    placeholder="10:00-12:00"
                                    className="flex-1"
                                  />
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      removePrivateChamberAvailabilitySlot(
                                        dayIndex,
                                        slotIndex
                                      )
                                    }
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    <TrashIcon className="w-4 h-4" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Languages */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-medium">
                    {t("languages")} (Optional)
                  </Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addLanguage}
                  >
                    <PlusIcon className="w-4 h-4 mr-1" />
                    Add Language
                  </Button>
                </div>

                {formData.languages.map((lang, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      value={lang}
                      onChange={(e) => updateLanguage(index, e.target.value)}
                      placeholder="Bengali, English, Hindi, etc."
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeLanguage(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Profile Image */}
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-4">
                  <h3 className="text-xl font-semibold text-gray-900">
                    Profile Image
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Upload doctor profile image (optional)
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Profile Preview Area */}
                    <div className="flex flex-col items-center space-y-4">
                      <div className="relative w-32 h-32 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden">
                        {existingImages.profile ? (
                          <div className="relative w-full h-full">
                            <Image
                              src={existingImages.profile}
                              alt="Current profile image"
                              width={128}
                              height={128}
                              className="w-full h-full object-cover p-2"
                            />
                            <button
                              type="button"
                              onClick={removeExistingProfileImage}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1.5 shadow-lg hover:bg-red-600 transition-colors"
                              title="Remove current profile image"
                            >
                              <XMarkIcon className="w-3 h-3" />
                            </button>
                          </div>
                        ) : previewUrls.profile ? (
                          <div className="relative w-full h-full">
                            <Image
                              src={previewUrls.profile}
                              alt="New profile preview"
                              width={128}
                              height={128}
                              className="w-full h-full object-cover p-2"
                            />
                            <button
                              type="button"
                              onClick={removeProfileImage}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1.5 shadow-lg hover:bg-red-600 transition-colors"
                            >
                              <XMarkIcon className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="text-center p-4">
                            <PhotoIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-xs text-gray-500">
                              Profile Preview
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Upload Area */}
                    <div className="flex-1">
                      <Dropzone
                        accept={{
                          "image/*": [".jpeg", ".jpg", ".png", ".webp"],
                        }}
                        maxFiles={1}
                        maxSize={2 * 1024 * 1024}
                        onDrop={(acceptedFiles) => {
                          setImageUpload((prev) => ({
                            ...prev,
                            profile: acceptedFiles[0] || null,
                          }));
                        }}
                        onError={(error) => {
                          toast.error(`Profile upload error: ${error.message}`);
                        }}
                        src={imageUpload.profile ? [imageUpload.profile] : []}
                      >
                        <DropzoneEmptyState
                          icon={
                            <CloudArrowUpIcon className="w-8 h-8 text-gray-400" />
                          }
                          title="Upload profile image"
                          description="PNG, JPG, WEBP. Max 2MB."
                        />
                        <DropzoneContent />
                      </Dropzone>

                      {/* Profile Metadata */}
                      {(imageUpload.profile || existingImages.profile) && (
                        <div className="mt-4 space-y-3 p-3 bg-gray-50 rounded-lg">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Alt Text
                            </label>
                            <Input
                              type="text"
                              placeholder="Describe the profile image for accessibility"
                              value={imageUpload.profileAlt}
                              onChange={(e) =>
                                setImageUpload((prev) => ({
                                  ...prev,
                                  profileAlt: e.target.value,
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
                              value={imageUpload.profileCaption}
                              onChange={(e) =>
                                setImageUpload((prev) => ({
                                  ...prev,
                                  profileCaption: e.target.value,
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

              {/* Step 2 Actions */}
              <div className="flex justify-between space-x-4 pt-6 border-t">
                <Button type="button" variant="outline" onClick={goBackToStep1}>
                  Back to Step 1
                </Button>
                <div className="flex space-x-4">
                  <Button type="button" variant="outline" onClick={resetForm}>
                    {t("cancel")}
                  </Button>
                  <Button
                    ref={submitButtonRef}
                    type="submit"
                    className="bg-[#1b3975] hover:bg-[#148B7D] text-white"
                  >
                    {editingDoctor ? t("update") : t("save")}
                  </Button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
