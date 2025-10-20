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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import DoctorForm from "@/components/DoctorForm";
import NProgress from "nprogress";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export default function DoctorsPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [doctors, setDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    hospital: "all",
    specialization: "all",
    status: "all",
  });
  const [showFilters, setShowFilters] = useState(false);

  // Pagination state
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    limit: 6,
    hasNextPage: false,
    hasPrevPage: false,
  });

  // Fetch doctors
  const fetchDoctors = useCallback(
    async (page = 1) => {
      try {
        NProgress.start();
        const params = new URLSearchParams();
        if (searchTerm) params.append("search", searchTerm);
        if (filters.hospital !== "all")
          params.append("hospital", filters.hospital);
        if (filters.specialization !== "all")
          params.append("specialization", filters.specialization);
        if (filters.status !== "all") params.append("active", filters.status);

        // Add pagination parameters
        params.append("page", page.toString());
        params.append("limit", pagination.limit.toString());

        const response = await fetch(`/api/doctors?${params}`);
        const result = await response.json();

        if (result.success) {
          setDoctors(result.data);
          setPagination(result.pagination);
        }
      } catch (error) {
        console.error("Error fetching doctors:", error);
      } finally {
        NProgress.done();
        setDataLoaded(true);
      }
    },
    [searchTerm, filters, pagination.limit]
  );

  // Fetch hospitals
  const fetchHospitals = async () => {
    try {
      const response = await fetch("/api/hospitals?active=true");
      const result = await response.json();

      if (result.success) {
        setHospitals(result.data);
      }
    } catch (error) {
      console.error("Error fetching hospitals:", error);
    }
  };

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
    fetchDoctors(1); // Reset to page 1 when filters change
    fetchHospitals();
    fetchSpecializations();
  }, [fetchDoctors]);

  // Handle doctor saved callback
  const handleDoctorSaved = async () => {
    await fetchDoctors(pagination.currentPage);
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    fetchDoctors(newPage);
  };

  // Handle edit
  const handleEdit = (doctor) => {
    setEditingDoctor(doctor);
    setShowForm(true);
  };

  // Handle doctor name click to view details
  const handleDoctorClick = (doctorId) => {
    router.push(`/dashboard/admin/doctors/${doctorId}`);
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!confirm(t("confirmDeleteDoctor"))) return;

    try {
      const response = await fetch(`/api/doctors/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        await fetchDoctors();
        toast.success(t("doctorDeleted"));
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error deleting doctor:", error);
      toast.error("Error deleting doctor");
    }
  };

  // Handle toggle status
  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const response = await fetch(`/api/doctors/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          is_active: !currentStatus,
        }),
      });

      const result = await response.json();

      if (result.success) {
        await fetchDoctors();
        toast.success(
          currentStatus
            ? "Doctor deactivated successfully"
            : "Doctor activated successfully"
        );
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error toggling doctor status:", error);
      toast.error("Error updating doctor status");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t("doctorManagement")}
          </h1>
          <p className="mt-1 text-sm text-gray-600">{t("manageAllDoctors")}</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-2">
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center px-4 py-2 bg-[#1b3975] text-white rounded-lg hover:bg-[#148B7D] transition-colors"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            {t("addDoctor")}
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("hospital")}
                  </label>
                  <select
                    value={filters.hospital}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        hospital: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1b3975]"
                  >
                    <option value="all">{t("all")}</option>
                    {hospitals.map((hospital) => (
                      <option key={hospital._id} value={hospital._id}>
                        {hospital.name.en}
                      </option>
                    ))}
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

      {/* Doctors Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {!dataLoaded ? null : doctors.length === 0 ? (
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
                      {t("doctorName")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("bmdcLicense")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("hospital")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("specializations")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("experience")}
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
                  {doctors.map((doctor) => (
                    <tr key={doctor._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <button
                            onClick={() => handleDoctorClick(doctor._id)}
                            className="text-sm font-medium text-[#1b3975] hover:text-[#148B7D] hover:underline cursor-pointer text-left"
                          >
                            {doctor.name.en}
                          </button>
                          <div className="text-sm text-gray-500">
                            {doctor.name.bn}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {doctor.bmdc_license}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {doctor.hospital_id ? (
                          <span className="text-[#1b3975]">
                            {doctor.hospital_id.name?.en || "N/A"}
                          </span>
                        ) : (
                          <span className="text-gray-500 italic">
                            {t("independent")}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex flex-wrap gap-1">
                          {doctor.specializations.slice(0, 2).map((spec) => (
                            <span
                              key={spec._id}
                              className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded"
                            >
                              {spec.name.en}
                            </span>
                          ))}
                          {doctor.specializations.length > 2 && (
                            <span className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">
                              +{doctor.specializations.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {doctor.experience} {t("years")}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            doctor.is_active
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {doctor.is_active ? t("active") : t("inactive")}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(doctor)}
                            className="text-[#1b3975] hover:text-[#148B7D]"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              handleToggleStatus(doctor._id, doctor.is_active)
                            }
                            className={
                              doctor.is_active
                                ? "text-red-600 hover:text-red-700"
                                : "text-green-600 hover:text-green-700"
                            }
                            title={doctor.is_active ? "Deactivate" : "Activate"}
                          >
                            {doctor.is_active ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            onClick={() => handleDelete(doctor._id)}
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

      {/* Doctor Form */}
      <DoctorForm
        showForm={showForm}
        setShowForm={setShowForm}
        editingDoctor={editingDoctor}
        setEditingDoctor={setEditingDoctor}
        onDoctorSaved={handleDoctorSaved}
        hospitals={hospitals}
        specializations={specializations}
      />
    </div>
  );
}
