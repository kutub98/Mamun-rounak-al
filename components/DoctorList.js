// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import { Card, CardContent } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
// } from "@/components/ui/dialog";
// import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import L from "leaflet";
// import {
//   ArrowBigLeftIcon,
//   ArrowBigRightIcon,
//   ArrowLeftSquare,
//   Forward,
//   Phone,
// } from "lucide-react";
// import { Input } from "./ui/input";

// // Auto-fit map bounds
// function FitBounds({ markers }) {
//   const map = useMap();
//   useEffect(() => {
//     if (!markers.length) return;
//     const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng]));
//     map.fitBounds(bounds, { padding: [50, 50] });
//   }, [markers, map]);
//   return null;
// }

// // Booking Wizard
// function BookingWizard({ doctor, onClose }) {
//   const [step, setStep] = useState(1);
//   const [form, setForm] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     date: "",
//     time: "",
//     message: "",
//   });
//   const [errors, setErrors] = useState({});

//   const handleChange = (e) =>
//     setForm({ ...form, [e.target.name]: e.target.value });

//   const validateStep = () => {
//     let tempErrors = {};
//     if (step === 1) {
//       if (!form.name.trim()) tempErrors.name = "Name required";
//       if (!form.email.trim()) tempErrors.email = "Email required";
//       if (!form.phone.trim()) tempErrors.phone = "Phone required";
//     } else if (step === 2) {
//       if (!form.date) tempErrors.date = "Date required";
//       if (!form.time) tempErrors.time = "Time required";
//     }
//     setErrors(tempErrors);
//     return Object.keys(tempErrors).length === 0;
//   };

//   const handleNext = (e) => {
//     e.preventDefault();
//     if (validateStep()) setStep(step + 1);
//   };
//   const handleBack = () => setStep(step - 1);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     alert(
//       `Appointment booked with ${doctor.name}!\n\n${JSON.stringify(
//         form,
//         null,
//         2
//       )}`
//     );
//     onClose();
//   };

//   return (
//     <form className="mt-4 flex flex-col gap-4">
//       {step === 1 && (
//         <>
//           <Input
//             type="text"
//             name="name"
//             placeholder="Your Name"
//             value={form.name}
//             onChange={handleChange}
//             className={`border rounded px-4 py-2 w-full focus:ring-2 outline-none transition ${
//               errors.name
//                 ? "border-red-500 focus:ring-red-400"
//                 : "focus:ring-blue-400"
//             }`}
//           />
//           {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
//           <Input
//             type="email"
//             name="email"
//             placeholder="Email"
//             value={form.email}
//             onChange={handleChange}
//             className={`border rounded px-4 py-2 w-full focus:ring-2 outline-none transition ${
//               errors.email
//                 ? "border-red-500 focus:ring-red-400"
//                 : "focus:ring-blue-400"
//             }`}
//           />
//           {errors.email && (
//             <p className="text-red-500 text-sm">{errors.email}</p>
//           )}
//           <Input
//             type="tel"
//             name="phone"
//             placeholder="Phone"
//             value={form.phone}
//             onChange={handleChange}
//             className={`border rounded px-4 py-2 w-full focus:ring-2 outline-none transition ${
//               errors.phone
//                 ? "border-red-500 focus:ring-red-400"
//                 : "focus:ring-blue-400"
//             }`}
//           />
//           {errors.phone && (
//             <p className="text-red-500 text-sm">{errors.phone}</p>
//           )}
//           <Button
//             type="button"
//             onClick={handleNext}
//             className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md hover:scale-105 transition"
//           >
//             Next <ArrowBigRightIcon className="h-4 w-4" />
//           </Button>
//         </>
//       )}
//       {step === 2 && (
//         <>
//           <Input
//             type="date"
//             name="date"
//             value={form.date}
//             onChange={handleChange}
//             className={`border rounded px-4 py-2 w-full focus:ring-2 outline-none transition ${
//               errors.date
//                 ? "border-red-500 focus:ring-red-400"
//                 : "focus:ring-blue-400"
//             }`}
//           />
//           {errors.date && <p className="text-red-500 text-sm">{errors.date}</p>}
//           <Input
//             type="time"
//             name="time"
//             value={form.time}
//             onChange={handleChange}
//             className={`border rounded px-4 py-2 w-full focus:ring-2 outline-none transition ${
//               errors.time
//                 ? "border-red-500 focus:ring-red-400"
//                 : "focus:ring-blue-400"
//             }`}
//           />
//           {errors.time && <p className="text-red-500 text-sm">{errors.time}</p>}
//           <textarea
//             name="message"
//             rows={3}
//             placeholder="Message / Symptoms"
//             value={form.message}
//             onChange={handleChange}
//             className="border rounded px-4 py-2 w-full focus:ring-2 focus:ring-blue-400 outline-none transition"
//           />
//           <div className="flex justify-between mt-2">
//             <Button variant="outline" onClick={handleBack}>
//               <ArrowBigLeftIcon className="h-4 w-4" />
//               Back
//             </Button>
//             <Button
//               type="button"
//               onClick={handleNext}
//               className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md hover:scale-105 transition"
//             >
//               Next <ArrowBigRightIcon className="h-4 w-4" />
//             </Button>
//           </div>
//         </>
//       )}
//       {step === 3 && (
//         <>
//           <h3 className="font-semibold text-gray-700">Confirm Appointment</h3>
//           <div className="text-gray-600 space-y-1">
//             {Object.entries(form).map(
//               ([k, v]) =>
//                 v && (
//                   <p key={k}>
//                     <strong>{k.charAt(0).toUpperCase() + k.slice(1)}:</strong>{" "}
//                     {v}
//                   </p>
//                 )
//             )}
//           </div>
//           <div className="flex justify-between mt-2">
//             <Button variant="outline" onClick={handleBack}>
//               <ArrowBigLeftIcon className="h-4 w-4" />
//               Back
//             </Button>
//             <Button
//               type="submit"
//               onClick={handleSubmit}
//               className="bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-md hover:scale-105 transition"
//             >
//               Confirm
//             </Button>
//           </div>
//         </>
//       )}
//     </form>
//   );
// }

