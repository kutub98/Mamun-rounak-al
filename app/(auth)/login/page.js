"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSelector from "@/components/LanguageSelector";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t } = useLanguage();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(t("loginSuccessful"));
        // Save token in cookies/localStorage (optional)
        if (data.token) {
          document.cookie = `token=${data.token}; path=/;`;
        }

        // Small delay to show success message
        setTimeout(() => {
          // Redirect based on role
          switch (data.role) {
            case "patient":
              router.push("/dashboard/patient");
              break;
            case "doctor":
              router.push("/dashboard/doctor");
              break;
            case "staff":
              router.push("/dashboard/staff");
              break;
            case "admin":
              router.push("/dashboard/admin");
              break;
            default:
              setError(t("invalidRole"));
          }
        }, 1500);
      } else {
        setError(data.error || t("loginFailed"));
      }
    } catch (error) {
      setError(t("anErrorOccurred"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Language Selector - Top Right */}
      <div className="absolute top-4 right-4 z-10">
        <LanguageSelector />
      </div>

      {/* Left side with illustration */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#1b3975]/10 to-[#16A0C9]/10 items-center justify-center p-12">
        <div className="max-w-md">
          <Image
            src="/modern-medical-illustration-with-doctors--patients.jpg"
            alt="Health Sathi Login Illustration"
            width={500}
            height={500}
            className="w-full h-auto rounded-lg shadow-lg"
          />
          <div className="mt-8 text-center">
            <h3 className="text-xl font-semibold text-gray-800">
              {t("yourHealthOurPriority")}
            </h3>
            <p className="text-gray-600 mt-2">{t("accessMedicalRecords")}</p>
          </div>
        </div>
      </div>

      {/* Right side with login form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Card className="border-0 shadow-none lg:shadow-md">
            <CardHeader className="space-y-1 text-center">
              <CardTitle className="text-2xl font-bold">
                {t("signIn")}
              </CardTitle>
              <CardDescription className={"text-xl font-bold"}>
                {t("appName")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {success && (
                  <Alert
                    variant="default"
                    className="bg-green-50 text-green-800 border-green-200"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <AlertDescription>{success}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">{t("email")}</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">{t("password")}</Label>
                    <Link
                      href="/forgot-password"
                      className="text-sm text-[#1b3975] hover:underline"
                    >
                      {t("forgotPassword")}
                    </Link>
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 text-base"
                >
                  {loading ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                      {t("signingIn")}
                    </>
                  ) : (
                    t("signIn")
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center text-sm">
                <p className="text-gray-600">
                  {t("dontHaveAccount")}{" "}
                  <Link
                    href="/register"
                    className="text-[#1b3975] hover:underline font-medium"
                  >
                    {t("registerAsPatient")}
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
