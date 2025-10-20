"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  UserIcon,
  CalendarIcon,
  ClockIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  PlusIcon,
  PencilIcon,
  ChartBarIcon,
  UsersIcon,
  CurrencyDollarIcon,
  StarIcon,
  BellIcon,
  CogIcon,
} from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import Link from "next/link";

export default function DoctorDashboard() {
  const { t } = useLanguage();
  const router = useRouter();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  // Dummy data for demonstration
  const dummyData = {
    name: { en: "Dr. Ahmed Rahman", bn: "ডা. আহমেদ রহমান" },
    email: "ahmed.rahman@example.com",
    phone: "+8801712345678",
    bmdc_license: "BMDC-12345",
    experience: 12,
    consultation_fee: 500,
    profile_image: null,
    is_active: true,
    specializations: [
      { name: { en: "Internal Medicine", bn: "অভ্যন্তরীণ চিকিৎসা" } },
      { name: { en: "Cardiology", bn: "হৃদরোগ বিশেষজ্ঞ" } },
    ],
    hospital_ids: [
      { name: { en: "Apollo Hospitals Dhaka", bn: "অ্যাপোলো হাসপাতাল ঢাকা" } },
      { name: { en: "Square Hospitals", bn: "স্কয়ার হাসপাতাল" } },
    ],
    languages: ["Bengali", "English", "Hindi"],
    availability: {
      hospitals: [
        {
          hospital_name: "Apollo Hospitals Dhaka",
          availability: [
            { day: "Saturday", slots: ["10:00-12:00", "14:00-16:00"] },
            { day: "Sunday", slots: ["09:00-11:00", "15:00-17:00"] },
          ],
        },
      ],
      private_chamber: {
        has_chamber: true,
        location: {
          en: "House 15, Road 7, Dhanmondi, Dhaka",
          bn: "বাড়ি ১৫, রোড ৭, ধানমন্ডি, ঢাকা",
        },
        availability: [
          { day: "Saturday", slots: ["18:00-20:00"] },
          { day: "Sunday", slots: ["17:00-19:00"] },
        ],
      },
    },
    qualifications: [
      { degree: "MBBS", institute: "Dhaka Medical College", year: 2010 },
      { degree: "FCPS", institute: "BCPS", year: 2015 },
    ],
  };

  // Dummy statistics
  const stats = {
    totalPatients: 1247,
    todayAppointments: 8,
    monthlyEarnings: 45000,
    rating: 4.8,
    reviews: 156,
  };

  // Dummy recent appointments
  const recentAppointments = [
    {
      id: 1,
      patientName: "Fatima Begum",
      time: "10:00 AM",
      type: "Consultation",
      status: "Completed",
      hospital: "Apollo Hospitals Dhaka",
    },
    {
      id: 2,
      patientName: "Mohammad Ali",
      time: "11:30 AM",
      type: "Follow-up",
      status: "Completed",
      hospital: "Apollo Hospitals Dhaka",
    },
    {
      id: 3,
      patientName: "Nasreen Akhtar",
      time: "2:00 PM",
      type: "Consultation",
      status: "Upcoming",
      hospital: "Square Hospitals",
    },
    {
      id: 4,
      patientName: "Karim Uddin",
      time: "3:30 PM",
      type: "Check-up",
      status: "Upcoming",
      hospital: "Apollo Hospitals Dhaka",
    },
  ];

  useEffect(() => {
    const fetchDoctorData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/doctor-login");
          return;
        }

        const payload = JSON.parse(atob(token.split(".")[1]));
        const doctorId = payload.id;

        const response = await fetch(`/api/doctors/${doctorId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch doctor data");
        }

        const result = await response.json();
        if (result.success) {
          setDoctor(result.data);
        } else {
          // Use dummy data if API fails
          setDoctor(dummyData);
        }
      } catch (error) {
        console.error("Error fetching doctor data:", error);
        // Use dummy data on error
        setDoctor(dummyData);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorData();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    // Clear token from cookies
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.push("/doctor-login");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1b3975] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">Failed to load doctor data</p>
          <Button onClick={() => router.push("/doctor-login")} className="mt-4">
            Go to Login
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
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-[#1b3975] rounded-xl">
                <UserIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Doctor Dashboard
                </h1>
                <p className="text-gray-600">
                  Welcome back, Dr. {doctor.name.en}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm">
                <BellIcon className="w-4 h-4 mr-2" />
                Notifications
              </Button>
              <Link href="/dashboard/doctor/profile">
                <Button className="bg-[#1b3975] hover:bg-[#148B7D] text-white">
                  <PencilIcon className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              </Link>
              <Button onClick={handleLogout} variant="outline">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Total Patients</p>
                  <p className="text-2xl font-bold">
                    {stats.totalPatients.toLocaleString()}
                  </p>
                </div>
                <UsersIcon className="w-8 h-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">
                    Today&apos;s Appointments
                  </p>
                  <p className="text-2xl font-bold">
                    {stats.todayAppointments}
                  </p>
                </div>
                <CalendarIcon className="w-8 h-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Monthly Earnings</p>
                  <p className="text-2xl font-bold">
                    ৳{stats.monthlyEarnings.toLocaleString()}
                  </p>
                </div>
                <CurrencyDollarIcon className="w-8 h-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100 text-sm">Rating</p>
                  <div className="flex items-center space-x-1">
                    <StarIcon className="w-5 h-5 fill-current" />
                    <p className="text-2xl font-bold">{stats.rating}</p>
                    <p className="text-yellow-100 text-sm">({stats.reviews})</p>
                  </div>
                </div>
                <StarIcon className="w-8 h-8 text-yellow-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile & Quick Info */}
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
                  <div className="relative w-20 h-20 rounded-full overflow-hidden bg-gray-200">
                    {doctor.profile_image ? (
                      <Image
                        src={doctor.profile_image}
                        alt="Profile"
                        width={80}
                        height={80}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <UserIcon className="w-10 h-10 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{doctor.name.en}</h3>
                    <p className="text-sm text-gray-600">{doctor.name.bn}</p>
                    <Badge variant={doctor.is_active ? "default" : "secondary"}>
                      {doctor.is_active ? "Active" : "Inactive"}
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
                    <Badge variant="outline">BMDC: {doctor.bmdc_license}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <ChartBarIcon className="w-5 h-5" />
                  <span>Quick Stats</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Experience</span>
                  <span className="font-semibold">
                    {doctor.experience} years
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">
                    Consultation Fee
                  </span>
                  <span className="font-semibold">
                    ৳{doctor.consultation_fee}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Hospitals</span>
                  <span className="font-semibold">
                    {doctor.hospital_ids?.length || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Specializations</span>
                  <span className="font-semibold">
                    {doctor.specializations?.length || 0}
                  </span>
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
          </div>

          {/* Right Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Today's Appointments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CalendarIcon className="w-5 h-5" />
                    <span>Today&apos;s Appointments</span>
                  </div>
                  <Button variant="outline" size="sm">
                    View All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-[#1b3975] rounded-full flex items-center justify-center">
                          <UserIcon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {appointment.patientName}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {appointment.hospital}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">
                          {appointment.time}
                        </p>
                        <Badge
                          variant={
                            appointment.status === "Completed"
                              ? "default"
                              : "secondary"
                          }
                          className={
                            appointment.status === "Completed"
                              ? "bg-green-100 text-green-800"
                              : "bg-blue-100 text-blue-800"
                          }
                        >
                          {appointment.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Availability Schedule */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <ClockIcon className="w-5 h-5" />
                  <span>Availability Schedule</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Hospital Availability */}
                  {doctor.availability?.hospitals &&
                    doctor.availability.hospitals.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">
                          Hospital Availability
                        </h4>
                        {doctor.availability.hospitals.map(
                          (hospital, index) => (
                            <div
                              key={index}
                              className="border rounded-lg p-4 mb-4"
                            >
                              <h5 className="font-medium text-gray-800 mb-2 flex items-center space-x-2">
                                <BuildingOfficeIcon className="w-4 h-4" />
                                <span>{hospital.hospital_name}</span>
                              </h5>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {hospital.availability.map(
                                  (avail, dayIndex) => (
                                    <div key={dayIndex} className="text-sm">
                                      <div className="font-medium text-gray-700">
                                        {avail.day}
                                      </div>
                                      <div className="text-gray-600">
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
                    )}

                  {/* Private Chamber */}
                  {doctor.availability?.private_chamber &&
                    doctor.availability.private_chamber.has_chamber && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">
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
                                  <div className="font-medium text-gray-700">
                                    {avail.day}
                                  </div>
                                  <div className="text-gray-600">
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
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BellIcon className="w-5 h-5" />
                  <span>Recent Activity</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Appointment completed
                      </p>
                      <p className="text-xs text-gray-600">
                        Fatima Begum - 10:00 AM
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        New appointment scheduled
                      </p>
                      <p className="text-xs text-gray-600">
                        Mohammad Ali - Tomorrow 2:00 PM
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Profile updated
                      </p>
                      <p className="text-xs text-gray-600">2 hours ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
