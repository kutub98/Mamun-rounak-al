import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Hospital from "@/models/hospitalModel";
import Specialization from "@/models/specializationModel";

// GET /api/hospitals - Get all hospitals
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const division = searchParams.get("division");
    const district = searchParams.get("district");
    const upazila = searchParams.get("upazila");
    const type = searchParams.get("type");
    const specialization = searchParams.get("specialization");
    const specializations = searchParams.get("specializations"); // For multiple specializations
    const search = searchParams.get("search");
    const active = searchParams.get("active");

    // Pagination parameters
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 10;
    const skip = (page - 1) * limit;

    let query = {};

    // Filter by location
    if (division) query["address.division"] = division;
    if (district) query["address.district"] = district;
    if (upazila) query["address.upazila"] = upazila;

    // Filter by type
    if (type) query.type = type;

    // Filter by specialization (single)
    if (specialization) query.specializations = specialization;

    // Filter by specializations (multiple) - hospitals that have ANY of the selected specializations
    if (specializations) {
      const specializationIds = specializations.split(",");
      query.specializations = { $in: specializationIds };
    }

    // Filter by active status
    if (active !== null && active !== undefined) {
      query.is_active = active === "true";
    }

    // Search functionality
    if (search) {
      const searchRegex = new RegExp(search, "i");
      query.$or = [
        { "name.en": searchRegex },
        { "name.bn": searchRegex },
        { "address.en": searchRegex },
        { "address.bn": searchRegex },
      ];
    }

    // Get total count for pagination
    const totalCount = await Hospital.countDocuments(query);

    const hospitals = await Hospital.find(query)
      .populate("specializations", "name")
      .select("+images")
      .sort({ "name.en": 1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
      success: true,
      data: hospitals,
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
    console.error("Error fetching hospitals:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch hospitals" },
      { status: 500 }
    );
  }
}

// POST /api/hospitals - Create new hospital
export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    console.log("Received hospital data:", JSON.stringify(body, null, 2));

    const {
      name,
      type,
      address,
      location,
      contact,
      facilities,
      bed_info,
      specializations,
    } = body;

    // Validation
    if (!name?.en || !name?.bn) {
      return NextResponse.json(
        {
          success: false,
          error: "Both English and Bengali names are required",
        },
        { status: 400 }
      );
    }

    if (!type || !["Government", "Private", "Specialized"].includes(type)) {
      return NextResponse.json(
        { success: false, error: "Valid hospital type is required" },
        { status: 400 }
      );
    }

    if (
      !address?.en ||
      !address?.bn ||
      !address?.division ||
      !address?.district
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Complete address information is required (upazila and union are optional)",
        },
        { status: 400 }
      );
    }

    if (!location?.coordinates || location.coordinates.length !== 2) {
      return NextResponse.json(
        { success: false, error: "Valid coordinates are required" },
        { status: 400 }
      );
    }

    if (!contact?.phone || !contact?.email) {
      return NextResponse.json(
        { success: false, error: "Phone and email are required" },
        { status: 400 }
      );
    }

    if (!bed_info?.total || bed_info.total < 1) {
      return NextResponse.json(
        { success: false, error: "Valid total bed count is required" },
        { status: 400 }
      );
    }

    if (bed_info.available < 0 || bed_info.available > bed_info.total) {
      return NextResponse.json(
        { success: false, error: "Available beds cannot exceed total beds" },
        { status: 400 }
      );
    }

    // Validate specializations
    if (specializations && specializations.length > 0) {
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
    }

    // Check for duplicate names
    const existingHospital = await Hospital.findOne({
      "name.en": name.en,
      "address.division": address.division,
      "address.district": address.district,
    });

    if (existingHospital) {
      return NextResponse.json(
        {
          success: false,
          error: "Hospital with this name already exists in this location",
        },
        { status: 400 }
      );
    }

    const hospital = new Hospital({
      name,
      type,
      address,
      location,
      contact,
      facilities: facilities || [],
      bed_info,
      specializations: specializations || [],
    });

    console.log(
      "Hospital object before save:",
      JSON.stringify(hospital, null, 2)
    );

    await hospital.save();

    // Populate specializations for response
    await hospital.populate("specializations", "name");

    // Include images in response
    hospital.images = hospital.images || { logo: null, gallery: [] };

    return NextResponse.json({
      success: true,
      data: hospital,
      message: "Hospital created successfully",
    });
  } catch (error) {
    console.error("Error creating hospital:", error);

    // Handle specific MongoDB errors
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map(
        (err) => err.message
      );
      return NextResponse.json(
        {
          success: false,
          error: `Validation failed: ${validationErrors.join(", ")}`,
        },
        { status: 400 }
      );
    }

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          error: "Hospital with this name already exists in this location",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error.message || "Failed to create hospital" },
      { status: 500 }
    );
  }
}
