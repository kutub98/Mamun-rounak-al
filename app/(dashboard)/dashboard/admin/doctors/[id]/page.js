"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import {
  ArrowLeftIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  AcademicCapIcon,
  BuildingOfficeIcon,
  CurrencyDollarIcon,
  ClockIcon,
  LanguageIcon,
  StarIcon,
} from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export default function DoctorDetailsPage() {
  const { t } = useLanguage();
  const params = useParams();
  const router = useRouter();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const response = await fetch(`/api/doctors/${params.id}`);
        const result = await response.json();

        if (result.success) {
          setDoctor(result.data);
        } else {
          toast.error("Failed to fetch doctor details");
          router.push("/dashboard/admin/doctors");
        }
      } catch (error) {
        console.error("Error fetching doctor:", error);
        toast.error("Error fetching doctor details");
        router.push("/dashboard/admin/doctors");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchDoctor();
    }
  }, [params.id, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1b3975] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading doctor details...</p>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Doctor not found</p>
        <Button
          onClick={() => router.push("/dashboard/admin/doctors")}
          className="mt-4"
        >
          Back to Doctors
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <Button
        variant="outline"
        onClick={() => router.push("/dashboard/admin/doctors")}
        className="flex items-center space-x-2"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        <span>Back to Doctors</span>
      </Button>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {doctor.name.en}
            </h1>
            <p className="text-gray-600">{doctor.name.bn}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              doctor.is_active
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {doctor.is_active ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Info */}
        <div className="lg:col-span-1 space-y-6">
          {/* Profile Card */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-center">
              <div className="relative w-32 h-32 mx-auto mb-4 rounded-full overflow-hidden bg-gray-100">
                {doctor.profile_image ? (
                  <Image
                    src={doctor.profile_image}
                    alt={doctor.name.en}
                    width={128}
                    height={128}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <UserIcon className="w-16 h-16 text-gray-400" />
                  </div>
                )}
              </div>
              <h2 className="text-xl font-semibold text-gray-900">
                {doctor.name.en}
              </h2>
              <p className="text-gray-600">{doctor.name.bn}</p>
              <p className="text-sm text-gray-500 mt-1">
                {doctor.bmdc_license}
              </p>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Contact Information
            </h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <EnvelopeIcon className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-600">{doctor.email}</span>
              </div>
              <div className="flex items-center space-x-3">
                <PhoneIcon className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-600">{doctor.phone}</span>
              </div>
              {doctor.hospital_id && (
                <div className="flex items-center space-x-3">
                  <BuildingOfficeIcon className="w-5 h-5 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {doctor.hospital_id.name.en}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Professional Info */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Professional Information
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Experience</span>
                <span className="text-sm font-medium">
                  {doctor.experience} years
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Consultation Fee</span>
                <span className="text-sm font-medium">
                  ৳{doctor.consultation_fee}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Rating</span>
                <div className="flex items-center space-x-1">
                  <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="text-sm font-medium">{doctor.rating}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Detailed Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Specializations */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Specializations
            </h3>
            <div className="flex flex-wrap gap-2">
              {doctor.specializations.map((spec) => (
                <span
                  key={spec._id}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-[#1b3975]/10 text-[#1b3975]"
                >
                  {spec.name.en}
                </span>
              ))}
            </div>
          </div>

          {/* Qualifications */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Qualifications
            </h3>
            <div className="space-y-4">
              {doctor.qualifications.map((qual, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg"
                >
                  <AcademicCapIcon className="w-6 h-6 text-[#1b3975]" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{qual.degree}</p>
                    <p className="text-sm text-gray-600">
                      {qual.institute} • {qual.year}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Availability
            </h3>
            <div className="space-y-6">
              {/* Hospital Availability */}
              {doctor.availability?.hospitals &&
                doctor.availability.hospitals.length > 0 && (
                  <div>
                    <h4 className="text-md font-medium text-gray-800 mb-3">
                      Hospital Availability
                    </h4>
                    {doctor.availability.hospitals.map(
                      (hospital, hospitalIndex) => (
                        <div key={hospitalIndex} className="mb-4">
                          <h5 className="text-sm font-medium text-gray-700 mb-2">
                            {hospital.hospital_name || "Hospital"}
                          </h5>
                          <div className="space-y-2">
                            {hospital.availability &&
                            hospital.availability.length > 0 ? (
                              hospital.availability.map((avail, availIndex) => (
                                <div
                                  key={availIndex}
                                  className="flex items-center space-x-4"
                                >
                                  <div className="w-20 text-sm font-medium text-gray-700">
                                    {avail.day}
                                  </div>
                                  <div className="flex-1">
                                    {avail.slots && avail.slots.length > 0 ? (
                                      <div className="flex flex-wrap gap-2">
                                        {avail.slots.map((slot, slotIndex) => (
                                          <span
                                            key={slotIndex}
                                            className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800"
                                          >
                                            <ClockIcon className="w-3 h-3 mr-1" />
                                            {slot}
                                          </span>
                                        ))}
                                      </div>
                                    ) : (
                                      <span className="text-sm text-gray-500 italic">
                                        Not available
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-gray-500 italic">
                                No availability set
                              </p>
                            )}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}

              {/* Private Chamber Availability */}
              {doctor.availability?.private_chamber?.has_chamber && (
                <div>
                  <h4 className="text-md font-medium text-gray-800 mb-3">
                    Private Chamber
                  </h4>
                  {doctor.availability.private_chamber.location?.en && (
                    <p className="text-sm text-gray-600 mb-3">
                      Location:{" "}
                      {doctor.availability.private_chamber.location.en}
                    </p>
                  )}
                  <div className="space-y-2">
                    {doctor.availability.private_chamber.availability &&
                    doctor.availability.private_chamber.availability.length >
                      0 ? (
                      doctor.availability.private_chamber.availability.map(
                        (avail, availIndex) => (
                          <div
                            key={availIndex}
                            className="flex items-center space-x-4"
                          >
                            <div className="w-20 text-sm font-medium text-gray-700">
                              {avail.day}
                            </div>
                            <div className="flex-1">
                              {avail.slots && avail.slots.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                  {avail.slots.map((slot, slotIndex) => (
                                    <span
                                      key={slotIndex}
                                      className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800"
                                    >
                                      <ClockIcon className="w-3 h-3 mr-1" />
                                      {slot}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-sm text-gray-500 italic">
                                  Not available
                                </span>
                              )}
                            </div>
                          </div>
                        )
                      )
                    ) : (
                      <p className="text-sm text-gray-500 italic">
                        No availability set
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* No availability message */}
              {(!doctor.availability?.hospitals ||
                doctor.availability.hospitals.length === 0) &&
                !doctor.availability?.private_chamber?.has_chamber && (
                  <p className="text-sm text-gray-500 italic">
                    No availability information available
                  </p>
                )}
            </div>
          </div>

          {/* Languages */}
          {doctor.languages && doctor.languages.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Languages
              </h3>
              <div className="flex flex-wrap gap-2">
                {doctor.languages.map((lang, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                  >
                    <LanguageIcon className="w-4 h-4 mr-1" />
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Affiliations */}
          {doctor.affiliations && doctor.affiliations.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Affiliations
              </h3>
              <div className="space-y-4">
                {doctor.affiliations.map((affiliation, index) => (
                  <div
                    key={index}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">
                        {affiliation.type}
                      </span>
                    </div>
                    {affiliation.clinic_name && (
                      <p className="text-sm text-gray-600">
                        {affiliation.clinic_name}
                      </p>
                    )}
                    {affiliation.address && (
                      <p className="text-sm text-gray-600">
                        {affiliation.address.en}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
