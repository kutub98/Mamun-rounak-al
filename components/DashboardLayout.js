"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  HomeIcon,
  UserIcon,
  CalendarIcon,
  ChartBarIcon,
  CogIcon,
  UsersIcon,
  HeartIcon,
  BuildingOfficeIcon,
  Bars3Icon,
  XMarkIcon,
  BellIcon,
  ArrowLeftOnRectangleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLoading } from "@/contexts/LoadingContext";
import LanguageSelector from "@/components/LanguageSelector";
import { User2Icon } from "lucide-react";
import NProgress from "nprogress";

const getSidebarLinks = (t) => ({
  patient: [
    { href: "/dashboard/patient", label: t("dashboard"), icon: HomeIcon },
    {
      href: "/dashboard/patient/appointments",
      label: t("appointments"),
      icon: CalendarIcon,
    },
    {
      href: "/dashboard/patient/health-records",
      label: t("healthRecords"),
      icon: HeartIcon,
    },
    { href: "/dashboard/patient/profile", label: t("profile"), icon: UserIcon },
  ],
  doctor: [
    { href: "/dashboard/doctor", label: t("dashboard"), icon: HomeIcon },
    {
      href: "/dashboard/doctor/appointments",
      label: t("appointments"),
      icon: CalendarIcon,
    },
    {
      href: "/dashboard/doctor/patients",
      label: t("patients"),
      icon: UsersIcon,
    },
    {
      href: "/dashboard/doctor/schedule",
      label: t("schedule"),
      icon: ChartBarIcon,
    },
    { href: "/dashboard/doctor/profile", label: t("profile"), icon: UserIcon },
  ],
  staff: [
    { href: "/dashboard/staff", label: t("dashboard"), icon: HomeIcon },
    {
      href: "/dashboard/staff/patients",
      label: t("patientManagement"),
      icon: UsersIcon,
    },
    {
      href: "/dashboard/staff/appointments",
      label: t("appointments"),
      icon: CalendarIcon,
    },
    {
      href: "/dashboard/staff/reports",
      label: t("reports"),
      icon: ChartBarIcon,
    },
  ],
  admin: [
    { href: "/dashboard/admin", label: t("dashboard"), icon: HomeIcon },

    { href: "/dashboard/admin/doctors", label: t("doctors"), icon: UserIcon },
    {
      href: "/dashboard/admin/specializations",
      label: t("specializations"),
      icon: CogIcon,
    },
    {
      href: "/dashboard/admin/hospitals",
      label: t("hospitals"),
      icon: BuildingOfficeIcon,
    },
    { href: "/dashboard/admin/profile", label: t("profile"), icon: User2Icon },
    { href: "/dashboard/admin/settings", label: t("settings"), icon: CogIcon },
  ],
});

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const { isPageReloading, isInitialLoad } = useLoading();

  // Disable animations during page reload for better UX
  const shouldAnimate = !isPageReloading;

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [userRole, setUserRole] = useState("patient");
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");
  const [userData, setUserData] = useState(null);
  const [profileImage, setProfileImage] = useState(null);

  // Extract role from URL path
  const extractRoleFromPath = (path) => {
    const segments = path.split("/");
    if (segments.length >= 3 && segments[1] === "dashboard") {
      return segments[2];
    }
    return "patient";
  };

  // Fetch user profile data
  const fetchUserProfile = useCallback(
    async (showLoader = false) => {
      try {
        if (showLoader) {
          NProgress.start();
        }

        const response = await fetch("/api/user/profile");

        if (response.ok) {
          const data = await response.json();
          setUserData(data);

          // Set user information
          setUserRole(data.auth.role);
          setUserEmail(data.auth.email);

          // Set user name based on profile data
          if (data.profile) {
            if (data.profile.firstName && data.profile.lastName) {
              setUserName(`${data.profile.firstName} ${data.profile.lastName}`);
            } else if (data.profile.firstName) {
              setUserName(data.profile.firstName);
            }

            // Set profile image
            if (data.profile.profileImage) {
              setProfileImage(data.profile.profileImage);
            } else {
              setProfileImage(null);
            }
          }

          // Store user data in localStorage for quick access
          localStorage.setItem(
            "userData",
            JSON.stringify({
              role: data.auth.role,
              email: data.auth.email,
              name: userName,
              profile: data.profile,
              profileImage: data.profile?.profileImage,
            })
          );
        }
      } catch (error) {
        console.error("Failed to fetch user profile:", error);
      } finally {
        if (showLoader) {
          NProgress.done();
        }
      }
    },
    [userName]
  );

  useEffect(() => {
    // Extract role from URL
    const roleFromPath = extractRoleFromPath(pathname);
    setUserRole(roleFromPath);

    // Update active page based on current path
    const sidebarLinks = getSidebarLinks(t);
    const currentLink = sidebarLinks[roleFromPath]?.find(
      (link) => pathname === link.href
    );
    if (currentLink) {
      setActivePage(currentLink.label);
    }

    // Check if we have user data in localStorage
    const storedUserData = localStorage.getItem("userData");
    if (storedUserData) {
      const parsedData = JSON.parse(storedUserData);
      setUserRole(parsedData.role || roleFromPath);
      setUserEmail(parsedData.email || "");
      setUserName(parsedData.name || "");
      setProfileImage(parsedData.profileImage || null);
    }
  }, [pathname, t]);

  // Separate useEffect for initial user profile fetch
  useEffect(() => {
    // Only fetch user profile on initial load if we don't have cached data
    const storedUserData = localStorage.getItem("userData");
    if (!storedUserData) {
      fetchUserProfile(true); // Show loader only on initial load
    } else {
      // Just fetch silently to keep data fresh
      fetchUserProfile(false);
    }
  }, [fetchUserProfile]);

  // Listen for profile updates from other components
  useEffect(() => {
    const handleProfileUpdate = () => {
      fetchUserProfile(false);
    };

    // Listen for custom event when profile is updated
    window.addEventListener("profileUpdated", handleProfileUpdate);

    return () => {
      window.removeEventListener("profileUpdated", handleProfileUpdate);
    };
  }, [fetchUserProfile]);

  const handleLogout = async () => {
    try {
      NProgress.start();

      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (response.ok) {
        // Clear user data from localStorage
        localStorage.removeItem("userData");
        localStorage.removeItem("token");

        // Redirect to login page
        router.push("/login");
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      NProgress.done();
    }
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  // Loading state is now handled by top loader

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-white/60 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.div
        initial={false}
        animate={{
          width: sidebarCollapsed ? 80 : 256,
        }}
        transition={
          shouldAnimate
            ? {
                duration: 0.3,
                ease: "easeInOut",
              }
            : { duration: 0 }
        }
        className={`
        fixed inset-y-0 left-0 z-50 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out
        lg:relative lg:translate-x-0 lg:flex-shrink-0
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Link
              href="/dashboard"
              className="flex items-center space-x-2 group relative"
            >
              <div className="w-8 h-8 relative flex-shrink-0">
                <Image
                  src="/assets/icon.png"
                  alt="Health Sathi Icon"
                  fill
                  className="object-contain"
                />
              </div>
              {shouldAnimate ? (
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="font-bold text-[#1b3975] whitespace-nowrap overflow-hidden"
                    >
                      {t("appName")}
                    </motion.span>
                  )}
                </AnimatePresence>
              ) : (
                !sidebarCollapsed && (
                  <span className="font-bold text-[#1b3975] whitespace-nowrap overflow-hidden">
                    {t("appName")}
                  </span>
                )
              )}

              {/* Tooltip for collapsed state */}
              {sidebarCollapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                  {t("appName")}
                </div>
              )}
            </Link>
          </div>

          <div className="flex items-center space-x-2">
            {/* Desktop collapse toggle */}
            <button
              className="hidden lg:block p-1 text-gray-500 hover:text-gray-700 rounded-md hover:bg-gray-100"
              onClick={toggleSidebar}
            >
              {sidebarCollapsed ? (
                <ChevronRightIcon className="h-4 w-4" />
              ) : (
                <ChevronLeftIcon className="h-4 w-4" />
              )}
            </button>

            {/* Mobile close button */}
            <button
              className="lg:hidden text-gray-500 hover:text-gray-700"
              onClick={() => setSidebarOpen(false)}
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-4 py-6">
          <nav className="space-y-1">
            {getSidebarLinks(t)[userRole]?.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <motion.div
                  key={link.href}
                  whileHover={shouldAnimate ? { scale: 1.02 } : {}}
                  whileTap={shouldAnimate ? { scale: 0.98 } : {}}
                >
                  <Link
                    href={link.href}
                    className={`flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors group relative ${
                      isActive
                        ? "bg-[#1b3975]/10 text-[#1b3975] font-medium"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                    onClick={() => {
                      setSidebarOpen(false);
                      setActivePage(link.label);
                    }}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    {shouldAnimate ? (
                      <AnimatePresence>
                        {!sidebarCollapsed && (
                          <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                            className="ml-3 whitespace-nowrap"
                          >
                            {link.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    ) : (
                      !sidebarCollapsed && (
                        <span className="ml-3 whitespace-nowrap">
                          {link.label}
                        </span>
                      )
                    )}

                    {/* Tooltip for collapsed state */}
                    {sidebarCollapsed && (
                      <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                        {link.label}
                      </div>
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </nav>
        </div>

        {/* Logout Button */}
        <div className="absolute bottom-0 w-full p-4 border-t border-gray-200">
          <motion.div
            whileHover={shouldAnimate ? { scale: 1.02 } : {}}
            whileTap={shouldAnimate ? { scale: 0.98 } : {}}
          >
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded-lg transition-colors group relative"
            >
              <ArrowLeftOnRectangleIcon className="h-5 w-5 flex-shrink-0" />
              {shouldAnimate ? (
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2 }}
                      className="ml-3 whitespace-nowrap"
                    >
                      {t("logout")}
                    </motion.span>
                  )}
                </AnimatePresence>
              ) : (
                !sidebarCollapsed && (
                  <span className="ml-3 whitespace-nowrap">{t("logout")}</span>
                )
              )}

              {/* Tooltip for collapsed state */}
              {sidebarCollapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                  {t("logout")}
                </div>
              )}
            </button>
          </motion.div>
        </div>
      </motion.div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top navbar */}
        <header className="bg-white border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <button
                className="lg:hidden mr-4 text-gray-500 hover:text-gray-700"
                onClick={() => setSidebarOpen(true)}
              >
                <Bars3Icon className="h-6 w-6" />
              </button>
              <motion.h1
                className="text-xl font-semibold text-gray-900"
                initial={false}
                animate={{
                  opacity: 1,
                }}
                transition={shouldAnimate ? { duration: 0.2 } : { duration: 0 }}
              >
                {activePage}
              </motion.h1>
            </div>

            <div className="flex items-center space-x-4">
              <LanguageSelector className="hidden md:flex" />
              <motion.button
                className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
                whileHover={shouldAnimate ? { scale: 1.05 } : {}}
                whileTap={shouldAnimate ? { scale: 0.95 } : {}}
              >
                <BellIcon className="h-5 w-5" />
              </motion.button>
              <div className="hidden md:flex flex-col text-right">
                <span className="text-sm font-medium text-gray-900">
                  {userName || userEmail}
                </span>
                <span className="text-xs text-gray-500 capitalize">
                  {userRole}
                </span>
              </div>
              <motion.div
                className="w-10 h-10 bg-[#1b3975]/10 rounded-full flex items-center justify-center overflow-hidden"
                whileHover={shouldAnimate ? { scale: 1.05 } : {}}
                whileTap={shouldAnimate ? { scale: 0.95 } : {}}
              >
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt="Profile"
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <UserIcon className="h-5 w-5 text-[#1b3975]" />
                )}
              </motion.div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-gray-50">
          <motion.div
            className="max-w-7xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={shouldAnimate ? { duration: 0.3 } : { duration: 0 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
