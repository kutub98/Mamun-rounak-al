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
import {
  AlertCircle,
  CheckCircle2,
  Stethoscope,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";

export default function DoctorLogin() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loginMethod, setLoginMethod] = useState("password"); // "password" or "otp"
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    // Validate input
    if (!email && !phone) {
      setError("Please enter either email or phone number");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/doctor-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          phone,
          password: loginMethod === "password" ? password : undefined,
          otp: loginMethod === "otp" ? otp : undefined,
          loginMethod,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        if (loginMethod === "otp" && !otpSent && data.data.otpSent) {
          setOtpSent(true);
          setSuccess("OTP sent successfully! Check your phone/email.");
          toast.success("OTP sent successfully!");
        } else if (data.success && data.data.token) {
          // Store token in both localStorage and cookies
          localStorage.setItem("token", data.data.token);
          localStorage.setItem("user", JSON.stringify(data.data.user));

          // Set token in cookies for middleware
          document.cookie = `token=${data.data.token}; path=/; max-age=${
            7 * 24 * 60 * 60
          }; secure; samesite=strict`;

          setSuccess("Login successful! Redirecting...");
          toast.success("Login successful!");

          setTimeout(() => {
            router.push("/dashboard/doctor");
          }, 1500);
        }
      } else {
        setError(data.error || "Login failed. Please check your credentials.");
        toast.error(data.error || "Login failed");
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!email && !phone) {
      setError("Please enter email or phone number first");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/auth/doctor-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          phone,
          loginMethod: "otp",
        }),
      });

      const data = await response.json();

      if (response.ok && data.data.otpSent) {
        setSuccess("OTP resent successfully!");
        toast.success("OTP resent successfully!");
      } else {
        setError(data.error || "Failed to resend OTP");
        toast.error(data.error || "Failed to resend OTP");
      }
    } catch (error) {
      setError("Failed to resend OTP");
      toast.error("Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setOtpSent(false);
    setOtp("");
    setError("");
    setSuccess("");
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-blue-50 to-green-50">
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Card className="border-0 shadow-xl">
            <CardHeader className="space-y-1 text-center">
              <div className="flex justify-center">
                <div className="bg-[#1b3975] p-3 rounded-full">
                  <Stethoscope className="h-8 w-8 text-white" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">
                Doctor Login
              </CardTitle>
              <CardDescription>
                Access your medical practice dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Login Method Toggle */}
              <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod("password");
                    resetForm();
                  }}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    loginMethod === "password"
                      ? "bg-white text-[#1b3975] shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  Password
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod("otp");
                    resetForm();
                  }}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    loginMethod === "otp"
                      ? "bg-white text-[#1b3975] shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  OTP Login
                </button>
              </div>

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

                {/* Email or Phone */}
                <div className="space-y-2">
                  <Label htmlFor="email">
                    {email ? "Email" : phone ? "Phone" : "Email or Phone"}
                  </Label>
                  <div className="flex space-x-2">
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="doctor@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (e.target.value) setPhone("");
                      }}
                      className="h-11"
                    />
                    <span className="flex items-center text-gray-400">or</span>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="+880XXXXXXXXXX"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (e.target.value) setEmail("");
                      }}
                      className="h-11"
                    />
                  </div>
                </div>

                {/* Password (for password login) */}
                {loginMethod === "password" && (
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-11 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* OTP (for OTP login) */}
                {loginMethod === "otp" && otpSent && (
                  <div className="space-y-2">
                    <Label htmlFor="otp">Enter OTP</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="otp"
                        name="otp"
                        type="text"
                        placeholder="123456"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        className="h-11"
                        maxLength="6"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleResendOTP}
                        disabled={loading}
                        className="h-11 px-4"
                      >
                        Resend
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500">
                      OTP sent to your registered email/phone
                    </p>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 text-base bg-[#1b3975] hover:bg-[#148B7D]"
                >
                  {loading ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                      {loginMethod === "otp" && !otpSent
                        ? "Sending OTP..."
                        : "Signing in..."}
                    </>
                  ) : loginMethod === "otp" && !otpSent ? (
                    "Send OTP"
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-gray-600">
                  Don&apos;t have an account?{" "}
                  <Link
                    href="/register"
                    className="text-[#1b3975] hover:text-[#148B7D] font-medium"
                  >
                    Register as Doctor
                  </Link>
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  <Link
                    href="/secure-login"
                    className="text-gray-500 hover:text-gray-700"
                  >
                    Admin/Staff Login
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
