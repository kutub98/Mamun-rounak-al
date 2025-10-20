"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  User,
  Phone,
  MapPin,
  Calendar,
  Stethoscope,
  Building,
  Hospital,
  Component,
  Search,
} from "lucide-react";

const hospitals = [
  {
    id: 1,
    name: "মা-মণি হাসপাতাল",
    village: "লোহাগাড়া, চট্টগ্রাম",
    lat: 22.02015379562902,
    lng: 92.10159696761218,
    phone: "01711-123456",
    departments: ["মেডিসিন", "সার্জারি", "কার্ডিওলজি"],
    doctors: [
      {
        id: 1,
        name: "ডা. আমিনুল হক",
        degree: "MBBS, FCPS",
        department: "মেডিসিন",
        specialization: "Internal Medicine",
        experience: "12 years",
        availability: "সকাল ৯টা - দুপুর ২টা",
      },
      {
        id: 2,
        name: "ডা. সোহেল রানা",
        degree: "MBBS, MS",
        department: "সার্জারি",
        specialization: "General Surgery",
        experience: "8 years",
        availability: "বিকাল ৪টা - রাত ৯টা",
      },
    ],
  },
  {
    id: 2,
    name: "লোহাগাড়া জেনারেল হাসপাতাল",
    village: "লোহাগাড়া, চট্টগ্রাম",
    lat: 22.01976270436942,
    lng: 92.10014288850356,
    phone: "01822-987654",
    departments: ["গাইনী ও প্রসূতি", "শিশু"],
    doctors: [
      {
        id: 3,
        name: "ডা. লেলিনা আক্তার",
        degree: "MBBS, DGO",
        department: "গাইনী ও প্রসূতি",
        specialization: "Obstetrics & Gynecology",
        experience: "15 years",
        availability: "সকাল ১০টা - বিকাল ৪টা",
      },
      {
        id: 4,
        name: "ডা. জাহিদুল ইসলাম",
        degree: "MBBS, MD Pediatrics",
        department: "শিশু",
        specialization: "Pediatrics",
        experience: "10 years",
        availability: "সকাল ৮টা - দুপুর ১টা",
      },
    ],
  },
];

