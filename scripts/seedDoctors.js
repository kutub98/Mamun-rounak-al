import connectDB from "../lib/mongodb.js";
import Doctor from "../models/doctorModel.js";
import Hospital from "../models/hospitalModel.js";
import Specialization from "../models/specializationModel.js";
import bcrypt from "bcryptjs";

const sampleDoctors = [
  {
    name: {
      en: "Dr. Ahmed Rahman",
      bn: "ডা. আহমেদ রহমান",
    },
    email: "ahmed.rahman@example.com",
    password: "password123",
    phone: "+8801712345678",
    bmdc_license: "BMDC-12345",
    qualifications: [
      {
        degree: "MBBS",
        institute: "Dhaka Medical College",
        year: 2010,
      },
      {
        degree: "FCPS",
        institute: "BCPS",
        year: 2015,
      },
    ],
    experience: 12,
    consultation_fee: 500,
    languages: ["Bengali", "English", "Hindi"],
    is_active: true,
  },
  {
    name: {
      en: "Dr. Fatima Begum",
      bn: "ডা. ফাতেমা বেগম",
    },
    email: "fatima.begum@example.com",
    password: "password123",
    phone: "+8801712345679",
    bmdc_license: "BMDC-12346",
    qualifications: [
      {
        degree: "MBBS",
        institute: "Chittagong Medical College",
        year: 2012,
      },
      {
        degree: "MD",
        institute: "BSMMU",
        year: 2018,
      },
    ],
    experience: 10,
    consultation_fee: 600,
    languages: ["Bengali", "English"],
    is_active: true,
  },
  {
    name: {
      en: "Dr. Mohammad Ali",
      bn: "ডা. মোহাম্মদ আলী",
    },
    email: "mohammad.ali@example.com",
    password: "password123",
    phone: "+8801712345680",
    bmdc_license: "BMDC-12347",
    qualifications: [
      {
        degree: "MBBS",
        institute: "Rajshahi Medical College",
        year: 2008,
      },
      {
        degree: "MS",
        institute: "DU",
        year: 2014,
      },
    ],
    experience: 14,
    consultation_fee: 700,
    languages: ["Bengali", "English", "Arabic"],
    is_active: true,
  },
  {
    name: {
      en: "Dr. Nasreen Akhtar",
      bn: "ডা. নাসরীন আক্তার",
    },
    email: "nasreen.akhtar@example.com",
    password: "password123",
    phone: "+8801712345681",
    bmdc_license: "BMDC-12348",
    qualifications: [
      {
        degree: "MBBS",
        institute: "Sylhet Medical College",
        year: 2011,
      },
      {
        degree: "FCPS",
        institute: "BCPS",
        year: 2017,
      },
    ],
    experience: 11,
    consultation_fee: 550,
    languages: ["Bengali", "English"],
    is_active: true,
  },
  {
    name: {
      en: "Dr. Karim Uddin",
      bn: "ডা. করিম উদ্দিন",
    },
    email: "karim.uddin@example.com",
    password: "password123",
    phone: "+8801712345682",
    bmdc_license: "BMDC-12349",
    qualifications: [
      {
        degree: "MBBS",
        institute: "Mymensingh Medical College",
        year: 2009,
      },
      {
        degree: "MD",
        institute: "BSMMU",
        year: 2016,
      },
    ],
    experience: 13,
    consultation_fee: 650,
    languages: ["Bengali", "English", "Urdu"],
    is_active: true,
  },
  {
    name: {
      en: "Dr. Salma Khatun",
      bn: "ডা. সালমা খাতুন",
    },
    email: "salma.khatun@example.com",
    password: "password123",
    phone: "+8801712345683",
    bmdc_license: "BMDC-12350",
    qualifications: [
      {
        degree: "MBBS",
        institute: "Rangpur Medical College",
        year: 2013,
      },
      {
        degree: "FCPS",
        institute: "BCPS",
        year: 2019,
      },
    ],
    experience: 9,
    consultation_fee: 450,
    languages: ["Bengali", "English"],
    is_active: true,
  },
];

async function seedDoctors() {
  try {
    await connectDB();
    console.log("Connected to MongoDB");

    // Get hospitals and specializations for assignment
    const hospitals = await Hospital.find({ is_active: true }).limit(3);
    const specializations = await Specialization.find({
      is_active: true,
    }).limit(3);

    if (hospitals.length === 0) {
      console.log("No hospitals found. Please seed hospitals first.");
      return;
    }

    if (specializations.length === 0) {
      console.log(
        "No specializations found. Please seed specializations first."
      );
      return;
    }

    console.log(
      `Found ${hospitals.length} hospitals and ${specializations.length} specializations`
    );

    // Clear existing doctors
    await Doctor.deleteMany({});
    console.log("Cleared existing doctors");

    // Hash passwords and create doctors
    for (let i = 0; i < sampleDoctors.length; i++) {
      const doctorData = sampleDoctors[i];

      // Hash password
      const hashedPassword = await bcrypt.hash(doctorData.password, 10);

      // Assign hospitals and specializations
      const assignedHospitals = hospitals.slice(
        0,
        Math.floor(Math.random() * 2) + 1
      );
      const assignedSpecializations = specializations.slice(
        0,
        Math.floor(Math.random() * 2) + 1
      );

      // Create availability structure
      const availability = {
        hospitals: assignedHospitals.map((hospital) => ({
          hospital_id: hospital._id,
          hospital_name: hospital.name.en,
          availability: [
            { day: "Saturday", slots: ["10:00-12:00", "14:00-16:00"] },
            { day: "Sunday", slots: ["09:00-11:00", "15:00-17:00"] },
          ],
        })),
        private_chamber: {
          has_chamber: Math.random() > 0.5,
          location: {
            en: `House ${Math.floor(Math.random() * 100) + 1}, Road ${
              Math.floor(Math.random() * 50) + 1
            }, Dhaka`,
            bn: `বাড়ি ${Math.floor(Math.random() * 100) + 1}, রোড ${
              Math.floor(Math.random() * 50) + 1
            }, ঢাকা`,
            division: "Dhaka",
            district: "Dhaka",
            upazila: "Dhanmondi",
          },
          availability: [
            { day: "Saturday", slots: ["18:00-20:00"] },
            { day: "Sunday", slots: ["17:00-19:00"] },
          ],
        },
      };

      const doctor = new Doctor({
        ...doctorData,
        password: hashedPassword,
        hospital_ids: assignedHospitals.map((h) => h._id),
        specializations: assignedSpecializations.map((s) => s._id),
        availability: availability,
      });

      await doctor.save();
      console.log(`Created doctor: ${doctor.name.en}`);
    }

    console.log("✅ Successfully seeded doctors!");
    console.log(`Created ${sampleDoctors.length} doctors`);

    // Display summary
    const totalDoctors = await Doctor.countDocuments();
    console.log(`Total doctors in database: ${totalDoctors}`);
  } catch (error) {
    console.error("Error seeding doctors:", error);
  } finally {
    process.exit(0);
  }
}

seedDoctors();
