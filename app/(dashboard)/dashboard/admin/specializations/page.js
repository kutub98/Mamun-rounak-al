// app/(dashboard)/dashboard/admin/specializations/page.js
"use client";

import { useState, useEffect, useCallback } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import SpecializationForm from "@/components/SpecializationForm";
import SpecializationIcon from "@/components/SpecializationIcon";
import { useRouter } from "next/navigation";
import NProgress from "nprogress";

export default function SpecializationsPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [specializations, setSpecializations] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingSpecialization, setEditingSpecialization] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterParent, setFilterParent] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Fetch specializations
  const fetchSpecializations = useCallback(async () => {
    try {
      // Start top loader
      NProgress.start();

      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (filterParent !== "all") params.append("parent_id", filterParent);
      if (filterStatus !== "all") params.append("active", filterStatus);
      params.append("page", currentPage.toString());
      params.append("limit", itemsPerPage.toString());

      const response = await fetch(`/api/specializations?${params}`);
      const result = await response.json();

      if (result.success) {
        console.log("Fetched specializations:", result.data);
        setSpecializations(result.data);

        // Update pagination info
        if (result.pagination) {
          setTotalPages(result.pagination.totalPages);
          setTotalCount(result.pagination.totalCount);
        }
      }
    } catch (error) {
      console.error("Error fetching specializations:", error);
    } finally {
      // Complete top loader
      NProgress.done();
      setDataLoaded(true);
    }
  }, [searchTerm, filterParent, filterStatus, currentPage, itemsPerPage]);

  useEffect(() => {
    fetchSpecializations();
  }, [fetchSpecializations]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterParent, filterStatus]);

  // Handle specialization saved callback
  const handleSpecializationSaved = async () => {
    await fetchSpecializations();
  };

  // Pagination handlers
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handleItemsPerPageChange = (newLimit) => {
    setItemsPerPage(newLimit);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  // Handle edit
  const handleEdit = (specialization) => {
    setEditingSpecialization(specialization);
    setShowForm(true);
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!confirm(t("confirmDeleteSpecialization"))) return;

    try {
      NProgress.start();

      const response = await fetch(`/api/specializations/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        // Refetch with current pagination settings
        const params = new URLSearchParams();
        if (searchTerm) params.append("search", searchTerm);
        if (filterParent !== "all") params.append("parent_id", filterParent);
        if (filterStatus !== "all") params.append("active", filterStatus);
        params.append("page", currentPage.toString());
        params.append("limit", itemsPerPage.toString());

        const fetchResponse = await fetch(`/api/specializations?${params}`);
        const fetchResult = await fetchResponse.json();

        if (fetchResult.success) {
          setSpecializations(fetchResult.data);

          // Update pagination info
          if (fetchResult.pagination) {
            setTotalPages(fetchResult.pagination.totalPages);
            setTotalCount(fetchResult.pagination.totalCount);
          }

          // If current page is empty and not the first page, go to previous page
          if (fetchResult.data.length === 0 && currentPage > 1) {
            setCurrentPage(currentPage - 1);
          }
        }

        toast.success(t("specializationDeleted"));
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error deleting specialization:", error);
      toast.error("Error deleting specialization");
    } finally {
      NProgress.done();
    }
  };

  // Get top-level specializations for parent selection
  const topLevelSpecializations = specializations.filter(
    (spec) => !spec.parent_id
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t("specializationManagement")}
          </h1>
          <p className="mt-1 text-sm text-gray-600">{t("manageAllUsers")}</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-[#1b3975] text-white rounded-lg hover:bg-[#148B7D] transition-colors"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          {t("addSpecialization")}
        </button>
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
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("parentCategory")}
                  </label>
                  <select
                    value={filterParent}
                    onChange={(e) => setFilterParent(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">{t("all")}</option>
                    <option value="null">{t("topLevel")}</option>
                    {topLevelSpecializations.map((spec) => (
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
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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

      {/* Specializations Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {!dataLoaded ? null : specializations.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            {t("noDataFound")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("specializationName")}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("parentCategory")}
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
                {specializations.map((specialization) => (
                  <tr key={specialization._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <SpecializationIcon
                          icon={specialization.icon}
                          name={specialization.name.en}
                          size="medium"
                        />

                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {specialization.name.en}
                          </div>
                          <div className="text-sm text-gray-500">
                            {specialization.name.bn}
                          </div>
                          {specialization.name.alias &&
                            specialization.name.alias.length > 0 && (
                              <div className="text-xs text-gray-400">
                                {specialization.name.alias.join(", ")}
                              </div>
                            )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {specialization.parent_id ? (
                        <span className="text-[#1b3975]">
                          {specializations.find(
                            (p) => p._id === specialization.parent_id
                          )?.name.en || "Unknown"}
                        </span>
                      ) : (
                        <span className="text-gray-500">{t("topLevel")}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          specialization.is_active
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {specialization.is_active ? t("active") : t("inactive")}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(specialization)}
                          className="text-[#1b3975] hover:text-[#148B7D]"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(specialization._id)}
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
        )}
      </div>

      {/* Pagination */}
      {dataLoaded && specializations.length > 0 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-lg shadow">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t("previous")}
            </button>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t("next")}
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing{" "}
                <span className="font-medium">
                  {Math.min((currentPage - 1) * itemsPerPage + 1, totalCount)}
                </span>{" "}
                to{" "}
                <span className="font-medium">
                  {Math.min(currentPage * itemsPerPage, totalCount)}
                </span>{" "}
                of <span className="font-medium">{totalCount}</span> results
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {/* Items per page selector */}
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-700">Show:</label>
                <select
                  value={itemsPerPage}
                  onChange={(e) =>
                    handleItemsPerPageChange(parseInt(e.target.value))
                  }
                  className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-[#1b3975] focus:border-[#1b3975]"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>

              {/* Page navigation */}
              <nav
                className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                aria-label="Pagination"
              >
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">{t("previous")}</span>
                  <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
                </button>

                {/* Page numbers */}
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        pageNum === currentPage
                          ? "z-10 bg-[#1b3975] border-[#1b3975] text-white"
                          : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">{t("next")}</span>
                  <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Specialization Form */}
      <SpecializationForm
        showForm={showForm}
        setShowForm={setShowForm}
        editingSpecialization={editingSpecialization}
        setEditingSpecialization={setEditingSpecialization}
        onSpecializationSaved={handleSpecializationSaved}
        topLevelSpecializations={topLevelSpecializations}
      />
    </div>
  );
}
