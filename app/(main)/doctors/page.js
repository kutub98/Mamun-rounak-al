"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  BuildingOfficeIcon,
  StarIcon,
  AcademicCapIcon,
} from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import Image from "next/image";
import Link from "next/link";

export default function DoctorsPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [doctors, setDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedHospital, setSelectedHospital] = useState("all");
  const [selectedSpecialization, setSelectedSpecialization] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    limit: 6,
    hasNextPage: false,
    hasPrevPage: false,
  });

  // Fetch doctors with filters
  const fetchDoctors = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "6",
      });

      if (searchTerm) params.append("search", searchTerm);
      if (selectedHospital !== "all")
        params.append("hospital", selectedHospital);
      if (selectedSpecialization !== "all")
        params.append("specialization", selectedSpecialization);
      if (selectedStatus !== "all") params.append("active", selectedStatus);

      const response = await fetch(`/api/doctors?${params}`);
      const result = await response.json();

      if (result.success) {
        setDoctors(result.data);
        setPagination(result.pagination);
      } else {
        toast.error(result.error || "Failed to fetch doctors");
      }
    } catch (error) {
      console.error("Error fetching doctors:", error);
      toast.error("Error fetching doctors");
    } finally {
      setLoading(false);
    }
  };

  // Fetch hospitals and specializations for filters
  const fetchFilters = async () => {
    try {
      const [hospitalsResponse, specializationsResponse] = await Promise.all([
        fetch("/api/hospitals?active=true"),
        fetch("/api/specializations?active=true"),
      ]);

      const [hospitalsResult, specializationsResult] = await Promise.all([
        hospitalsResponse.json(),
        specializationsResponse.json(),
      ]);

      if (hospitalsResult.success) {
        setHospitals(hospitalsResult.data);
      }

      if (specializationsResult.success) {
        setSpecializations(specializationsResult.data);
      }
    } catch (error) {
      console.error("Error fetching filters:", error);
    }
  };

  useEffect(() => {
    fetchFilters();
    fetchDoctors();
  }, []);

  // Handle search
  const handleSearch = () => {
    fetchDoctors(1);
  };

  // Handle filter changes
  const handleFilterChange = () => {
    fetchDoctors(1);
  };

  // Handle pagination
  const handlePageChange = (page) => {
    fetchDoctors(page);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Our Doctors
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Find experienced and qualified doctors from our network of medical
              professionals
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FunnelIcon className="w-5 h-5" />
              <span>Search & Filter</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Search */}
              <div className="lg:col-span-2">
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search doctors..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Hospital Filter */}
              <div>
                <Select
                  value={selectedHospital}
                  onValueChange={setSelectedHospital}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Hospitals" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Hospitals</SelectItem>
                    {hospitals.map((hospital) => (
                      <SelectItem key={hospital._id} value={hospital._id}>
                        {hospital.name.en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Specialization Filter */}
              <div>
                <Select
                  value={selectedSpecialization}
                  onValueChange={setSelectedSpecialization}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Specializations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Specializations</SelectItem>
                    {specializations.map((spec) => (
                      <SelectItem key={spec._id} value={spec._id}>
                        {spec.name.en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Status Filter */}
              <div>
                <Select
                  value={selectedStatus}
                  onValueChange={setSelectedStatus}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end space-x-2 mt-4">
              <Button onClick={handleSearch} variant="outline">
                Search
              </Button>
              <Button
                onClick={handleFilterChange}
                className="bg-[#1b3975] hover:bg-[#148B7D]"
              >
                Apply Filters
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1b3975] mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading doctors...</p>
            </div>
          </div>
        ) : doctors.length === 0 ? (
          <div className="text-center py-12">
            <UserIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No doctors found
            </h3>
            <p className="text-gray-600">Try adjusting your search criteria.</p>
          </div>
        ) : (
          <>
            {/* Results Count */}
            <div className="mb-6">
              <p className="text-gray-600">
                Showing {doctors.length} of {pagination.totalCount} doctors
              </p>
            </div>

            {/* Doctors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {doctors.map((doctor) => (
                <Card
                  key={doctor._id}
                  className="hover:shadow-lg transition-shadow"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                        {doctor.profile_image ? (
                          <Image
                            src={doctor.profile_image}
                            alt="Doctor Profile"
                            width={64}
                            height={64}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <UserIcon className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-lg text-gray-900 truncate">
                              {doctor.name.en}
                            </h3>
                            <p className="text-sm text-gray-600 truncate">
                              {doctor.name.bn}
                            </p>
                          </div>
                          <Badge
                            variant={doctor.is_active ? "default" : "secondary"}
                          >
                            {doctor.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </div>

                        <div className="mt-2 space-y-1">
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <AcademicCapIcon className="w-4 h-4" />
                            <span>{doctor.experience} years experience</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <BuildingOfficeIcon className="w-4 h-4" />
                            <span>
                              ৳{doctor.consultation_fee} consultation fee
                            </span>
                          </div>
                        </div>

                        {/* Specializations */}
                        {doctor.specializations &&
                          doctor.specializations.length > 0 && (
                            <div className="mt-3">
                              <div className="flex flex-wrap gap-1">
                                {doctor.specializations
                                  .slice(0, 2)
                                  .map((spec, index) => (
                                    <Badge
                                      key={index}
                                      variant="secondary"
                                      className="text-xs"
                                    >
                                      {spec.name.en}
                                    </Badge>
                                  ))}
                                {doctor.specializations.length > 2 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{doctor.specializations.length - 2} more
                                  </Badge>
                                )}
                              </div>
                            </div>
                          )}

                        {/* Hospitals */}
                        {doctor.hospital_ids &&
                          doctor.hospital_ids.length > 0 && (
                            <div className="mt-2">
                              <div className="flex flex-wrap gap-1">
                                {doctor.hospital_ids
                                  .slice(0, 1)
                                  .map((hospital, index) => (
                                    <Badge
                                      key={index}
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      {hospital.name.en}
                                    </Badge>
                                  ))}
                                {doctor.hospital_ids.length > 1 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{doctor.hospital_ids.length - 1} more
                                  </Badge>
                                )}
                              </div>
                            </div>
                          )}

                        <div className="mt-4">
                          <Link href={`/doctors/${doctor._id}`}>
                            <Button className="w-full bg-[#1b3975] hover:bg-[#148B7D]">
                              View Details
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center space-x-2 mt-8">
                <Button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={!pagination.hasPrevPage}
                  variant="outline"
                >
                  Previous
                </Button>
                <span className="text-sm text-gray-600">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                <Button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={!pagination.hasNextPage}
                  variant="outline"
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