// // Main Component
// export default function DoctorListSection({
//   title = "স্থানীয় চিকিৎসক তালিকা",
// }) {
//   const [searchArea, setSearchArea] = useState("");
//   const [searchName, setSearchName] = useState("");
//   const [searchSymptom, setSearchSymptom] = useState("");
//   const [selectedSpecialties, setSelectedSpecialties] = useState([]);
//   const [doctors, setDoctors] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [userLocation, setUserLocation] = useState({
//     lat: 22.3569,
//     lng: 91.7832,
//   });
//   const [nearbyRadiusKm, setNearbyRadiusKm] = useState(10);
//   const [selectedDoctor, setSelectedDoctor] = useState(null);
//   const [bookingDoctor, setBookingDoctor] = useState(null);
//   const [geoError, setGeoError] = useState(null);
//   const [showMap, setShowMap] = useState(true);

//   // Load doctors and detect location automatically
//   useEffect(() => {
//     const data = [
//       {
//         name: "ডাঃ বেলাল উদ্দিন ",
//         specialty: "সার্জারি",
//         village: "লোহাগাড়া মা-মণি হাসপাতাল",
//         phone: "01711-123456",
//         lat: 22.02022341893524,
//         lng: 92.10183300199658,
//         symptoms: ["জ্বর", "আন্ত্রিক ব্যথা"],
//       },
//       {
//         name: "ডাঃ শারমিন আক্তার",
//         specialty: "গাইনী ও প্রসূতি",
//         village: "সোনারগাঁও",
//         phone: "01822-987654",
//         lat: 22.36,
//         lng: 91.79,
//         symptoms: ["প্রসব-বিষয়ক", "রক্তস্রাব"],
//       },
//       {
//         name: "ডাঃ মাহমুদ হাসান",
//         specialty: "শিশু বিশেষজ্ঞ",
//         village: "তুলারামপুর",
//         phone: "01933-765432",
//         lat: 22.345,
//         lng: 91.77,
//         symptoms: ["জ্বর", "শিশু রোগ"],
//       },
//       {
//         name: "ডাঃ রুবিনা ইয়াসমিন",
//         specialty: "ত্বক ও যৌন রোগ",
//         village: "রূপগঞ্জ",
//         phone: "01744-998877",
//         lat: 22.37,
//         lng: 91.8,
//         symptoms: ["চর্মরোগ", "ফুসকুড়ি"],
//       },
//       {
//         name: "ডাঃ কামরুল হোসেন",
//         specialty: "চক্ষু বিশেষজ্ঞ",
//         village: "সাতকানিয়া",
//         phone: "01855-332211",
//         lat: 22.087,
//         lng: 92.054,
//         symptoms: ["দৃষ্টি ঝাপসা", "চোখে ব্যথা"],
//       },
//     ];
//     setDoctors(data);
//     setLoading(false);

