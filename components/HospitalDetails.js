"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";
import {
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  BuildingOfficeIcon,
  UserGroupIcon,
  ClockIcon,
  StarIcon,
  PencilIcon,
  TrashIcon,
  PhotoIcon,
} from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import HospitalImageSlider from "./HospitalImageSlider";
import HospitalLogo from "./HospitalLogo";

export default function HospitalDetails({
  hospital,
  loading = false,
  showActions = false,
  onEdit = null,
  onDelete = null,
  onImageUpload = null,
  onImageDelete = null,
  className = "",
}) {
  const { t } = useLanguage();

  // Show loading state while fetching data
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1b3975] mx-auto mb-4"></div>
          <p className="text-gray-600">{t("loading")}...</p>
        </div>
      </div>
    );
  }

  // Show not found only after loading is complete and no hospital data
  if (!hospital) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">{t("hospitalNotFound")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with Logo */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          {/* Hospital Info with Logo */}
          <div className="flex flex-col sm:flex-row sm:items-start space-y-4 sm:space-y-0 sm:space-x-4">
            {/* Hospital Logo */}
            <div className="flex-shrink-0 flex justify-center sm:justify-start">
              <HospitalLogo
                logo={hospital.images?.logo}
                hospitalName={hospital.name.en}
                size="medium"
                showDelete={false}
              />
            </div>

            {/* Hospital Details */}
            <div className="flex-1 min-w-0 text-center sm:text-left">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
                {hospital.name.en}
              </h1>
              <p className="text-sm text-gray-600 mb-3">{hospital.name.bn}</p>

              {/* Quick Info */}
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                <span
                  className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    hospital.is_active
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {hospital.is_active ? t("active") : t("inactive")}
                </span>
                <span
                  className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    hospital.type === "Government"
                      ? "bg-[#1b3975]/10 text-[#1b3975]"
                      : hospital.type === "Private"
                      ? "bg-green-100 text-green-800"
                      : "bg-purple-100 text-purple-800"
                  }`}
                >
                  {hospital.type}
                </span>
                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                  {hospital.bed_info.total} Beds
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {showActions && (
            <div className="flex flex-col sm:flex-row gap-2">
              {onEdit && (
                <Button
                  onClick={onEdit}
                  className="flex items-center bg-[#1b3975] hover:bg-[#148B7D]"
                >
                  <PencilIcon className="w-4 h-4 mr-2" />
                  {t("edit")}
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="destructive"
                  onClick={onDelete}
                  className="flex items-center"
                >
                  <TrashIcon className="w-4 h-4 mr-2" />
                  {t("delete")}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Hospital Images */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <PhotoIcon className="w-5 h-5 mr-2 text-[#1b3975]" />
              {t("hospitalImages")}
            </h2>
            <HospitalImageSlider
              hospital={hospital}
              onDeleteImage={onImageDelete}
              onUploadClick={onImageUpload}
            />
          </motion.div>

          {/* Basic Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {t("basicInformation")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("hospitalName")} (English)
                </label>
                <p className="text-gray-900">{hospital.name.en}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("hospitalName")} (Bengali)
                </label>
                <p className="text-gray-900">{hospital.name.bn}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("hospitalType")}
                </label>
                <p className="text-gray-900">{hospital.type}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("status")}
                </label>
                <p className="text-gray-900">
                  {hospital.is_active ? t("active") : t("inactive")}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Address Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <MapPinIcon className="w-5 h-5 mr-2 text-[#1b3975]" />
              {t("addressInformation")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("address")} (English)
                </label>
                <p className="text-gray-900">{hospital.address.en}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("address")} (Bengali)
                </label>
                <p className="text-gray-900">{hospital.address.bn}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("division")}
                </label>
                <p className="text-gray-900">{hospital.address.division}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("district")}
                </label>
                <p className="text-gray-900">{hospital.address.district}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("upazila")}
                </label>
                <p className="text-gray-900">{hospital.address.upazila}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("union")}
                </label>
                <p className="text-gray-900">{hospital.address.union}</p>
              </div>
            </div>
          </motion.div>

          {/* Contact Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <PhoneIcon className="w-5 h-5 mr-2 text-[#1b3975]" />
              {t("contactInformation")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("phone")}
                </label>
                <p className="text-gray-900 flex items-center">
                  <PhoneIcon className="w-4 h-4 mr-2" />
                  <a
                    href={`tel:${hospital.contact.phone}`}
                    className="text-[#1b3975] hover:text-[#148B7D] hover:underline"
                  >
                    {hospital.contact.phone}
                  </a>
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("email")}
                </label>
                <p className="text-gray-900 flex items-center">
                  <EnvelopeIcon className="w-4 h-4 mr-2" />
                  <a
                    href={`mailto:${hospital.contact.email}`}
                    className="text-[#1b3975] hover:text-[#148B7D] hover:underline"
                  >
                    {hospital.contact.email}
                  </a>
                </p>
              </div>
              {hospital.contact.emergency && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("emergencyContact")}
                  </label>
                  <p className="text-gray-900 flex items-center">
                    <PhoneIcon className="w-4 h-4 mr-2 text-red-500" />
                    <a
                      href={`tel:${hospital.contact.emergency}`}
                      className="text-red-600 hover:text-red-700 hover:underline"
                    >
                      {hospital.contact.emergency}
                    </a>
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Specializations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <UserGroupIcon className="w-5 h-5 mr-2 text-[#1b3975]" />
              {t("specializations")}
            </h2>
            <div className="flex flex-wrap gap-2">
              {hospital.specializations.map((spec) => (
                <span
                  key={spec._id}
                  className="inline-flex px-3 py-1 text-sm bg-[#1b3975]/10 text-[#1b3975] rounded-full"
                >
                  {spec.name.en}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Facilities */}
          {hospital.facilities && hospital.facilities.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-lg shadow p-6"
            >
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <BuildingOfficeIcon className="w-5 h-5 mr-2 text-[#1b3975]" />
                {t("facilities")}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {hospital.facilities.map((facility, index) => (
                  <div key={index} className="flex items-center text-gray-700">
                    <StarIcon className="w-4 h-4 mr-2 text-yellow-500" />
                    {facility}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Bed Information */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <BuildingOfficeIcon className="w-5 h-5 mr-2 text-[#1b3975]" />
              {t("bedInformation")}
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("totalBeds")}</span>
                <span className="font-semibold text-gray-900">
                  {hospital.bed_info.total}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("availableBeds")}</span>
                <span className="font-semibold text-green-600">
                  {hospital.bed_info.available}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("occupiedBeds")}</span>
                <span className="font-semibold text-red-600">
                  {hospital.bed_info.total - hospital.bed_info.available}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                <div
                  className="bg-[#1b3975] h-2 rounded-full"
                  style={{
                    width: `${
                      (hospital.bed_info.available / hospital.bed_info.total) *
                      100
                    }%`,
                  }}
                ></div>
              </div>
            </div>
          </motion.div>

          {/* Location Information */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <MapPinIcon className="w-5 h-5 mr-2 text-[#1b3975]" />
              {t("location")}
            </h2>
            <div className="space-y-2">
              <div>
                <span className="text-sm text-gray-600">{t("latitude")}: </span>
                <span className="text-sm font-mono">
                  {hospital.location.coordinates[1]}
                </span>
              </div>
              <div>
                <span className="text-sm text-gray-600">
                  {t("longitude")}:{" "}
                </span>
                <span className="text-sm font-mono">
                  {hospital.location.coordinates[0]}
                </span>
              </div>
              <div className="mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    const url = `https://www.google.com/maps?q=${hospital.location.coordinates[1]},${hospital.location.coordinates[0]}`;
                    window.open(url, "_blank");
                  }}
                >
                  <MapPinIcon className="w-4 h-4 mr-2" />
                  {t("viewOnMap")}
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Created/Updated Information */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <ClockIcon className="w-5 h-5 mr-2 text-[#1b3975]" />
              {t("timestamps")}
            </h2>
            <div className="space-y-2">
              <div>
                <span className="text-sm text-gray-600">
                  {t("createdAt")}:{" "}
                </span>
                <span className="text-sm">
                  {new Date(hospital.created_at).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="text-sm text-gray-600">
                  {t("updatedAt")}:{" "}
                </span>
                <span className="text-sm">
                  {new Date(hospital.updated_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
