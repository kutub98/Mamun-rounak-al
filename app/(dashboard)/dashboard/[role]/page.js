"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

export default function RoleDashboard({ params }) {
  const [role, setRole] = useState(null);
  const { t } = useLanguage();

  useEffect(() => {
    const getRole = async () => {
      try {
        // In Next.js 13+, params is a Promise that needs to be resolved
        const resolvedParams = await Promise.resolve(params);
        if (resolvedParams && resolvedParams.role) {
          setRole(resolvedParams.role);
        }
      } catch (error) {
        console.error("Error resolving params:", error);
        // Fallback: extract from URL
        const pathSegments = window.location.pathname.split("/");
        if (pathSegments.length >= 3) {
          setRole(pathSegments[2]);
        }
      }
    };

    getRole();
  }, [params]);

  // Loading state is now handled by top loader

  return (
    <div className="p-6">
      {role === "patient" && (
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            {t("patientDashboard")}
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-3">
                {t("upcomingAppointments")}
              </h2>
              <p className="text-gray-600">{t("noUpcomingAppointments")}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-3">
                {t("healthRecords")}
              </h2>
              <p className="text-gray-600">{t("accessMedicalHistory")}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-3">{t("findDoctors")}</h2>
              <p className="text-gray-600">{t("bookAppointments")}</p>
            </div>
          </div>
        </div>
      )}
      {role === "doctor" && (
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            {t("doctorDashboard")}
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-3">
                {t("todaysAppointments")}
              </h2>
              <p className="text-gray-600">{t("viewSchedule")}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-3">
                {t("patientRecords")}
              </h2>
              <p className="text-gray-600">{t("accessPatientHistories")}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-3">
                {t("availability")}
              </h2>
              <p className="text-gray-600">{t("manageConsultationHours")}</p>
            </div>
          </div>
        </div>
      )}
      {role === "staff" && (
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            {t("staffDashboard")}
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-3">
                {t("patientManagement")}
              </h2>
              <p className="text-gray-600">{t("managePatientRegistrations")}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-3">
                {t("appointmentScheduling")}
              </h2>
              <p className="text-gray-600">{t("scheduleAndManage")}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-3">{t("reports")}</h2>
              <p className="text-gray-600">{t("generateReports")}</p>
            </div>
          </div>
        </div>
      )}
      {role === "admin" && (
        <div className="space-y-8">
          {/* Welcome Header */}
          <div className="bg-gradient-to-r from-[#1b3975] to-[#16A0C9] rounded-xl p-8 text-white">
            <h1 className="text-4xl font-bold mb-2">{t("adminDashboard")}</h1>
            <p className="text-white/90 text-lg">
              {t("platformStatistics")} - {new Date().toLocaleDateString()}
            </p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {t("totalUsers")}
                  </p>
                  <p className="text-3xl font-bold text-gray-900">2,847</p>
                  <p className="text-sm text-green-600">+12% from last month</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-[#1b3975]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {t("totalDoctors")}
                  </p>
                  <p className="text-3xl font-bold text-gray-900">156</p>
                  <p className="text-sm text-green-600">+8% from last month</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {t("totalPatients")}
                  </p>
                  <p className="text-3xl font-bold text-gray-900">2,691</p>
                  <p className="text-sm text-green-600">+15% from last month</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-purple-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-orange-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {t("totalAppointments")}
                  </p>
                  <p className="text-3xl font-bold text-gray-900">1,234</p>
                  <p className="text-sm text-green-600">+22% from last month</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-orange-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* System Health & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* System Health */}
            <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <svg
                  className="w-5 h-5 text-green-500 mr-2"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                {t("systemHealth")}
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium">
                    {t("databaseStatus")}
                  </span>
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                    Online
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium">
                    {t("serverUptime")}
                  </span>
                  <span className="text-sm text-gray-600">99.9%</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <span className="text-sm font-medium">
                    {t("activeSessions")}
                  </span>
                  <span className="text-sm text-gray-600">247</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium">
                    {t("storageUsed")}
                  </span>
                  <span className="text-sm text-gray-600">
                    68% (2.1GB/3.1GB)
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <svg
                  className="w-5 h-5 text-blue-500 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
                {t("quickActions")}
              </h2>
              <div className="space-y-3">
                <Link
                  href="/dashboard/admin/users"
                  className="block w-full p-3 text-left bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                >
                  <div className="font-medium text-blue-900">
                    {t("viewAllUsers")}
                  </div>
                  <div className="text-sm text-[#1b3975]">
                    {t("userManagement")}
                  </div>
                </Link>
                <Link
                  href="/dashboard/admin/specializations"
                  className="block w-full p-3 text-left bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                >
                  <div className="font-medium text-green-900">
                    {t("specializations")}
                  </div>
                  <div className="text-sm text-green-600">
                    {t("specializationManagement")}
                  </div>
                </Link>
                <Link
                  href="/dashboard/admin/hospitals"
                  className="block w-full p-3 text-left bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
                >
                  <div className="font-medium text-purple-900">
                    {t("hospitals")}
                  </div>
                  <div className="text-sm text-purple-600">
                    {t("hospitalManagement")}
                  </div>
                </Link>
                <button className="w-full p-3 text-left bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors">
                  <div className="font-medium text-orange-900">
                    {t("generateReport")}
                  </div>
                  <div className="text-sm text-orange-600">{t("reports")}</div>
                </button>
              </div>
            </div>
          </div>

          {/* Charts and Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* User Growth Chart */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-xl font-semibold mb-4">{t("userGrowth")}</h2>
              <div className="h-64 flex items-end justify-between space-x-2">
                {[65, 78, 85, 92, 88, 95, 100].map((height, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <div
                      className="bg-[#1b3975] rounded-t w-8 transition-all duration-500 hover:bg-[#148B7D]"
                      style={{ height: `${height}%` }}
                    ></div>
                    <span className="text-xs text-gray-500 mt-2">
                      {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"][index]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Appointment Trends */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-xl font-semibold mb-4">
                {t("appointmentTrends")}
              </h2>
              <div className="h-64 flex items-end justify-between space-x-2">
                {[45, 60, 70, 55, 80, 75, 90].map((height, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <div
                      className="bg-green-500 rounded-t w-8 transition-all duration-500 hover:bg-green-600"
                      style={{ height: `${height}%` }}
                    ></div>
                    <span className="text-xs text-gray-500 mt-2">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Activity & Pending Verifications */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-xl font-semibold mb-4">
                {t("recentActivity")}
              </h2>
              <div className="space-y-4">
                {[
                  {
                    action: "New user registered",
                    user: "Dr. Ahmed Khan",
                    time: "2 minutes ago",
                    type: "user",
                  },
                  {
                    action: "Appointment booked",
                    user: "Patient: Fatima Begum",
                    time: "5 minutes ago",
                    type: "appointment",
                  },
                  {
                    action: "Doctor verified",
                    user: "Dr. Sarah Islam",
                    time: "1 hour ago",
                    type: "verification",
                  },
                  {
                    action: "System backup completed",
                    user: "Automated",
                    time: "2 hours ago",
                    type: "system",
                  },
                  {
                    action: "New hospital added",
                    user: "Dhaka Medical College",
                    time: "3 hours ago",
                    type: "hospital",
                  },
                ].map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
                  >
                    <div
                      className={`w-2 h-2 rounded-full ${
                        activity.type === "user"
                          ? "bg-[#1b3975]"
                          : activity.type === "appointment"
                          ? "bg-green-500"
                          : activity.type === "verification"
                          ? "bg-purple-500"
                          : activity.type === "system"
                          ? "bg-orange-500"
                          : "bg-gray-500"
                      }`}
                    ></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.action}
                      </p>
                      <p className="text-xs text-gray-600">{activity.user}</p>
                    </div>
                    <span className="text-xs text-gray-500">
                      {activity.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pending Verifications */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <span className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></span>
                {t("pendingVerifications")}
              </h2>
              <div className="space-y-4">
                {[
                  {
                    name: "Dr. Mohammad Ali",
                    specialty: "Cardiology",
                    submitted: "2 days ago",
                  },
                  {
                    name: "Dr. Nusrat Jahan",
                    specialty: "Pediatrics",
                    submitted: "3 days ago",
                  },
                  {
                    name: "Dr. Karim Uddin",
                    specialty: "Orthopedics",
                    submitted: "4 days ago",
                  },
                  {
                    name: "Dr. Salma Khatun",
                    specialty: "Dermatology",
                    submitted: "5 days ago",
                  },
                ].map((doctor, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{doctor.name}</p>
                      <p className="text-sm text-gray-600">
                        {doctor.specialty}
                      </p>
                      <p className="text-xs text-gray-500">
                        Submitted: {doctor.submitted}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button className="px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600 transition-colors">
                        Approve
                      </button>
                      <button className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition-colors">
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* System Alerts */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <svg
                className="w-5 h-5 text-red-500 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
              {t("systemAlerts")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                  <span className="text-sm font-medium text-red-800">
                    High CPU Usage
                  </span>
                </div>
                <p className="text-xs text-red-600 mt-1">
                  Server CPU usage is at 85%
                </p>
              </div>
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
                  <span className="text-sm font-medium text-yellow-800">
                    Storage Warning
                  </span>
                </div>
                <p className="text-xs text-yellow-600 mt-1">
                  Database storage is 80% full
                </p>
              </div>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-[#1b3975] rounded-full mr-2"></div>
                  <span className="text-sm font-medium text-[#1b3975]">
                    Backup Scheduled
                  </span>
                </div>
                <p className="text-xs text-[#1b3975] mt-1">
                  Next backup: Tonight at 2:00 AM
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
