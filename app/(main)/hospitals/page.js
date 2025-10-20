"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  MapPinIcon,
  PhoneIcon,
  BuildingOfficeIcon,
} from "@heroicons/react/24/outline";
import { bangladeshAdminData } from "@/lib/bangladeshAdminData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function PublicHospitalsPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [hospitals, setHospitals] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    division: "all",
    district: "all",
    type: "all",
    specialization: "all",
  });
  const [showFilters, setShowFilters] = useState(false);

  // Fetch hospitals
  const fetchHospitals = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (filters.division !== "all")
        params.append("division", filters.division);
      if (filters.district !== "all")
        params.append("district", filters.district);
      if (filters.type !== "all") params.append("type", filters.type);
      if (filters.specialization !== "all")
        params.append("specialization", filters.specialization);
      params.append("active", "true"); // Only show active hospitals

      const response = await fetch(`/api/hospitals?${params}`);
      const result = await response.json();

      if (result.success) {
        setHospitals(result.data);
      }
    } catch (error) {
      console.error("Error fetching hospitals:", error);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filters]);

  // Fetch specializations
  const fetchSpecializations = async () => {
    try {
      const response = await fetch("/api/specializations?active=true");
      const result = await response.json();

      if (result.success) {
        setSpecializations(result.data);
      }
    } catch (error) {
      console.error("Error fetching specializations:", error);
    }
  };

  useEffect(() => {
    fetchHospitals();
    fetchSpecializations();
  }, [fetchHospitals]);

  const handleHospitalClick = (hospitalId) => {
    router.push(`/hospitals/${hospitalId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">
              {t("findHospitals")}
            </h1>
            <p className="mt-2 text-lg text-gray-600">
              {t("discoverHospitalsNearYou")}
            </p>
          </div>

          {/* Search and Filters */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder={t("searchHospitals")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1b3975] focus:border-transparent"
                  />
                </div>
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <FunnelIcon className="w-5 h-5 mr-2" />
                {t("filter")}
              </button>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 pt-4 border-t border-gray-200"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t("division")}
                      </label>
                      <select
                        value={filters.division}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            division: e.target.value,
                            district: "all",
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1b3975]"
                      >
                        <option value="all">{t("all")}</option>
                        {bangladeshAdminData.divisions.map((div) => (
                          <option key={div.name} value={div.name}>
                            {div.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t("district")}
                      </label>
                      <select
                        value={filters.district}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            district: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1b3975]"
                        disabled={filters.division === "all"}
                      >
                        <option value="all">{t("all")}</option>
                        {filters.division !== "all" &&
                          bangladeshAdminData.districts[filters.division]?.map(
                            (dist) => (
                              <option key={dist.name} value={dist.name}>
                                {dist.name}
                              </option>
                            )
                          )}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t("hospitalType")}
                      </label>
                      <select
                        value={filters.type}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            type: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1b3975]"
                      >
                        <option value="all">{t("all")}</option>
                        <option value="Government">{t("government")}</option>
                        <option value="Private">{t("private")}</option>
                        <option value="Specialized">{t("specialized")}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t("specializations")}
                      </label>
                      <select
                        value={filters.specialization}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            specialization: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1b3975]"
                      >
                        <option value="all">{t("all")}</option>
                        {specializations.map((spec) => (
                          <option key={spec._id} value={spec._id}>
                            {spec.name.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Hospitals Grid */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">{t("loading")}</p>
            </div>
          ) : hospitals.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">{t("noHospitalsFound")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hospitals.map((hospital) => (
                <motion.div
                  key={hospital._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => handleHospitalClick(hospital._id)}
                >
                  {/* Hospital Image */}
                  <div className="aspect-video bg-gray-200 rounded-t-lg overflow-hidden">
                    {hospital.images?.logo ? (
                      <img
                        src={hospital.images.logo}
                        alt={hospital.name.en}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BuildingOfficeIcon className="w-16 h-16 text-gray-400" />
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    {/* Hospital Name */}
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {hospital.name.en}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3">
                      {hospital.name.bn}
                    </p>

                    {/* Hospital Type */}
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full mb-3 ${
                        hospital.type === "Government"
                          ? "bg-[#1b3975]/10 text-[#1b3975]"
                          : hospital.type === "Private"
                          ? "bg-green-100 text-green-800"
                          : "bg-purple-100 text-purple-800"
                      }`}
                    >
                      {hospital.type}
                    </span>

                    {/* Location */}
                    <div className="flex items-center text-gray-600 mb-2">
                      <MapPinIcon className="w-4 h-4 mr-2" />
                      <span className="text-sm">
                        {hospital.address.district}, {hospital.address.division}
                      </span>
                    </div>

                    {/* Phone */}
                    <div className="flex items-center text-gray-600 mb-3">
                      <PhoneIcon className="w-4 h-4 mr-2" />
                      <span className="text-sm">{hospital.contact.phone}</span>
                    </div>

                    {/* Specializations */}
                    <div className="mb-3">
                      <div className="flex flex-wrap gap-1">
                        {hospital.specializations.slice(0, 2).map((spec) => (
                          <span
                            key={spec._id}
                            className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded"
                          >
                            {spec.name.en}
                          </span>
                        ))}
                        {hospital.specializations.length > 2 && (
                          <span className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">
                            +{hospital.specializations.length - 2}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bed Info */}
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">
                        {t("availableBeds")}: {hospital.bed_info.available}
                      </span>
                      <span className="text-gray-600">
                        {t("totalBeds")}: {hospital.bed_info.total}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
