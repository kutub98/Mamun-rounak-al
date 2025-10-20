import mongoose from "mongoose";
import connectDB from "../lib/mongodb.js";
import Hospital from "../models/hospitalModel.js";
import Specialization from "../models/specializationModel.js";

const hospitals = [
  {
    name: {
      en: "Dhaka Medical College Hospital",
      bn: "ঢাকা মেডিকেল কলেজ হাসপাতাল",
    },
    type: "Government",
    address: {
      en: "Dhaka Medical College Hospital, Dhaka-1000, Bangladesh",
      bn: "ঢাকা মেডিকেল কলেজ হাসপাতাল, ঢাকা-১০০০, বাংলাদেশ",
      division: "Dhaka",
      district: "Dhaka",
      upazila: "Dhaka Sadar",
      union: "Dhaka Sadar",
    },
    location: {
      type: "Point",
      coordinates: [90.4125, 23.8103], // Dhaka coordinates
    },
    contact: {
      phone: "+8801712345678",
      email: "info@dmch.gov.bd",
      emergency: "+8801712345679",
    },
    facilities: [
      "Emergency Services",
      "ICU",
      "Laboratory",
      "Pharmacy",
      "Blood Bank",
      "Ambulance Service",
    ],
    bed_info: {
      total: 2000,
      available: 1500,
    },
    is_active: true,
  },
  {
    name: {
      en: "Bangabandhu Sheikh Mujib Medical University",
      bn: "বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয়",
    },
    type: "Government",
    address: {
      en: "Shahbag, Dhaka-1000, Bangladesh",
      bn: "শাহবাগ, ঢাকা-১০০০, বাংলাদেশ",
      division: "Dhaka",
      district: "Dhaka",
      upazila: "Dhaka Sadar",
      union: "Dhaka Sadar",
    },
    location: {
      type: "Point",
      coordinates: [90.3995, 23.737],
    },
    contact: {
      phone: "+8801712345680",
      email: "info@bsmmu.edu.bd",
      emergency: "+8801712345681",
    },
    facilities: [
      "Emergency Services",
      "ICU",
      "CCU",
      "Laboratory",
      "Pharmacy",
      "Blood Bank",
      "Ambulance Service",
      "Radiology",
    ],
    bed_info: {
      total: 1200,
      available: 800,
    },
    is_active: true,
  },
  {
    name: {
      en: "Chittagong Medical College Hospital",
      bn: "চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল",
    },
    type: "Government",
    address: {
      en: "Chittagong Medical College Hospital, Chittagong-4000, Bangladesh",
      bn: "চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল, চট্টগ্রাম-৪০০০, বাংলাদেশ",
      division: "Chittagong",
      district: "Chittagong",
      upazila: "Chittagong Sadar",
      union: "Chittagong Sadar",
    },
    location: {
      type: "Point",
      coordinates: [91.8312, 22.3569],
    },
    contact: {
      phone: "+8801712345682",
      email: "info@cmch.gov.bd",
      emergency: "+8801712345683",
    },
    facilities: [
      "Emergency Services",
      "ICU",
      "Laboratory",
      "Pharmacy",
      "Blood Bank",
      "Ambulance Service",
    ],
    bed_info: {
      total: 800,
      available: 500,
    },
    is_active: true,
  },
  {
    name: {
      en: "Rajshahi Medical College Hospital",
      bn: "রাজশাহী মেডিকেল কলেজ হাসপাতাল",
    },
    type: "Government",
    address: {
      en: "Rajshahi Medical College Hospital, Rajshahi-6000, Bangladesh",
      bn: "রাজশাহী মেডিকেল কলেজ হাসপাতাল, রাজশাহী-৬০০০, বাংলাদেশ",
      division: "Rajshahi",
      district: "Rajshahi",
      upazila: "Rajshahi Sadar",
      union: "Rajshahi Sadar",
    },
    location: {
      type: "Point",
      coordinates: [88.6036, 24.3745],
    },
    contact: {
      phone: "+8801712345684",
      email: "info@rmch.gov.bd",
      emergency: "+8801712345685",
    },
    facilities: [
      "Emergency Services",
      "ICU",
      "Laboratory",
      "Pharmacy",
      "Blood Bank",
      "Ambulance Service",
    ],
    bed_info: {
      total: 600,
      available: 400,
    },
    is_active: true,
  },
  {
    name: {
      en: "Khulna Medical College Hospital",
      bn: "খুলনা মেডিকেল কলেজ হাসপাতাল",
    },
    type: "Government",
    address: {
      en: "Khulna Medical College Hospital, Khulna-9000, Bangladesh",
      bn: "খুলনা মেডিকেল কলেজ হাসপাতাল, খুলনা-৯০০০, বাংলাদেশ",
      division: "Khulna",
      district: "Khulna",
      upazila: "Khulna Sadar",
      union: "Khulna Sadar",
    },
    location: {
      type: "Point",
      coordinates: [89.5403, 22.8088],
    },
    contact: {
      phone: "+8801712345686",
      email: "info@kmch.gov.bd",
      emergency: "+8801712345687",
    },
    facilities: [
      "Emergency Services",
      "ICU",
      "Laboratory",
      "Pharmacy",
      "Blood Bank",
      "Ambulance Service",
    ],
    bed_info: {
      total: 500,
      available: 300,
    },
    is_active: true,
  },
  {
    name: {
      en: "Square Hospital",
      bn: "স্কয়ার হাসপাতাল",
    },
    type: "Private",
    address: {
      en: "18/F, Bir Uttam Qazi Nuruzzaman Sarak, West Panthapath, Dhaka-1205, Bangladesh",
      bn: "১৮/এফ, বীর উত্তম কাজী নুরুজ্জামান সড়ক, পশ্চিম পান্থপথ, ঢাকা-১২০৫, বাংলাদেশ",
      division: "Dhaka",
      district: "Dhaka",
      upazila: "Dhaka Sadar",
      union: "Dhaka Sadar",
    },
    location: {
      type: "Point",
      coordinates: [90.3844, 23.7507],
    },
    contact: {
      phone: "+8801712345688",
      email: "info@squarehospital.com",
      emergency: "+8801712345689",
    },
    facilities: [
      "Emergency Services",
      "ICU",
      "CCU",
      "Laboratory",
      "Pharmacy",
      "Blood Bank",
      "Ambulance Service",
      "Radiology",
      "Cardiology",
      "Neurology",
    ],
    bed_info: {
      total: 400,
      available: 250,
    },
    is_active: true,
  },
  {
    name: {
      en: "Apollo Hospitals Dhaka",
      bn: "অ্যাপোলো হাসপাতাল ঢাকা",
    },
    type: "Private",
    address: {
      en: "Plot 81, Block E, Bashundhara R/A, Dhaka-1229, Bangladesh",
      bn: "প্লট ৮১, ব্লক ই, বসুন্ধরা আবাসিক এলাকা, ঢাকা-১২২৯, বাংলাদেশ",
      division: "Dhaka",
      district: "Dhaka",
      upazila: "Dhaka Sadar",
      union: "Dhaka Sadar",
    },
    location: {
      type: "Point",
      coordinates: [90.4252, 23.8103],
    },
    contact: {
      phone: "+8801712345690",
      email: "info@apollodhaka.com",
      emergency: "+8801712345691",
    },
    facilities: [
      "Emergency Services",
      "ICU",
      "CCU",
      "Laboratory",
      "Pharmacy",
      "Blood Bank",
      "Ambulance Service",
      "Radiology",
      "Cardiology",
      "Neurology",
      "Oncology",
    ],
    bed_info: {
      total: 350,
      available: 200,
    },
    is_active: true,
  },
  {
    name: {
      en: "United Hospital",
      bn: "ইউনাইটেড হাসপাতাল",
    },
    type: "Private",
    address: {
      en: "Plot 15, Road 71, Gulshan, Dhaka-1212, Bangladesh",
      bn: "প্লট ১৫, রোড ৭১, গুলশান, ঢাকা-১২১২, বাংলাদেশ",
      division: "Dhaka",
      district: "Dhaka",
      upazila: "Dhaka Sadar",
      union: "Dhaka Sadar",
    },
    location: {
      type: "Point",
      coordinates: [90.4158, 23.7941],
    },
    contact: {
      phone: "+8801712345692",
      email: "info@unitedhospital.com",
      emergency: "+8801712345693",
    },
    facilities: [
      "Emergency Services",
      "ICU",
      "CCU",
      "Laboratory",
      "Pharmacy",
      "Blood Bank",
      "Ambulance Service",
      "Radiology",
      "Cardiology",
      "Neurology",
      "Oncology",
      "Pediatrics",
    ],
    bed_info: {
      total: 300,
      available: 180,
    },
    is_active: true,
  },
  {
    name: {
      en: "National Heart Foundation Hospital",
      bn: "ন্যাশনাল হার্ট ফাউন্ডেশন হাসপাতাল",
    },
    type: "Specialized",
    address: {
      en: "National Heart Foundation Hospital, Mirpur, Dhaka-1216, Bangladesh",
      bn: "ন্যাশনাল হার্ট ফাউন্ডেশন হাসপাতাল, মিরপুর, ঢাকা-১২১৬, বাংলাদেশ",
      division: "Dhaka",
      district: "Dhaka",
      upazila: "Dhaka Sadar",
      union: "Dhaka Sadar",
    },
    location: {
      type: "Point",
      coordinates: [90.3654, 23.8103],
    },
    contact: {
      phone: "+8801712345694",
      email: "info@nhfh.org.bd",
      emergency: "+8801712345695",
    },
    facilities: [
      "Emergency Services",
      "ICU",
      "CCU",
      "Laboratory",
      "Pharmacy",
      "Blood Bank",
      "Ambulance Service",
      "Cardiology",
      "Cardiac Surgery",
      "Interventional Cardiology",
    ],
    bed_info: {
      total: 200,
      available: 120,
    },
    is_active: true,
  },
  {
    name: {
      en: "National Institute of Mental Health",
      bn: "জাতীয় মানসিক স্বাস্থ্য ইনস্টিটিউট",
    },
    type: "Specialized",
    address: {
      en: "National Institute of Mental Health, Sher-e-Bangla Nagar, Dhaka-1207, Bangladesh",
      bn: "জাতীয় মানসিক স্বাস্থ্য ইনস্টিটিউট, শের-ই-বাংলা নগর, ঢাকা-১২০৭, বাংলাদেশ",
      division: "Dhaka",
      district: "Dhaka",
      upazila: "Dhaka Sadar",
      union: "Dhaka Sadar",
    },
    location: {
      type: "Point",
      coordinates: [90.3708, 23.7772],
    },
    contact: {
      phone: "+8801712345696",
      email: "info@nimh.gov.bd",
      emergency: "+8801712345697",
    },
    facilities: [
      "Emergency Services",
      "ICU",
      "Laboratory",
      "Pharmacy",
      "Blood Bank",
      "Ambulance Service",
      "Psychiatry",
      "Psychology",
      "Mental Health Counseling",
    ],
    bed_info: {
      total: 150,
      available: 100,
    },
    is_active: true,
  },
];

