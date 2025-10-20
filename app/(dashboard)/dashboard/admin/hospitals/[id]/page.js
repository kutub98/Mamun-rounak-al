"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import HospitalForm from "@/components/HospitalForm";
import HospitalDetails from "@/components/HospitalDetails";

export default function HospitalDetailsPage() {
  const { t } = useLanguage();
  const params = useParams();
  const router = useRouter();
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [specializations, setSpecializations] = useState([]);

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
        router.push("/dashboard/admin/hospitals");
      }
    } catch (error) {
      console.error("Error fetching hospital details:", error);
      toast.error("Error fetching hospital details");
      router.push("/dashboard/admin/hospitals");
    } finally {
      setLoading(false);
    }
  };

  // Fetch specializations for edit form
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
    if (params.id) {
      fetchHospitalDetails();
      fetchSpecializations();
    }
  }, [params.id]);

  // Handle hospital saved callback
  const handleHospitalSaved = async () => {
    await fetchHospitalDetails();
    setShowForm(false);
  };

  // Handle delete
  const handleDelete = async () => {
    if (!confirm(t("confirmDeleteHospital"))) return;

    try {
      const response = await fetch(`/api/hospitals/${params.id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        toast.success(t("hospitalDeleted"));
        router.push("/dashboard/admin/hospitals");
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error deleting hospital:", error);
      toast.error("Error deleting hospital");
    }
  };

  // Show loading state while fetching data
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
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
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">{t("hospitalNotFound")}</p>
          <Button
            onClick={() => router.push("/dashboard/admin/hospitals")}
            className="mt-4"
          >
            {t("backToHospitals")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <div className="flex items-center">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push("/dashboard/admin/hospitals")}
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
        showActions={true}
        onEdit={() => setShowForm(true)}
        onDelete={handleDelete}
        onImageUpload={() =>
          router.push(
            `/dashboard/admin/hospitals/images?hospitalId=${hospital._id}`
          )
        }
        onImageDelete={async (imageType, imageIndex) => {
          try {
            const params = new URLSearchParams({
              hospitalId: hospital._id,
              imageType,
            });
            if (imageIndex !== undefined) {
              params.append("imageIndex", imageIndex);
            }

            const response = await fetch(`/api/hospitals/images?${params}`, {
              method: "DELETE",
            });

            const result = await response.json();

            if (result.success) {
              toast.success("Image deleted successfully");
              await fetchHospitalDetails();
            } else {
              toast.error(result.error);
            }
          } catch (error) {
            console.error("Error deleting image:", error);
            toast.error("Error deleting image");
          }
        }}
      />

      {/* Hospital Form Modal */}
      <HospitalForm
        showForm={showForm}
        setShowForm={setShowForm}
        editingHospital={hospital}
        setEditingHospital={() => {}}
        onHospitalSaved={handleHospitalSaved}
        specializations={specializations}
      />
    </div>
  );
}
