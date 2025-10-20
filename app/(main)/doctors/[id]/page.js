"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  ArrowLeftIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  ClockIcon,
  BuildingOfficeIcon,
  AcademicCapIcon,
  CurrencyDollarIcon,
  StarIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import Image from "next/image";

export default function PublicDoctorDetailsPage() {
  const { t } = useLanguage();
  const params = useParams();
  const router = useRouter();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch doctor details
  const fetchDoctorDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/doctors/${params.id}`);
      const result = await response.json();

      if (result.success) {
        setDoctor(result.data);
      } else {
        toast.error(result.error || "Failed to fetch doctor details");
        router.push("/doctors");
      }
    } catch (error) {
      console.error("Error fetching doctor details:", error);
      toast.error("Error fetching doctor details");
      router.push("/doctors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.id) {
      fetchDoctorDetails();
    }
  }, [params.id]);

  // Show loading state while fetching data
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1b3975] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading doctor details...</p>
        </div>
      </div>
    );
  }

  // Show error state if doctor not found
  if (!doctor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <UserIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Doctor Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            The doctor you&apos;re looking for doesn&apos;t exist.
          </p>
          <Button onClick={() => router.push("/doctors")} variant="outline">
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Back to Doctors
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => router.back()}
                variant="outline"
                size="sm"
                className="flex items-center space-x-2"
              >
                <ArrowLeftIcon className="w-4 h-4" />
                <span>Back</span>
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {doctor.name.en}
                </h1>
                <p className="text-gray-600">{doctor.name.bn}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={doctor.is_active ? "default" : "secondary"}>
                {doctor.is_active ? "Active" : "Inactive"}
              </Badge>
              {doctor.rating > 0 && (
                <div className="flex items-center space-x-1">
                  <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="text-sm font-medium">
                    {doctor.rating.toFixed(1)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Doctor Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <UserIcon className="w-5 h-5" />
                  <span>Profile</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="relative w-24 h-24 rounded-full overflow-hidden bg-gray-200">
                    {doctor.profile_image ? (
                      <Image
                        src={doctor.profile_image}
                        alt="Doctor Profile"
                        width={96}
                        height={96}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <UserIcon className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{doctor.name.en}</h3>
                    <p className="text-sm text-gray-600">{doctor.name.bn}</p>
                    <Badge variant="outline" className="mt-1">
                      BMDC: {doctor.bmdc_license}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <EnvelopeIcon className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">{doctor.email}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <PhoneIcon className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">{doctor.phone}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <AcademicCapIcon className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">
                      {doctor.experience} years experience
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CurrencyDollarIcon className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">
                      ৳{doctor.consultation_fee} consultation fee
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Specializations */}
            {doctor.specializations && doctor.specializations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Specializations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {doctor.specializations.map((spec, index) => (
                      <Badge key={index} variant="secondary">
                        {spec.name.en}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Languages */}
            {doctor.languages && doctor.languages.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Languages</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {doctor.languages.map((lang, index) => (
                      <Badge key={index} variant="outline">
                        {lang}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Detailed Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Qualifications */}
            {doctor.qualifications && doctor.qualifications.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AcademicCapIcon className="w-5 h-5" />
                    <span>Qualifications</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {doctor.qualifications.map((qual, index) => (
                      <div
                        key={index}
                        className="border-l-4 border-[#1b3975] pl-4"
                      >
                        <h4 className="font-semibold text-gray-900">
                          {qual.degree}
                        </h4>
                        <p className="text-gray-600">{qual.institute}</p>
                        <p className="text-sm text-gray-500">
                          Year: {qual.year}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Hospitals */}
            {doctor.hospital_ids && doctor.hospital_ids.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BuildingOfficeIcon className="w-5 h-5" />
                    <span>Associated Hospitals</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {doctor.hospital_ids.map((hospital, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
                      >
                        <BuildingOfficeIcon className="w-5 h-5 text-gray-400" />
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {hospital.name.en}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {hospital.name.bn}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Availability */}
            {doctor.availability && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CalendarIcon className="w-5 h-5" />
                    <span>Availability</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Hospital Availability */}
                  {doctor.availability.hospitals &&
                    doctor.availability.hospitals.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-4">
                          Hospital Availability
                        </h4>
                        <div className="space-y-4">
                          {doctor.availability.hospitals.map(
                            (hospital, index) => (
                              <div
                                key={index}
                                className="border rounded-lg p-4"
                              >
                                <h5 className="font-medium text-gray-800 mb-3 flex items-center space-x-2">
                                  <BuildingOfficeIcon className="w-4 h-4" />
                                  <span>{hospital.hospital_name}</span>
                                </h5>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {hospital.availability.map(
                                    (avail, dayIndex) => (
                                      <div key={dayIndex} className="text-sm">
                                        <div className="font-medium text-gray-700 flex items-center space-x-2">
                                          <ClockIcon className="w-4 h-4" />
                                          <span>{avail.day}</span>
                                        </div>
                                        <div className="text-gray-600 mt-1">
                                          {avail.slots.length > 0 ? (
                                            <div className="flex flex-wrap gap-1">
                                              {avail.slots.map(
                                                (slot, slotIndex) => (
                                                  <Badge
                                                    key={slotIndex}
                                                    variant="outline"
                                                    className="text-xs"
                                                  >
                                                    {slot}
                                                  </Badge>
                                                )
                                              )}
                                            </div>
                                          ) : (
                                            "Not available"
                                          )}
                                        </div>
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {/* Private Chamber */}
                  {doctor.availability.private_chamber &&
                    doctor.availability.private_chamber.has_chamber && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-4">
                          Private Chamber
                        </h4>
                        <div className="border rounded-lg p-4">
                          <div className="flex items-start space-x-2 mb-3">
                            <MapPinIcon className="w-4 h-4 text-gray-400 mt-0.5" />
                            <div>
                              <p className="text-sm text-gray-600">
                                {
                                  doctor.availability.private_chamber.location
                                    .en
                                }
                              </p>
                              <p className="text-sm text-gray-500">
                                {
                                  doctor.availability.private_chamber.location
                                    .bn
                                }
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {doctor.availability.private_chamber.availability.map(
                              (avail, dayIndex) => (
                                <div key={dayIndex} className="text-sm">
                                  <div className="font-medium text-gray-700 flex items-center space-x-2">
                                    <ClockIcon className="w-4 h-4" />
                                    <span>{avail.day}</span>
                                  </div>
                                  <div className="text-gray-600 mt-1">
                                    {avail.slots.length > 0 ? (
                                      <div className="flex flex-wrap gap-1">
                                        {avail.slots.map((slot, slotIndex) => (
                                          <Badge
                                            key={slotIndex}
                                            variant="outline"
                                            className="text-xs"
                                          >
                                            {slot}
                                          </Badge>
                                        ))}
                                      </div>
                                    ) : (
                                      "Not available"
                                    )}
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
