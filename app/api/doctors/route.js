import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Doctor from "@/models/doctorModel";
import Hospital from "@/models/hospitalModel";
import Specialization from "@/models/specializationModel";

// GET /api/doctors - Get all doctors with pagination and filtering
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 6;
    const search = searchParams.get("search");
    const hospital = searchParams.get("hospital");
    const specialization = searchParams.get("specialization");
    const active = searchParams.get("active");

    // Build query
    let query = {};

    // Search functionality
    if (search) {
      const searchRegex = new RegExp(search, "i");
      query.$or = [
        { "name.en": searchRegex },
        { "name.bn": searchRegex },
        { bmdc_license: searchRegex },
        { email: searchRegex },
      ];
    }

    // Filter by hospital
    if (hospital && hospital !== "all") {
      query.hospital_id = hospital;
    }

    // Filter by specialization
    if (specialization && specialization !== "all") {
      query.specializations = specialization;
    }

    // Filter by active status
    if (active && active !== "all") {
      query.is_active = active === "true";
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute query with population
    const doctors = await Doctor.find(query)
      .populate("hospital_id", "name")
      .populate("hospital_ids", "name")
      .populate("specializations", "name")
      .sort({ "name.en": 1 })
      .skip(skip)
      .limit(limit);

    // Get total count for pagination
    const totalCount = await Doctor.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
      success: true,
      data: doctors,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Error fetching doctors:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch doctors" },
      { status: 500 }
    );
  }
}

// POST /api/doctors - Create a new doctor
export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      name,
      email,
      password,
      phone,
      bmdc_license,
      qualifications,
      experience,
      hospital_id,
      hospital_ids,
      specializations,
      consultation_fee,
      availability,
      languages,
      is_active = true,
    } = body;

    // Validate required fields
    if (!name?.en || !name?.bn) {
      return NextResponse.json(
        { success: false, error: "Doctor name in both languages is required" },
        { status: 400 }
      );
    }

    if (!email || !password || !phone || !bmdc_license) {
      return NextResponse.json(
        {
          success: false,
          error: "Email, password, phone, and BMDC license are required",
        },
        { status: 400 }
      );
    }

    // Specializations are optional for admin-created doctors
    // if (!specializations || specializations.length === 0) {
    //   return NextResponse.json(
    //     { success: false, error: "At least one specialization is required" },
    //     { status: 400 }
    //   );
    // }

    // Check if email already exists
    const existingDoctorByEmail = await Doctor.findOne({ email });
    if (existingDoctorByEmail) {
      return NextResponse.json(
        { success: false, error: "Doctor with this email already exists" },
        { status: 400 }
      );
    }

    // Check if BMDC license already exists
    const existingDoctorByLicense = await Doctor.findOne({ bmdc_license });
    if (existingDoctorByLicense) {
      return NextResponse.json(
        {
          success: false,
          error: "Doctor with this BMDC license already exists",
        },
        { status: 400 }
      );
    }

    // Validate hospital if provided (backward compatibility)
    if (hospital_id) {
      const hospital = await Hospital.findById(hospital_id);
      if (!hospital) {
        return NextResponse.json(
          { success: false, error: "Invalid hospital ID" },
          { status: 400 }
        );
      }
    }

    // Validate hospitals if provided
    if (hospital_ids && hospital_ids.length > 0) {
      const hospitals = await Hospital.find({
        _id: { $in: hospital_ids },
        is_active: true,
      });
      if (hospitals.length !== hospital_ids.length) {
        return NextResponse.json(
          {
            success: false,
            error: "One or more hospitals are invalid or inactive",
          },
          { status: 400 }
        );
      }
    }

    // Validate specializations
    const validSpecializations = await Specialization.find({
      _id: { $in: specializations },
      is_active: true,
    });
    if (validSpecializations.length !== specializations.length) {
      return NextResponse.json(
        { success: false, error: "One or more specializations are invalid" },
        { status: 400 }
      );
    }

    // Create doctor
    const doctor = new Doctor({
      name,
      email,
      password,
      phone,
      bmdc_license,
      qualifications: qualifications || [],
      experience: experience || 0,
      hospital_id: hospital_id || null, // Keep for backward compatibility
      hospital_ids: hospital_ids || [], // New field for multiple hospitals
      specializations,
      consultation_fee: consultation_fee || 0,
      availability: availability || [],
      languages: languages || [],
      is_active,
    });

    await doctor.save();

    // Populate the created doctor
    const populatedDoctor = await Doctor.findById(doctor._id)
      .populate("hospital_id", "name")
      .populate("hospital_ids", "name")
      .populate("specializations", "name");

    return NextResponse.json(
      {
        success: true,
        data: populatedDoctor,
        message: "Doctor created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating doctor:", error);

    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return NextResponse.json(
        { success: false, error: "Validation failed", errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Failed to create doctor" },
      { status: 500 }
    );
  }
}