//     // Auto detect location
//     if (navigator.geolocation) {
//       navigator.geolocation.getCurrentPosition(
//         (pos) =>
//           setUserLocation({
//             lat: pos.coords.latitude,
//             lng: pos.coords.longitude,
//           }),
//         (err) => setGeoError(err.message),
//         { enableHighAccuracy: true, timeout: 10000 }
//       );
//     }
//   }, []);

//   const haversineKm = (lat1, lon1, lat2, lon2) => {
//     const toRad = (v) => (v * Math.PI) / 180;
//     const R = 6371;
//     const dLat = toRad(lat2 - lat1);
//     const dLon = toRad(lon2 - lon1);
//     const a =
//       Math.sin(dLat / 2) ** 2 +
//       Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
//     return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//   };

//   const specialties = useMemo(
//     () => Array.from(new Set(doctors.map((d) => d.specialty))),
//     [doctors]
//   );

//   const toggleSpecialty = (s) =>
//     setSelectedSpecialties((prev) =>
//       prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
//     );

//   const filtered = useMemo(() => {
//     return doctors
//       .map((d) => ({
//         ...d,
//         distanceKm: haversineKm(
//           userLocation.lat,
//           userLocation.lng,
//           d.lat,
//           d.lng
//         ),
//       }))
//       .filter((d) => {
//         const matchArea =
//           !searchArea ||
//           d.village.toLowerCase().includes(searchArea.toLowerCase());
//         const matchName =
//           !searchName ||
//           d.name.toLowerCase().includes(searchName.toLowerCase());
//         const symptomTerm = searchSymptom.trim().toLowerCase();
//         const matchSymptom =
//           !symptomTerm ||
//           d.symptoms.some((s) => s.toLowerCase().includes(symptomTerm));
//         const matchSpecialty =
//           selectedSpecialties.length === 0 ||
//           selectedSpecialties.includes(d.specialty);
//         const matchNearby = !userLocation || d.distanceKm <= nearbyRadiusKm;
//         return (
//           matchArea &&
//           matchName &&
//           matchSymptom &&
//           matchSpecialty &&
//           matchNearby
//         );
//       })
//       .sort((a, b) => (a.distanceKm ?? 1e6) - (b.distanceKm ?? 1e6));
//   }, [
//     doctors,
//     searchArea,
//     searchName,
//     searchSymptom,
//     selectedSpecialties,
//     userLocation,
//     nearbyRadiusKm,
//   ]);

//   return (
//     <section className="max-w-7xl mx-auto my-10 p-6 bg-white rounded-3xl shadow-2xl">
//       {/* Header */}
//       <div className="text-center mb-8">
//         <h2 className="text-4xl font-extrabold text-gray-900">{title}</h2>
//         <p className="text-gray-600 mt-2 text-base md:text-lg">
//           এলাকা, ডাক্তার নাম, উপসর্গ বা বিশেষজ্ঞ নির্বাচন করে নিকটবর্তী
//           ডাক্তারদের দেখুন।
//         </p>
//       </div>