export default function HospitalSection() {
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [doctorListHospital, setDoctorListHospital] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [bookingData, setBookingData] = useState({
    name: "",
    phone: "",
    date: "",
    notes: "",
  });

  const handleBookingChange = (e) =>
    setBookingData({ ...bookingData, [e.target.name]: e.target.value });

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    // In a real app, you would send this data to your backend
    alert(
      `অ্যাপয়েন্টমেন্ট নিশ্চিত করা হয়েছে ${selectedDoctor?.name} - ${doctorListHospital?.name}`
    );
    setBookingOpen(false);
    setBookingData({ name: "", phone: "", date: "", notes: "" });
    setSelectedDoctor(null);
  };

  const handleBookAppointment = (doctor) => {
    setSelectedDoctor(doctor);
    setBookingOpen(true);
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <section className="max-w-7xl mx-auto my-16 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
          নিকটস্থ হাসপাতাল ও ডাক্তার তালিকা
        </h2>
        <p className="text-gray-600 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
          আপনার নিকটস্থ হাসপাতাল খুঁজুন, ডাক্তারদের প্রোফাইল দেখুন এবং সহজেই
          অ্যাপয়েন্টমেন্ট বুক করুন
        </p>
      </div>

      {/* Hospital Cards */}
      {/* Search Box */}
      <div className="max-w-md mx-auto mb-8">
        <div className="relative">
          <Input
            type="text"
            placeholder="হাসপাতালের নাম লিখে খুঁজুন..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
        {(() => {
          const filteredHospitals = hospitals.filter((hospital) =>
            [hospital.name, hospital.village].some((field) =>
              field.toLowerCase().includes(searchTerm.toLowerCase().trim())
            )
          );

          if (filteredHospitals.length === 0) {
            return (
              <div className="flex flex-col items-center justify-center text-center py-16 col-span-full animate-fadeIn">
                <Search className="w-10 h-10 text-gray-400 mb-3 animate-pulse" />
                <p className="text-gray-500 text-lg font-medium">
                  কোন হাসপাতাল পাওয়া যায়নি 😕
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  অনুগ্রহ করে অন্য নাম দিয়ে চেষ্টা করুন
                </p>
                <Button
                  variant="outline"
                  className="mt-4 border-gray-300 hover:bg-gray-50 transition"
                  onClick={() => setSearchTerm("")}
                >
                  সব হাসপাতাল দেখুন
                </Button>
              </div>
            );
          }

          return filteredHospitals.map((hospital) => (
            <Card
              key={hospital.id}
              className="group relative p-0 border-0 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden bg-white"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

              <div className="relative bg-gradient-to-r from-primary to-primary/70 p-6 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold mb-2">{hospital.name}</h3>
                    <div className="space-y-2">
                      <p className="flex items-center gap-2 text-blue-100">
                        <MapPin className="w-4 h-4" />
                        এলাকা: {hospital.village}
                      </p>
                      <p className="flex items-center gap-2 text-blue-100">
                        <Phone className="w-4 h-4" />
                        {hospital.phone}
                      </p>
                    </div>
                  </div>
                  <div className="bg-white/20 rounded-lg p-2">
                    <Hospital className="w-6 h-6" />
                  </div>
                </div>
              </div>

              <CardContent className="p-6 relative">
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-500 mb-2">
                    বিভাগসমূহ
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {hospital.departments.map((dept, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-0"
                      >
                        {dept}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mt-6 w-full">
                  <Button
                    variant="outline"
                    className="flex-1 min-w-[120px] justify-center border-gray-300 hover:bg-gray-50 transition-all duration-200 text-sm sm:text-base"
                    onClick={() => setSelectedHospital(hospital)}
                  >
                    বিস্তারিত দেখুন
                  </Button>

                  <Button
                    variant="secondary"
                    className="flex-1 min-w-[120px] justify-center bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-sm hover:shadow-md transition-all duration-200 text-sm sm:text-base"
                    onClick={() =>
                      window.open(
                        `https://www.google.com/maps?q=${hospital.lat},${hospital.lng}`,
                        "_blank"
                      )
                    }
                  >
                    <MapPin className="w-4 h-4 mr-2 hidden sm:inline-block" />
                    লোকেশন দেখুন
                  </Button>

                  <Button
                    className="flex-1 min-w-[120px] justify-center bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-sm hover:shadow-md transition-all duration-200 text-sm sm:text-base"
                    onClick={() => setDoctorListHospital(hospital)}
                  >
                    ডাক্তার তালিকা
                  </Button>
                </div>
              </CardContent>
            </Card>
          ));
        })()}
      </div>

      {/* Hospital Details Modal */}
      {/* Hospital Details Modal */}
      <Dialog
        open={!!selectedHospital}
        onOpenChange={() => setSelectedHospital(null)}
      >
        <DialogContent className="!max-w-6xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold text-gray-900">
                  {selectedHospital?.name}
                </DialogTitle>
                <DialogDescription className="text-gray-600 mt-1">
                  {selectedHospital?.village}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 p-6 rounded-xl bg-gradient-to-tr from-blue-50 to-blue-100 shadow hover:shadow-lg transition-transform transform hover:-translate-y-1 text-center">
              <p className="text-gray-500 font-medium">Total Beds</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">150</p>
            </div>
            <div className="flex-1 p-6 rounded-xl bg-gradient-to-tr from-green-50 to-green-100 shadow hover:shadow-lg transition-transform transform hover:-translate-y-1 text-center">
              <p className="text-gray-500 font-medium">Available Beds</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">100</p>
            </div>
            <div className="flex-1 p-6 rounded-xl bg-gradient-to-tr from-red-50 to-red-100 shadow hover:shadow-lg transition-transform transform hover:-translate-y-1 text-center">
              <p className="text-gray-500 font-medium">Occupied Beds</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">50</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            {/* Beds Info */}

            {/* Information Cards */}
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 lg:mt-0">
              {/* Basic Information */}
              <div className="p-6 rounded-xl bg-white shadow hover:shadow-lg transition-transform transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <Building className="w-6 h-6 text-blue-600 mr-2" />
                  <h4 className="text-lg font-semibold text-gray-900">
                    Basic Information
                  </h4>
                </div>
                <p>
                  <strong>Hospital Name (English):</strong> National Institute
                  of Mental Health
                </p>
                <p>
                  <strong>Hospital Name (Bengali):</strong> জাতীয় মানসিক
                  স্বাস্থ্য ইনস্টিটিউট
                </p>
                <p>
                  <strong>Hospital Type:</strong> Specialized
                </p>
                <p>
                  <strong>Status:</strong> Active
                </p>
              </div>

              {/* Address Information */}
              <div className="p-6 rounded-xl bg-white shadow hover:shadow-lg transition-transform transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <MapPin className="w-6 h-6 text-green-600 mr-2" />
                  <h4 className="text-lg font-semibold text-gray-900">
                    Address Information
                  </h4>
                </div>
                <p>
                  <strong>Address (English):</strong> National Institute of
                  Mental Health, Sher-e-Bangla Nagar, Dhaka-1207, Bangladesh
                </p>
                <p>
                  <strong>Address (Bengali):</strong> জাতীয় মানসিক স্বাস্থ্য
                  ইনস্টিটিউট, শের-ই-বাংলা নগর, ঢাকা-১২০৭, বাংলাদেশ
                </p>
                <p>
                  <strong>Division:</strong> Dhaka
                </p>
                <p>
                  <strong>District:</strong> Dhaka
                </p>
                <p>
                  <strong>Upazila:</strong> Dhaka Sadar
                </p>
                <p>
                  <strong>Union:</strong> Dhaka Sadar
                </p>
              </div>

              {/* Contact Information */}
              <div className="p-6 rounded-xl bg-white shadow hover:shadow-lg transition-transform transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <Phone className="w-6 h-6 text-red-600 mr-2" />
                  <h4 className="text-lg font-semibold text-gray-900">
                    Contact Information
                  </h4>
                </div>
                <p>
                  <strong>Phone:</strong> +8801712345696
                </p>
                <p>
                  <strong>Email:</strong> info@nimh.gov.bd
                </p>
                <p>
                  <strong>Emergency Contact:</strong> +8801712345697
                </p>
              </div>

              {/* Specializations */}
              <div className="p-6 rounded-xl bg-white shadow hover:shadow-lg transition-transform transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <Stethoscope className="w-6 h-6 text-purple-600 mr-2" />
                  <h4 className="text-lg font-semibold text-gray-900">
                    Specializations
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-blue-100 text-blue-700 border-0">
                    Psychiatry
                  </Badge>
                  <Badge className="bg-blue-100 text-blue-700 border-0">
                    Ophthalmology
                  </Badge>
                  <Badge className="bg-blue-100 text-blue-700 border-0">
                    Cardiology
                  </Badge>
                </div>
              </div>

              {/* Facilities */}
              <div className="p-6 rounded-xl bg-white shadow hover:shadow-lg transition-transform transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <Component className="w-6 h-6 text-teal-600 mr-2" />
                  <h4 className="text-lg font-semibold text-gray-900">
                    Facilities
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Emergency Services",
                    "ICU",
                    "Laboratory",
                    "Pharmacy",
                    "Blood Bank",
                    "Ambulance Service",
                    "Psychiatry",
                    "Psychology",
                    "Mental Health Counseling",
                  ].map((fac, idx) => (
                    <Badge
                      key={idx}
                      className="bg-green-100 text-green-700 border-0"
                    >
                      {fac}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Doctor List Modal */}
      <Dialog
        open={!!doctorListHospital && !bookingOpen}
        onOpenChange={() => {
          setDoctorListHospital(null);
          setSelectedDoctor(null);
        }}
        className="w-full bg-yellow-500"
      >
        <DialogContent className="!max-w-5xl w-full max-h-[90vh] overflow-y-auto">
          <div className="w-full">
            <DialogHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Stethoscope className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-bold text-gray-900">
                    ডাক্তার তালিকা
                  </DialogTitle>
                  <DialogDescription className="text-gray-600">
                    {doctorListHospital?.name} - {doctorListHospital?.village}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {doctorListHospital?.doctors.map((doctor) => (
                <Card
                  key={doctor.id}
                  className="border p-1 border-gray-200 rounded-xl hover:shadow-lg transition-all duration-300 hover:border-blue-200 overflow-hidden"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">
                          {doctor.name}
                        </h4>
                        <p className="text-blue-600 text-sm">{doctor.degree}</p>
                      </div>
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-blue-600" />
                      </div>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div>
                        <p className="text-sm text-gray-500">বিভাগ</p>
                        <p className="text-gray-900 font-medium">
                          {doctor.department}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">বিশেষজ্ঞতা</p>
                        <p className="text-gray-900 font-medium">
                          {doctor.specialization}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">অভিজ্ঞতা</p>
                        <p className="text-gray-900 font-medium">
                          {doctor.experience}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">সাক্ষাতের সময়</p>
                        <p className="text-gray-900 font-medium">
                          {doctor.availability}
                        </p>
                      </div>
                    </div>

                    <Button
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-sm hover:shadow-md transition-all"
                      onClick={() => handleBookAppointment(doctor)}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      অ্যাপয়েন্টমেন্ট বুক করুন
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Booking Modal */}
      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogContent className="">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-gray-900">
                  অ্যাপয়েন্টমেন্ট বুক করুন
                </DialogTitle>
                <DialogDescription className="text-gray-600">
                  {selectedDoctor?.name} - {doctorListHospital?.name}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form className="mt-2 space-y-4" onSubmit={handleBookingSubmit}>
            <div className="space-y-4">
              <div>
                <Label
                  htmlFor="name"
                  className="text-sm font-medium text-gray-700"
                >
                  আপনার সম্পূর্ণ নাম
                </Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  value={bookingData.name}
                  onChange={handleBookingChange}
                  className="mt-1"
                  placeholder="আপনার নাম লিখুন"
                  required
                />
              </div>

              <div>
                <Label
                  htmlFor="phone"
                  className="text-sm font-medium text-gray-700"
                >
                  মোবাইল নম্বর
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={bookingData.phone}
                  onChange={handleBookingChange}
                  className="mt-1"
                  placeholder="01XXXXXXXXX"
                  required
                />
              </div>

              <div>
                <Label
                  htmlFor="date"
                  className="text-sm font-medium text-gray-700"
                >
                  পছন্দের তারিখ
                </Label>
                <Input
                  id="date"
                  name="date"
                  type="date"
                  min={today}
                  value={bookingData.date}
                  onChange={handleBookingChange}
                  className="mt-1"
                  required
                />
              </div>

              <div>
                <Label
                  htmlFor="notes"
                  className="text-sm font-medium text-gray-700"
                >
                  অতিরিক্ত তথ্য (ঐচ্ছিক)
                </Label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={bookingData.notes}
                  onChange={handleBookingChange}
                  className="mt-1"
                  placeholder="কোন বিশেষ প্রয়োজন বা লক্ষণ সম্পর্কে জানান..."
                  rows={3}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1 border-gray-300"
                onClick={() => {
                  setBookingOpen(false);
                  setSelectedDoctor(null);
                }}
              >
                বাতিল
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-sm hover:shadow-md transition-all"
              >
                অ্যাপয়েন্টমেন্ট নিশ্চিত করুন
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
