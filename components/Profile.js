"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CalendarIcon,
  CameraIcon,
  UserIcon,
  PhoneIcon,
  MailIcon,
  MapPinIcon,
  ShieldIcon,
  GraduationCapIcon,
  BriefcaseIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import Image from "next/image";

export default function Profile() {
  const { t } = useLanguage();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState("personal");
  const [formData, setFormData] = useState({});
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const getRoleSpecificFields = useCallback(
    (data) => {
      const role = data.auth?.role;
      const profile = data.profile || {};

      switch (role) {
        case "patient":
          return {
            dateOfBirth: profile.dateOfBirth
              ? new Date(profile.dateOfBirth).toISOString().split("T")[0]
              : "",
            gender: profile.gender || "",
            bloodGroup: profile.bloodGroup || "",
            allergies: profile.allergies?.join(", ") || "",
            emergencyContactName: profile.emergencyContact?.name || "",
            emergencyContactPhone: profile.emergencyContact?.phone || "",
            emergencyContactRelationship:
              profile.emergencyContact?.relationship || "",
            addressStreet: profile.address?.street || "",
            addressCity: profile.address?.city || "",
            addressState: profile.address?.state || "",
            addressZipCode: profile.address?.zipCode || "",
          };
        case "doctor":
          return {
            specialization: profile.specialization || "",
            experience: profile.experience || 0,
            consultationFee: profile.consultationFee || 0,
            bio: profile.bio || "",
            hospitalName: profile.hospital?.name || "",
            hospitalAddress: profile.hospital?.address || "",
            qualifications: profile.qualifications || [],
          };
        case "staff":
          return {
            position: profile.position || "",
            department: profile.department || "",
            permissions: profile.permissions || [],
          };
        case "admin":
          return {
            position: profile.position || t("administrator"),
            department: profile.department || t("systemAdministration"),
            bio: profile.bio || "",
          };
        default:
          return {};
      }
    },
    [t]
  );

  const fetchUserData = useCallback(async () => {
    try {
      const response = await fetch("/api/user/profile");
      if (response.ok) {
        const data = await response.json();
        setUserData(data);
        setFormData({
          firstName: data.profile?.firstName || "",
          lastName: data.profile?.lastName || "",
          phone: data.profile?.phone || "",
          email: data.auth?.email || "",
          ...getRoleSpecificFields(data),
        });
        // Set image preview
        const profileImg = data.profile?.profileImage;
        if (profileImg) {
          setImagePreview(profileImg);
        } else {
          setImagePreview(null);
        }
      }
    } catch (error) {
      console.error("Failed to fetch user data:", error);
      toast.error(t("failedToLoadProfileData"));
    } finally {
      setLoading(false);
    }
  }, [t, getRoleSpecificFields]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);

    try {
      const formDataToSend = new FormData();

      // Add basic fields
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== undefined && formData[key] !== null) {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Add profile image if selected
      if (profileImage) {
        formDataToSend.append("profileImage", profileImage);
      }

      const response = await fetch("/api/user/profile", {
        method: "PUT",
        body: formDataToSend,
      });

      const result = await response.json();

      if (response.ok) {
        toast.success(t("profileUpdatedSuccessfully"));
        // Clear the profile image state to force refresh
        setProfileImage(null);
        await fetchUserData(); // Refresh data

        // Dispatch custom event to notify other components
        window.dispatchEvent(new CustomEvent("profileUpdated"));
      } else {
        toast.error(result.error || t("failedToUpdateProfile"));
      }
    } catch (error) {
      console.error("Update error:", error);
      toast.error(t("failedToUpdateProfile"));
    } finally {
      setUpdating(false);
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "admin":
        return <ShieldIcon className="h-5 w-5" />;
      case "doctor":
        return <GraduationCapIcon className="h-5 w-5" />;
      case "staff":
        return <BriefcaseIcon className="h-5 w-5" />;
      case "patient":
        return <UserIcon className="h-5 w-5" />;
      default:
        return <UserIcon className="h-5 w-5" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800";
      case "doctor":
        return "bg-blue-100 text-blue-800";
      case "staff":
        return "bg-green-100 text-green-800";
      case "patient":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!userData) {
    return (
      <Alert>
        <AlertDescription>{t("failedToLoadProfileData")}</AlertDescription>
      </Alert>
    );
  }

  const role = userData.auth?.role;
  const profile = userData.profile || {};

  return (
    <div className="">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t("profile")}</h1>
          <p className="text-gray-600 mt-1">{t("profileManagement")}</p>
        </div>
        <Badge className={`${getRoleColor(role)} flex items-center gap-2`}>
          {getRoleIcon(role)}
          {role === "admin"
            ? t("administrator")
            : role?.charAt(0).toUpperCase() + role?.slice(1)}
        </Badge>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-1"
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="personal">{t("personalInformation")}</TabsTrigger>
          <TabsTrigger value="professional">
            {t("professionalInformation")}
          </TabsTrigger>
          <TabsTrigger value="settings">{t("accountSettings")}</TabsTrigger>
        </TabsList>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information Tab */}
          <TabsContent value="personal" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="h-5 w-5" />
                  {t("personalInformation")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Profile Image */}
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <Avatar className="h-24 w-24">
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Profile"
                          className="h-full w-full object-cover rounded-full"
                        />
                      ) : (
                        <div className="h-full w-full bg-gray-200 flex items-center justify-center">
                          <UserIcon className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                    </Avatar>
                    <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 transition-colors">
                      <CameraIcon className="h-4 w-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">
                      {profile.firstName} {profile.lastName}
                    </h3>
                    <p className="text-gray-600">{userData.auth?.email}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {t("clickCameraIconToUpdate")}
                    </p>
                  </div>
                </div>

                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">{t("firstName")}</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName || ""}
                      onChange={(e) =>
                        handleInputChange("firstName", e.target.value)
                      }
                      placeholder={t("enterFirstName")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">{t("lastName")}</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName || ""}
                      onChange={(e) =>
                        handleInputChange("lastName", e.target.value)
                      }
                      placeholder={t("enterLastName")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">{t("email")}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email || ""}
                      onChange={(e) =>
                        handleInputChange("email", e.target.value)
                      }
                      placeholder={t("enterEmail")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">{t("phone")}</Label>
                    <Input
                      id="phone"
                      value={formData.phone || ""}
                      onChange={(e) =>
                        handleInputChange("phone", e.target.value)
                      }
                      placeholder={t("enterPhoneNumber")}
                    />
                  </div>
                </div>

                {/* Role-specific personal fields */}
                {role === "patient" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="dateOfBirth">{t("dateOfBirth")}</Label>
                      <Input
                        id="dateOfBirth"
                        type="date"
                        value={formData.dateOfBirth || ""}
                        onChange={(e) =>
                          handleInputChange("dateOfBirth", e.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gender">{t("gender")}</Label>
                      <Select
                        value={formData.gender || ""}
                        onValueChange={(value) =>
                          handleInputChange("gender", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t("selectGender")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">{t("male")}</SelectItem>
                          <SelectItem value="female">{t("female")}</SelectItem>
                          <SelectItem value="other">{t("other")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bloodGroup">{t("bloodGroup")}</Label>
                      <Select
                        value={formData.bloodGroup || ""}
                        onValueChange={(value) =>
                          handleInputChange("bloodGroup", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t("selectBloodGroup")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A+">A+</SelectItem>
                          <SelectItem value="A-">A-</SelectItem>
                          <SelectItem value="B+">B+</SelectItem>
                          <SelectItem value="B-">B-</SelectItem>
                          <SelectItem value="AB+">AB+</SelectItem>
                          <SelectItem value="AB-">AB-</SelectItem>
                          <SelectItem value="O+">O+</SelectItem>
                          <SelectItem value="O-">O-</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="allergies">{t("allergies")}</Label>
                      <Input
                        id="allergies"
                        value={formData.allergies || ""}
                        onChange={(e) =>
                          handleInputChange("allergies", e.target.value)
                        }
                        placeholder={t("enterAllergies")}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Address Information for Patients */}
            {role === "patient" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPinIcon className="h-5 w-5" />
                    {t("addressInformation")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="addressStreet">
                        {t("streetAddress")}
                      </Label>
                      <Input
                        id="addressStreet"
                        value={formData.addressStreet || ""}
                        onChange={(e) =>
                          handleInputChange("addressStreet", e.target.value)
                        }
                        placeholder={t("enterStreetAddress")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="addressCity">{t("city")}</Label>
                      <Input
                        id="addressCity"
                        value={formData.addressCity || ""}
                        onChange={(e) =>
                          handleInputChange("addressCity", e.target.value)
                        }
                        placeholder={t("enterCity")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="addressState">{t("state")}</Label>
                      <Input
                        id="addressState"
                        value={formData.addressState || ""}
                        onChange={(e) =>
                          handleInputChange("addressState", e.target.value)
                        }
                        placeholder={t("enterState")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="addressZipCode">{t("zipCode")}</Label>
                      <Input
                        id="addressZipCode"
                        value={formData.addressZipCode || ""}
                        onChange={(e) =>
                          handleInputChange("addressZipCode", e.target.value)
                        }
                        placeholder={t("enterZipCode")}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Emergency Contact for Patients */}
            {role === "patient" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PhoneIcon className="h-5 w-5" />
                    {t("emergencyContact")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="emergencyContactName">
                        {t("contactName")}
                      </Label>
                      <Input
                        id="emergencyContactName"
                        value={formData.emergencyContactName || ""}
                        onChange={(e) =>
                          handleInputChange(
                            "emergencyContactName",
                            e.target.value
                          )
                        }
                        placeholder={t("enterEmergencyContactName")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="emergencyContactPhone">
                        {t("contactPhone")}
                      </Label>
                      <Input
                        id="emergencyContactPhone"
                        value={formData.emergencyContactPhone || ""}
                        onChange={(e) =>
                          handleInputChange(
                            "emergencyContactPhone",
                            e.target.value
                          )
                        }
                        placeholder={t("enterEmergencyContactPhone")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="emergencyContactRelationship">
                        {t("relationship")}
                      </Label>
                      <Input
                        id="emergencyContactRelationship"
                        value={formData.emergencyContactRelationship || ""}
                        onChange={(e) =>
                          handleInputChange(
                            "emergencyContactRelationship",
                            e.target.value
                          )
                        }
                        placeholder={t("enterRelationship")}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Professional Information Tab */}
          <TabsContent value="professional" className="space-y-6">
            {(role === "doctor" || role === "staff" || role === "admin") && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BriefcaseIcon className="h-5 w-5" />
                    {t("professionalInformation")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {role === "doctor" && (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="specialization">
                            {t("specialization")}
                          </Label>
                          <Input
                            id="specialization"
                            value={formData.specialization || ""}
                            onChange={(e) =>
                              handleInputChange(
                                "specialization",
                                e.target.value
                              )
                            }
                            placeholder={t("enterSpecialization")}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="experience">{t("experience")}</Label>
                          <Input
                            id="experience"
                            type="number"
                            value={formData.experience || ""}
                            onChange={(e) =>
                              handleInputChange("experience", e.target.value)
                            }
                            placeholder={t("enterExperience")}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="consultationFee">
                            {t("consultationFee")}
                          </Label>
                          <Input
                            id="consultationFee"
                            type="number"
                            value={formData.consultationFee || ""}
                            onChange={(e) =>
                              handleInputChange(
                                "consultationFee",
                                e.target.value
                              )
                            }
                            placeholder={t("enterConsultationFee")}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="hospitalName">
                            {t("hospitalName")}
                          </Label>
                          <Input
                            id="hospitalName"
                            value={formData.hospitalName || ""}
                            onChange={(e) =>
                              handleInputChange("hospitalName", e.target.value)
                            }
                            placeholder={t("enterHospitalName")}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="hospitalAddress">
                          {t("hospitalAddress")}
                        </Label>
                        <Input
                          id="hospitalAddress"
                          value={formData.hospitalAddress || ""}
                          onChange={(e) =>
                            handleInputChange("hospitalAddress", e.target.value)
                          }
                          placeholder={t("enterHospitalAddress")}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bio">{t("bio")}</Label>
                        <Textarea
                          id="bio"
                          value={formData.bio || ""}
                          onChange={(e) =>
                            handleInputChange("bio", e.target.value)
                          }
                          placeholder={t("tellUsAboutYourself")}
                          rows={4}
                        />
                      </div>
                    </>
                  )}

                  {(role === "staff" || role === "admin") && (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="position">{t("position")}</Label>
                          <Input
                            id="position"
                            value={formData.position || ""}
                            onChange={(e) =>
                              handleInputChange("position", e.target.value)
                            }
                            placeholder={t("enterPosition")}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="department">{t("department")}</Label>
                          <Input
                            id="department"
                            value={formData.department || ""}
                            onChange={(e) =>
                              handleInputChange("department", e.target.value)
                            }
                            placeholder={t("enterDepartment")}
                          />
                        </div>
                      </div>
                      {role === "admin" && (
                        <div className="space-y-2">
                          <Label htmlFor="bio">{t("bio")}</Label>
                          <Textarea
                            id="bio"
                            value={formData.bio || ""}
                            onChange={(e) =>
                              handleInputChange("bio", e.target.value)
                            }
                            placeholder={t("tellUsAboutYourself")}
                            rows={4}
                          />
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t("accountSettings")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">{t("emailVerification")}</h3>
                      <p className="text-sm text-gray-600">
                        {userData.auth?.isVerified
                          ? t("yourEmailIsVerified")
                          : t("pleaseVerifyEmail")}
                      </p>
                    </div>
                    <Badge
                      variant={
                        userData.auth?.isVerified ? "default" : "secondary"
                      }
                    >
                      {userData.auth?.isVerified
                        ? t("verified")
                        : t("unverified")}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">{t("accountCreated")}</h3>
                      <p className="text-sm text-gray-600">
                        {new Date(
                          userData.auth?.createdAt
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Submit Button */}
          <div className="flex justify-end">
            <Button type="submit" disabled={updating} className="min-w-[120px]">
              {updating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t("updating")}
                </>
              ) : (
                t("updateProfile")
              )}
            </Button>
          </div>
        </form>
      </Tabs>
    </div>
  );
}