//       {/* Filters */}
//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
//         <Input
//           placeholder="এলাকা/উপজেলা"
//           value={searchArea}
//           onChange={(e) => setSearchArea(e.target.value)}
//           className="px-4 py-2 border rounded focus:ring-2 focus:ring-blue-400 outline-none"
//         />
//         <Input
//           placeholder="ডাক্তার নাম"
//           value={searchName}
//           onChange={(e) => setSearchName(e.target.value)}
//           className="px-4 py-2 border rounded focus:ring-2 focus:ring-blue-400 outline-none"
//         />
//         <Input
//           placeholder="রোগ/উপসর্গ"
//           value={searchSymptom}
//           onChange={(e) => setSearchSymptom(e.target.value)}
//           className="px-4 py-2 border rounded focus:ring-2 focus:ring-blue-400 outline-none"
//         />
//         <div className="flex flex-wrap gap-2">
//           {specialties.map((sp) => (
//             <Badge
//               key={sp}
//               variant={
//                 selectedSpecialties.includes(sp) ? "secondary" : "outline"
//               }
//               className="cursor-pointer hover:scale-105 transition-transform"
//               onClick={() => toggleSpecialty(sp)}
//             >
//               {selectedSpecialties.includes(sp) ? `✅ ${sp}` : sp}
//             </Badge>
//           ))}
//         </div>
//       </div>

//       {/* Radius & Map Toggle */}
//       <div className="flex flex-col md:flex-row items-center gap-3 mb-6 justify-between">
//         <div className="flex items-center gap-2 w-full md:w-auto">
//           <label className="text-gray-600 text-sm">রেডিয়াস (কিমি)</label>
//           <Input
//             type="number"
//             min={1}
//             value={nearbyRadiusKm}
//             onChange={(e) => setNearbyRadiusKm(Number(e.target.value))}
//             className="border rounded px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none w-20"
//           />
//         </div>
//         <Button variant="outline" onClick={() => setShowMap(!showMap)}>
//           {showMap ? "Hide Map" : "Show Map"}
//         </Button>
//       </div>

//       {/* Doctor Cards */}
//       {loading ? (
//         <p className="text-center text-gray-500 py-3 animate-pulse">
//           ⏳ তথ্য লোড হচ্ছে...
//         </p>
//       ) : filtered.length > 0 ? (
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//           {filtered.map((doc, idx) => (
//             <Card
//               key={idx}
//               className="hover:shadow-2xl transition transform hover:-translate-y-1 rounded-2xl border border-gray-100"
//             >
//               <CardContent className="p-4">
//                 <div className="flex justify-between items-start">
//                   <div>
//                     <h3 className="text-xl font-semibold text-gray-900">
//                       {doc.name}
//                     </h3>
//                     <p className="text-gray-600">
//                       {doc.specialty} — {doc.village}
//                     </p>
//                     <p className="text-gray-700 mt-1 flex items-center">
//                       {" "}
//                       <Phone className="h-4 w-4 gap-2 text-green-600" />{" "}
//                       {doc.phone}
//                     </p>
//                   </div>
//                   {doc.distanceKm != null && (
//                     <p className="text-gray-500 font-medium">
//                       {doc.distanceKm.toFixed(1)} km
//                     </p>
//                   )}
//                 </div>
//                 <div className="mt-3 flex flex-wrap gap-2">
//                   {doc.symptoms.map((s) => (
//                     <Badge key={s} variant="outline">
//                       {s}
//                     </Badge>
//                   ))}
//                 </div>
//                 <div className="mt-4 flex gap-2 flex-col sm:flex-row">
//                   <Button
//                     variant="outline"
//                     className="flex-1"
//                     onClick={() => setSelectedDoctor(doc)}
//                   >
//                     বিস্তারিত
//                   </Button>
//                   <Button
//                     variant="secondary"
//                     className="flex-1"
//                     onClick={() => setBookingDoctor(doc)}
//                   >
//                     Book Now
//                   </Button>
//                 </div>
//               </CardContent>
//             </Card>
//           ))}
//         </div>
//       ) : (
//         <p className="text-center text-gray-500 py-6">
//           কোনও ডাক্তার পাওয়া যায়নি
//         </p>
//       )}

