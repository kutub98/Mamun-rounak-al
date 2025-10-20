"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import HospitalDetails from "@/components/HospitalDetails";

export default function PublicHospitalDetailsPage() {
  const { t } = useLanguage();
  const params = useParams();
  const router = useRouter();
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch hospital details
  const fetchHospitalDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/hospitals/${params.id}`);
      const result = await response.json();

      if (result.success) {
        setHospital(result.data);
      } else {
        toast.error(result.error || "Failed to fetch hospital details");
        router.push("/hospitals");
      }
    } catch (error) {
      console.error("Error fetching hospital details:", error);
      toast.error("Error fetching hospital details");
      router.push("/hospitals");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.id) {
      fetchHospitalDetails();
    }
  }, [params.id]);

  // Show loading state while fetching data
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1b3975] mx-auto mb-4"></div>
          <p className="text-gray-600">{t("loading")}...</p>
        </div>
      </div>
    );
  }

  // Show not found only after loading is complete and no hospital data
  if (!hospital) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">{t("hospitalNotFound")}</p>
          <Button onClick={() => router.push("/hospitals")} className="mt-4">
            {t("backToHospitals")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Back Button */}
          <div className="flex items-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/hospitals")}
              className="flex items-center"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
              {t("back")}
            </Button>
          </div>

          {/* Hospital Details Component */}
          <HospitalDetails
            hospital={hospital}
            loading={loading}
            showActions={false}
            className="bg-transparent"
          />
        </div>
      </div>
    </div>
  );
}