async function seedHospitals() {
  try {
    await connectDB();
    console.log("Connected to MongoDB");

    // Get some specializations to assign to hospitals
    const specializations = await Specialization.find({
      is_active: true,
    }).limit(10);

    if (specializations.length === 0) {
      console.log(
        "No specializations found. Please run seedSpecializations.js first."
      );
      process.exit(1);
    }

    // Clear existing hospitals
    await Hospital.deleteMany({});
    console.log("Cleared existing hospitals");

    // Assign specializations to hospitals
    const hospitalsWithSpecializations = hospitals.map((hospital, index) => {
      // Assign 2-4 random specializations to each hospital
      const numSpecializations = Math.floor(Math.random() * 3) + 2; // 2-4 specializations
      const hospitalSpecializations = [];

      for (let i = 0; i < numSpecializations; i++) {
        const randomSpec =
          specializations[Math.floor(Math.random() * specializations.length)];
        if (
          !hospitalSpecializations.find(
            (spec) => spec.toString() === randomSpec._id.toString()
          )
        ) {
          hospitalSpecializations.push(randomSpec._id);
        }
      }

      return {
        ...hospital,
        specializations: hospitalSpecializations,
      };
    });

    // Insert new hospitals
    const insertedHospitals = await Hospital.insertMany(
      hospitalsWithSpecializations
    );
    console.log(`Inserted ${insertedHospitals.length} hospitals`);

    // Display inserted hospitals
    console.log("\nInserted Hospitals:");
    insertedHospitals.forEach((hospital, index) => {
      console.log(
        `${index + 1}. ${hospital.name.en} (${hospital.type}) - ${
          hospital.address.division
        }`
      );
    });

    console.log("\nHospital seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding hospitals:", error);
    process.exit(1);
  }
}

seedHospitals();