//       {/* Doctor Details Dialog */}
//       <Dialog
//         open={!!selectedDoctor}
//         onOpenChange={() => setSelectedDoctor(null)}
//       >
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>{selectedDoctor?.name}</DialogTitle>
//             <DialogDescription>
//               <p className="text-sm mt-2 text-gray-600">
//                 বিশেষত্ব: {selectedDoctor?.specialty}
//               </p>
//               <p className="text-sm text-gray-600">
//                 এলাকা: {selectedDoctor?.village}
//               </p>
//               <p className="text-sm text-gray-700 mt-1">
//                 📞 {selectedDoctor?.phone}
//               </p>
//               {selectedDoctor?.distanceKm != null && (
//                 <p className="text-sm text-gray-600">
//                   আপথান থেকে দূরত্ব: {selectedDoctor.distanceKm.toFixed(2)} km
//                 </p>
//               )}
//               <div className="mt-3 flex flex-wrap gap-2">
//                 {selectedDoctor?.symptoms.map((s) => (
//                   <Badge key={s} variant="secondary">
//                     {s}
//                   </Badge>
//                 ))}
//               </div>
//             </DialogDescription>
//           </DialogHeader>
//         </DialogContent>
//       </Dialog>

//       {/* Booking Dialog */}
//       <Dialog
//         open={!!bookingDoctor}
//         onOpenChange={() => setBookingDoctor(null)}
//       >
//         <DialogContent className="max-w-md">
//           <DialogHeader>
//             <DialogTitle>
//               Book Appointment with {bookingDoctor?.name}
//             </DialogTitle>
//             <DialogDescription>
//               <BookingWizard
//                 doctor={bookingDoctor}
//                 onClose={() => setBookingDoctor(null)}
//               />
//             </DialogDescription>
//           </DialogHeader>
//         </DialogContent>
//       </Dialog>
//     </section>
//   );
// }

"use client";

import React, { useEffect, useMemo, useState } from "react";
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
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {
  ArrowBigLeftIcon,
  ArrowBigRightIcon,
  Check,
  Phone,
} from "lucide-react";
import { Input } from "./ui/input";
import Image from "next/image";
import doctorImg from "../public/assets/user.png";

// Auto-fit map bounds
function FitBounds({ markers }) {
  const map = useMap();
  useEffect(() => {
    if (!markers.length) return;
    const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng]));
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [markers, map]);
  return null;
}

