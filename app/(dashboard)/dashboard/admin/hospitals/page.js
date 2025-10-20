"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
} from "@heroicons/react/24/outline";
import { bangladeshAdminData } from "@/lib/bangladeshAdminData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import HospitalForm from "@/components/HospitalForm";
import UploadDebugger from "@/components/UploadDebugger";
import NProgress from "nprogress";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";

export default function HospitalsPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [hospitals, setHospitals] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingHospital, setEditingHospital] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    division: "all",
    district: "all",
    type: "all",
    specialization: "all",
    status: "all",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showDebugger, setShowDebugger] = useState(false);

  // Pagination state
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    limit: 6,
    hasNextPage: false,
    hasPrevPage: false,
  });

  // Fetch hospitals
  const fetchHospitals = useCallback(
    async (page = 1) => {
      try {
        NProgress.start();
        const params = new URLSearchParams();
        if (searchTerm) params.append("search", searchTerm);
        if (filters.division !== "all")
          params.append("division", filters.division);
        if (filters.district !== "all")
          params.append("district", filters.district);
        if (filters.type !== "all") params.append("type", filters.type);
        if (filters.specialization !== "all")
          params.append("specialization", filters.specialization);
        if (filters.status !== "all") params.append("active", filters.status);

        // Add pagination parameters
        params.append("page", page.toString());
        params.append("limit", pagination.limit.toString());

        const response = await fetch(`/api/hospitals?${params}`);
        const result = await response.json();

        if (result.success) {
          setHospitals(result.data);
          setPagination(result.pagination);
        }
      } catch (error) {
        console.error("Error fetching hospitals:", error);
      } finally {
        NProgress.done();
        setDataLoaded(true);
      }
    },
    [searchTerm, filters, pagination.limit]
  );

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
    fetchHospitals(1); // Reset to page 1 when filters change
    fetchSpecializations();
  }, [fetchHospitals]);

  // Handle hospital saved callback
  const handleHospitalSaved = async () => {
    await fetchHospitals(pagination.currentPage);
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    fetchHospitals(newPage);
  };

  // Handle edit
  // const handleEdit = (hospital) => {
  //   setEditingHospital(hospital);
  //   setShowForm(true);
  // };

  // Handle hospital name click to view details
  const handleHospitalClick = (hospitalId) => {
    router.push(`/dashboard/admin/hospitals/${hospitalId}`);
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!confirm(t("confirmDeleteHospital"))) return;

    try {
      const response = await fetch(`/api/hospitals/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        await fetchHospitals();
        toast.success(t("hospitalDeleted"));
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error deleting hospital:", error);
      toast.error("Error deleting hospital");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t("hospitalManagement")}
          </h1>
          <p className="mt-1 text-sm text-gray-600">{t("manageAllUsers")}</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-2">
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center px-4 py-2 bg-[#1b3975] text-white rounded-lg hover:bg-[#148B7D] transition-colors"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            {t("addHospital")}
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder={t("search")}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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
                      setFilters((prev) => ({ ...prev, type: e.target.value }))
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("status")}
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        status: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1b3975]"
                  >
                    <option value="all">{t("all")}</option>
                    <option value="true">{t("active")}</option>
                    <option value="false">{t("inactive")}</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Upload Debugger */}
      {showDebugger && (
        <div className="bg-white rounded-lg shadow">
          <UploadDebugger />
        </div>
      )}

      {/* Hospitals Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {!dataLoaded ? null : hospitals.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            {t("noDataFound")}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("hospitalName")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("hospitalType")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("address")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("specializations")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("status")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {hospitals.map((hospital) => (
                    <tr key={hospital._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <button
                            onClick={() => handleHospitalClick(hospital._id)}
                            className="text-sm font-medium text-[#1b3975] hover:text-[#148B7D] hover:underline cursor-pointer text-left"
                          >
                            {hospital.name.en}
                          </button>
                          <div className="text-sm text-gray-500">
                            {hospital.name.bn}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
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
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>
                          <div>
                            {hospital.address.division},{" "}
                            {hospital.address.district}
                          </div>
                          <div className="text-gray-500">
                            {hospital.address.upazila}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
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
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            hospital.is_active
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {hospital.is_active ? t("active") : t("inactive")}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          {/* <button
                            onClick={() => handleEdit(hospital)}
                            className="text-[#1b3975] hover:text-[#148B7D]"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button> */}
                          <button
                            onClick={() => handleDelete(hospital._id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Showing{" "}
                    {(pagination.currentPage - 1) * pagination.limit + 1} to{" "}
                    {Math.min(
                      pagination.currentPage * pagination.limit,
                      pagination.totalCount
                    )}{" "}
                    of {pagination.totalCount} results
                  </div>
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() =>
                            handlePageChange(pagination.currentPage - 1)
                          }
                          className={
                            !pagination.hasPrevPage
                              ? "pointer-events-none opacity-50"
                              : "cursor-pointer"
                          }
                        />
                      </PaginationItem>

                      {/* Page numbers */}
                      {Array.from(
                        { length: Math.min(5, pagination.totalPages) },
                        (_, i) => {
                          let pageNumber;
                          if (pagination.totalPages <= 5) {
                            pageNumber = i + 1;
                          } else if (pagination.currentPage <= 3) {
                            pageNumber = i + 1;
                          } else if (
                            pagination.currentPage >=
                            pagination.totalPages - 2
                          ) {
                            pageNumber = pagination.totalPages - 4 + i;
                          } else {
                            pageNumber = pagination.currentPage - 2 + i;
                          }

                          return (
                            <PaginationItem key={pageNumber}>
                              <PaginationLink
                                onClick={() => handlePageChange(pageNumber)}
                                isActive={pageNumber === pagination.currentPage}
                                className="cursor-pointer"
                              >
                                {pageNumber}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        }
                      )}

                      <PaginationItem>
                        <PaginationNext
                          onClick={() =>
                            handlePageChange(pagination.currentPage + 1)
                          }
                          className={
                            !pagination.hasNextPage
                              ? "pointer-events-none opacity-50"
                              : "cursor-pointer"
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Hospital Form */}
      <HospitalForm
        showForm={showForm}
        setShowForm={setShowForm}
        editingHospital={editingHospital}
        setEditingHospital={setEditingHospital}
        onHospitalSaved={handleHospitalSaved}
        specializations={specializations}
      />
    </div>
  );
}
