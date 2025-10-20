import mongoose from "mongoose";
import connectDB from "../lib/mongodb.js";
import Specialization from "../models/specializationModel.js";

const specializations = [
  // Main Categories
  {
    name: {
      en: "Internal Medicine",
      bn: "অভ্যন্তরীণ চিকিৎসা",
      alias: ["General Medicine", "Medicine"],
    },
    description: {
      en: "Diagnosis and treatment of adult diseases",
      bn: "প্রাপ্তবয়স্ক রোগের নির্ণয় ও চিকিৎসা",
    },
    icon: "stethoscope",
    is_active: true,
  },
  {
    name: {
      en: "Surgery",
      bn: "সার্জারি",
      alias: ["General Surgery"],
    },
    description: {
      en: "Surgical treatment of diseases and injuries",
      bn: "রোগ ও আঘাতের অস্ত্রোপচার",
    },
    icon: "scalpel",
    is_active: true,
  },
  {
    name: {
      en: "Pediatrics",
      bn: "শিশু চিকিৎসা",
      alias: ["Child Medicine"],
    },
    description: {
      en: "Medical care for infants, children, and adolescents",
      bn: "শিশু, কিশোর ও কিশোরীদের চিকিৎসা",
    },
    icon: "baby",
    is_active: true,
  },
  {
    name: {
      en: "Gynecology & Obstetrics",
      bn: "স্ত্রীরোগ ও প্রসূতি",
      alias: ["Gynae", "OB-GYN"],
    },
    description: {
      en: "Women's health, pregnancy, and childbirth",
      bn: "নারী স্বাস্থ্য, গর্ভাবস্থা ও প্রসব",
    },
    icon: "pregnant",
    is_active: true,
  },
  {
    name: {
      en: "Cardiology",
      bn: "হৃদরোগ",
      alias: ["Heart Disease"],
    },
    description: {
      en: "Heart and cardiovascular system diseases",
      bn: "হৃদযন্ত্র ও রক্তনালীর রোগ",
    },
    icon: "heart",
    is_active: true,
  },
  {
    name: {
      en: "Neurology",
      bn: "স্নায়ুরোগ",
      alias: ["Brain Disease"],
    },
    description: {
      en: "Nervous system disorders",
      bn: "স্নায়ুতন্ত্রের রোগ",
    },
    icon: "brain",
    is_active: true,
  },
  {
    name: {
      en: "Orthopedics",
      bn: "অস্থি ও জোড়ারোগ",
      alias: ["Bone & Joint"],
    },
    description: {
      en: "Bone, joint, and muscle disorders",
      bn: "হাড়, জোড়া ও পেশির রোগ",
    },
    icon: "bone",
    is_active: true,
  },
  {
    name: {
      en: "Dermatology",
      bn: "চর্মরোগ",
      alias: ["Skin Disease"],
    },
    description: {
      en: "Skin, hair, and nail disorders",
      bn: "চর্ম, চুল ও নখের রোগ",
    },
    icon: "skin",
    is_active: true,
  },
  {
    name: {
      en: "Ophthalmology",
      bn: "চক্ষুরোগ",
      alias: ["Eye Disease"],
    },
    description: {
      en: "Eye and vision disorders",
      bn: "চোখ ও দৃষ্টির রোগ",
    },
    icon: "eye",
    is_active: true,
  },
  {
    name: {
      en: "ENT (Ear, Nose, Throat)",
      bn: "কান, নাক, গলা",
      alias: ["Otolaryngology"],
    },
    description: {
      en: "Ear, nose, throat, and head-neck disorders",
      bn: "কান, নাক, গলা ও মাথা-ঘাড়ের রোগ",
    },
    icon: "ear",
    is_active: true,
  },
  {
    name: {
      en: "Psychiatry",
      bn: "মানসিক রোগ",
      alias: ["Mental Health"],
    },
    description: {
      en: "Mental health and behavioral disorders",
      bn: "মানসিক স্বাস্থ্য ও আচরণগত রোগ",
    },
    icon: "brain-mental",
    is_active: true,
  },
  {
    name: {
      en: "Urology",
      bn: "মূত্ররোগ",
      alias: ["Urinary Disease"],
    },
    description: {
      en: "Urinary tract and male reproductive system",
      bn: "মূত্রনালী ও পুরুষ প্রজননতন্ত্র",
    },
    icon: "kidney",
    is_active: true,
  },
  {
    name: {
      en: "Gastroenterology",
      bn: "পাচনতন্ত্রের রোগ",
      alias: ["Digestive Disease"],
    },
    description: {
      en: "Digestive system disorders",
      bn: "পাচনতন্ত্রের রোগ",
    },
    icon: "stomach",
    is_active: true,
  },
  {
    name: {
      en: "Endocrinology",
      bn: "হরমোন রোগ",
      alias: ["Hormone Disease"],
    },
    description: {
      en: "Hormone and metabolic disorders",
      bn: "হরমোন ও বিপাকীয় রোগ",
    },
    icon: "hormone",
    is_active: true,
  },
  {
    name: {
      en: "Radiology",
      bn: "রেডিওলজি",
      alias: ["Imaging"],
    },
    description: {
      en: "Medical imaging and diagnostic radiology",
      bn: "চিকিৎসা ইমেজিং ও ডায়াগনস্টিক রেডিওলজি",
    },
    icon: "x-ray",
    is_active: true,
  },
  {
    name: {
      en: "Anesthesiology",
      bn: "অ্যানেসথেসিওলজি",
      alias: ["Anesthesia"],
    },
    description: {
      en: "Anesthesia and pain management",
      bn: "অ্যানেসথেসিয়া ও ব্যথা ব্যবস্থাপনা",
    },
    icon: "anesthesia",
    is_active: true,
  },
  {
    name: {
      en: "Emergency Medicine",
      bn: "জরুরি চিকিৎসা",
      alias: ["Emergency"],
    },
    description: {
      en: "Emergency and critical care medicine",
      bn: "জরুরি ও গুরুতর চিকিৎসা",
    },
    icon: "emergency",
    is_active: true,
  },
  {
    name: {
      en: "Pathology",
      bn: "প্যাথলজি",
      alias: ["Lab Medicine"],
    },
    description: {
      en: "Disease diagnosis through laboratory analysis",
      bn: "ল্যাবরেটরি বিশ্লেষণের মাধ্যমে রোগ নির্ণয়",
    },
    icon: "microscope",
    is_active: true,
  },
  {
    name: {
      en: "Oncology",
      bn: "ক্যান্সার চিকিৎসা",
      alias: ["Cancer Treatment"],
    },
    description: {
      en: "Cancer diagnosis and treatment",
      bn: "ক্যান্সার নির্ণয় ও চিকিৎসা",
    },
    icon: "cancer",
    is_active: true,
  },
  {
    name: {
      en: "Nephrology",
      bn: "কিডনি রোগ",
      alias: ["Kidney Disease"],
    },
    description: {
      en: "Kidney and urinary system disorders",
      bn: "কিডনি ও মূত্রনালীর রোগ",
    },
    icon: "kidney",
    is_active: true,
  },
];

async function seedSpecializations() {
  try {
    await connectDB();
    console.log("Connected to MongoDB");

    // Clear existing specializations
    await Specialization.deleteMany({});
    console.log("Cleared existing specializations");

    // Insert new specializations
    const insertedSpecializations = await Specialization.insertMany(
      specializations
    );
    console.log(`Inserted ${insertedSpecializations.length} specializations`);

    console.log("Specialization seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding specializations:", error);
    process.exit(1);
  }
}

seedSpecializations();