// Booking Wizard
function BookingWizard({ doctor, onClose }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    message: "",
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const validateStep = () => {
    let tempErrors = {};
    if (step === 1) {
      if (!form.name.trim()) tempErrors.name = "Name required";
      if (!form.email.trim()) tempErrors.email = "Email required";
      if (!form.phone.trim()) tempErrors.phone = "Phone required";
    } else if (step === 2) {
      if (!form.date) tempErrors.date = "Date required";
      if (!form.time) tempErrors.time = "Time required";
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (validateStep()) setStep(step + 1);
  };
  const handleBack = () => setStep(step - 1);

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(
      `Appointment booked with ${doctor.name}!\n\n${JSON.stringify(
        form,
        null,
        2
      )}`
    );
    onClose();
  };

  return (
    <form className="mt-4 flex flex-col gap-4">
      {step === 1 && (
        <>
          <Input
            type="text"
            name="name"
            placeholder="Your Name"
            value={form.name}
            onChange={handleChange}
            className={`border rounded px-4 py-2 w-full focus:ring-2 outline-none transition ${
              errors.name
                ? "border-red-500 focus:ring-red-400"
                : "focus:ring-blue-400"
            }`}
          />
          {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
          <Input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            className={`border rounded px-4 py-2 w-full focus:ring-2 outline-none transition ${
              errors.email
                ? "border-red-500 focus:ring-red-400"
                : "focus:ring-blue-400"
            }`}
          />
          {errors.email && (
            <p className="text-red-500 text-sm">{errors.email}</p>
          )}
          <Input
            type="tel"
            name="phone"
            placeholder="Phone"
            value={form.phone}
            onChange={handleChange}
            className={`border rounded px-4 py-2 w-full focus:ring-2 outline-none transition ${
              errors.phone
                ? "border-red-500 focus:ring-red-400"
                : "focus:ring-blue-400"
            }`}
          />
          {errors.phone && (
            <p className="text-red-500 text-sm">{errors.phone}</p>
          )}
          <Button
            type="button"
            onClick={handleNext}
            className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md hover:scale-105 transition"
          >
            Next <ArrowBigRightIcon className="h-4 w-4" />
          </Button>
        </>
      )}
      {step === 2 && (
        <>
          <Input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            className={`border rounded px-4 py-2 w-full focus:ring-2 outline-none transition ${
              errors.date
                ? "border-red-500 focus:ring-red-400"
                : "focus:ring-blue-400"
            }`}
          />
          {errors.date && <p className="text-red-500 text-sm">{errors.date}</p>}
          <Input
            type="time"
            name="time"
            value={form.time}
            onChange={handleChange}
            className={`border rounded px-4 py-2 w-full focus:ring-2 outline-none transition ${
              errors.time
                ? "border-red-500 focus:ring-red-400"
                : "focus:ring-blue-400"
            }`}
          />
          {errors.time && <p className="text-red-500 text-sm">{errors.time}</p>}
          <textarea
            name="message"
            rows={3}
            placeholder="Message / Symptoms"
            value={form.message}
            onChange={handleChange}
            className="border rounded px-4 py-2 w-full focus:ring-2 focus:ring-blue-400 outline-none transition"
          />
          <div className="flex justify-between mt-2">
            <Button variant="outline" onClick={handleBack}>
              <ArrowBigLeftIcon className="h-4 w-4" />
              Back
            </Button>
            <Button
              type="button"
              onClick={handleNext}
              className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md hover:scale-105 transition"
            >
              Next <ArrowBigRightIcon className="h-4 w-4" />
            </Button>
          </div>
        </>
      )}
      {step === 3 && (
        <>
          <h3 className="font-semibold text-gray-700">Confirm Appointment</h3>
          <div className="text-gray-600 space-y-1">
            {Object.entries(form).map(
              ([k, v]) =>
                v && (
                  <p key={k}>
                    <strong>{k.charAt(0).toUpperCase() + k.slice(1)}:</strong>{" "}
                    {v}
                  </p>
                )
            )}
          </div>
          <div className="flex justify-between mt-2">
            <Button variant="outline" onClick={handleBack}>
              <ArrowBigLeftIcon className="h-4 w-4" />
              Back
            </Button>
            <Button
              type="submit"
              onClick={handleSubmit}
              className="bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-md hover:scale-105 transition"
            >
              Confirm
            </Button>
          </div>
        </>
      )}
    </form>
  );
}

// Main Component
export default function DoctorListSection({
  title = "স্থানীয় চিকিৎসক তালিকা",
}) {
  const [searchArea, setSearchArea] = useState("");
  const [searchName, setSearchName] = useState("");
  const [searchSymptom, setSearchSymptom] = useState("");
  const [selectedSpecialties, setSelectedSpecialties] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState({
    lat: 22.3569,
    lng: 91.7832,
  });
  const [nearbyRadiusKm, setNearbyRadiusKm] = useState(10);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [geoError, setGeoError] = useState(null);
  const [showMap, setShowMap] = useState(true);

  // Load doctors and detect location automatically
  useEffect(() => {
    const data = [
      {
        name: "ডাঃ বেলাল উদ্দিন",
        specialty: "সার্জারি",
        village: "লোহাগাড়া মা-মণি হাসপাতাল",
        phone: "01711-123456",
        lat: 22.02022341893524,
        lng: 92.10183300199658,
        symptoms: ["জ্বর", "আন্ত্রিক ব্যথা"],
        photo: doctorImg,
      },
      {
        name: "ডাঃ শারমিন আক্তার",
        specialty: "গাইনী ও প্রসূতি",
        village: "সোনারগাঁও",
        phone: "01822-987654",
        lat: 22.36,
        lng: 91.79,
        symptoms: ["প্রসব-বিষয়ক", "রক্তস্রাব"],
        photo: doctorImg,
      },
      {
        name: "ডাঃ মাহমুদ হাসান",
        specialty: "শিশু বিশেষজ্ঞ",
        village: "তুলারামপুর",
        phone: "01933-765432",
        lat: 22.345,
        lng: 91.77,
        symptoms: ["জ্বর", "শিশু রোগ"],
        photo: doctorImg,
      },
      {
        name: "ডাঃ রুবিনা ইয়াসমিন",
        specialty: "ত্বক ও যৌন রোগ",
        village: "রূপগঞ্জ",
        phone: "01744-998877",
        lat: 22.37,
        lng: 91.8,
        symptoms: ["চর্মরোগ", "ফুসকুড়ি"],
        photo: doctorImg,
      },
      {
        name: "ডাঃ কামরুল হোসেন",
        specialty: "চক্ষু বিশেষজ্ঞ",
        village: "সাতকানিয়া",
        phone: "01855-332211",
        lat: 22.087,
        lng: 92.054,
        symptoms: ["দৃষ্টি ঝাপসা", "চোখে ব্যথা"],
        photo: doctorImg,
      },
    ];
    setDoctors(data);
    setLoading(false);

    // Auto detect location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          setUserLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          }),
        (err) => setGeoError(err.message),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    }
  }, []);

  const haversineKm = (lat1, lon1, lat2, lon2) => {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const specialties = useMemo(
    () => Array.from(new Set(doctors.map((d) => d.specialty))),
    [doctors]
  );

  const toggleSpecialty = (s) =>
    setSelectedSpecialties((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );

  const filtered = useMemo(() => {
    return doctors
      .map((d) => ({
        ...d,
        distanceKm: haversineKm(
          userLocation.lat,
          userLocation.lng,
          d.lat,
          d.lng
        ),
      }))
      .filter((d) => {
        const matchArea =
          !searchArea ||
          d.village.toLowerCase().includes(searchArea.toLowerCase());
        const matchName =
          !searchName ||
          d.name.toLowerCase().includes(searchName.toLowerCase());
        const symptomTerm = searchSymptom.trim().toLowerCase();
        const matchSymptom =
          !symptomTerm ||
          d.symptoms.some((s) => s.toLowerCase().includes(symptomTerm));
        const matchSpecialty =
          selectedSpecialties.length === 0 ||
          selectedSpecialties.includes(d.specialty);
        const matchNearby = !userLocation || d.distanceKm <= nearbyRadiusKm;
        return (
          matchArea &&
          matchName &&
          matchSymptom &&
          matchSpecialty &&
          matchNearby
        );
      })
      .sort((a, b) => (a.distanceKm ?? 1e6) - (b.distanceKm ?? 1e6));
  }, [
    doctors,
    searchArea,
    searchName,
    searchSymptom,
    selectedSpecialties,
    userLocation,
    nearbyRadiusKm,
  ]);

  return (
    <section className="max-w-7xl mx-auto my-10 py-10 p-6 rounded shadow-lg bg-primary/5">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-4xl font-extrabold text-gray-900">{title}</h2>
        <p className="text-gray-600 mt-2 text-base md:text-lg">
          এলাকা, ডাক্তার নাম, উপসর্গ বা বিশেষজ্ঞ নির্বাচন করে নিকটবর্তী
          ডাক্তারদের দেখুন।
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Input
          placeholder="এলাকা/উপজেলা"
          value={searchArea}
          onChange={(e) => setSearchArea(e.target.value)}
          className="px-4 py-2 border rounded focus:ring-2 focus:ring-blue-400 outline-none"
        />
        <Input
          placeholder="ডাক্তার নাম"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          className="px-4 py-2 border rounded focus:ring-2 focus:ring-blue-400 outline-none"
        />
        <Input
          placeholder="রোগ/উপসর্গ"
          value={searchSymptom}
          onChange={(e) => setSearchSymptom(e.target.value)}
          className="px-4 py-2 border rounded focus:ring-2 focus:ring-blue-400 outline-none"
        />
        <div className="flex flex-wrap gap-2">
          {specialties.map((sp) => (
            <Badge
              key={sp}
              variant={
                selectedSpecialties.includes(sp) ? "secondary" : "outline"
              }
              className="cursor-pointer hover:scale-105 transition-transform"
              onClick={() => toggleSpecialty(sp)}
            >
              {selectedSpecialties.includes(sp) ? (
                <span className="flex align-items-center">
                  <Check className="h-4 w-4" /> {sp}{" "}
                </span>
              ) : (
                sp
              )}
            </Badge>
          ))}
        </div>
      </div>

      {/* Radius & Map Toggle */}
      <div className="flex flex-col md:flex-row items-center gap-3 mb-6 justify-between">
        <div className="flex items-center gap-2 w-full md:w-auto">
          <label className="text-gray-600 text-sm">রেডিয়াস (কিমি)</label>
          <Input
            type="number"
            min={1}
            value={nearbyRadiusKm}
            onChange={(e) => setNearbyRadiusKm(Number(e.target.value))}
            className="border rounded px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none w-20"
          />
        </div>
        <Button variant="outline" onClick={() => setShowMap(!showMap)}>
          {showMap ? "Hide Map" : "Show Map"}
        </Button>
      </div>

      {/* Doctor Cards */}
      {loading ? (
        <p className="text-center text-gray-500 py-3 animate-pulse">
          ⏳ তথ্য লোড হচ্ছে...
        </p>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((doc, idx) => (
            <Card
              key={idx}
              className="hover:shadow-2xl p-0 transition transform hover:-translate-y-1 rounded-2xl border border-gray-100"
            >
              <CardContent className="flex flex-col sm:flex-row gap-4 p-4 border-primary">
                {/* Doctor Info */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between text-primary">
                      <h3 className="text-xl font-semibold ">{doc.name}</h3>
                      <Image
                        src={doc.photo}
                        alt={doc.name}
                        width={56} // equals w-14
                        height={56} // equals h-14
                        className="rounded-full object-cover shadow-md border border-gray-200"
                        priority
                      />
                    </div>

                    <p className="text-gray-600">
                      {doc.specialty} — {doc.village}
                    </p>
                    <p className="text-gray-700 mt-1 flex items-center gap-1">
                      <Phone className="h-4 w-4 text-green-600" /> {doc.phone}
                    </p>
                    {doc.distanceKm != null && (
                      <p className="text-gray-500 font-medium mt-1">
                        {doc.distanceKm.toFixed(1)} km away
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {doc.symptoms.map((s) => (
                        <Badge key={s} variant="outline">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="mt-3 flex gap-2 flex-col sm:flex-row">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setSelectedDoctor(doc)}
                    >
                      বিস্তারিত
                    </Button>
                    <Button
                      variant="secondary"
                      className="flex-1"
                      onClick={() => setBookingDoctor(doc)}
                    >
                      Book Now
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500 py-6">
          কোনও ডাক্তার পাওয়া যায়নি
        </p>
      )}

      {/* Doctor Details Dialog */}
      <Dialog
        open={!!selectedDoctor}
        onOpenChange={() => setSelectedDoctor(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedDoctor?.name}</DialogTitle>
            <DialogDescription>
              <p className="text-sm mt-2 text-gray-600">
                বিশেষত্ব: {selectedDoctor?.specialty}
              </p>
              <p className="text-sm text-gray-600">
                এলাকা: {selectedDoctor?.village}
              </p>
              <p className="text-sm text-gray-700 mt-1">
                📞 {selectedDoctor?.phone}
              </p>
              {selectedDoctor?.distanceKm != null && (
                <p className="text-sm text-gray-600">
                  আপথান থেকে দূরত্ব: {selectedDoctor.distanceKm.toFixed(2)} km
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedDoctor?.symptoms.map((s) => (
                  <Badge key={s} variant="secondary">
                    {s}
                  </Badge>
                ))}
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* Booking Dialog */}
      <Dialog
        open={!!bookingDoctor}
        onOpenChange={() => setBookingDoctor(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Book Appointment with {bookingDoctor?.name}
            </DialogTitle>
            <DialogDescription>
              <BookingWizard
                doctor={bookingDoctor}
                onClose={() => setBookingDoctor(null)}
              />
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </section>
  );
}
