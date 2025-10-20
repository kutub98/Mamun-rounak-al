import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Specialization from "@/models/specializationModel";

// GET /api/specializations - Get all specializations with pagination
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const parentId = searchParams.get("parent_id");
    const search = searchParams.get("search");
    const active = searchParams.get("active");
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 10;

    let query = {};

    // Filter by parent_id
    if (parentId === "null" || parentId === null) {
      query.parent_id = null;
    } else if (parentId) {
      query.parent_id = parentId;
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
        { "name.alias": { $in: [searchRegex] } },
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get total count for pagination
    const totalCount = await Specialization.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limit);

    // Get paginated results
    const specializations = await Specialization.find(query)
      .populate("children")
      .sort({ "name.en": 1 })
      .skip(skip)
      .limit(limit);

    return NextResponse.json({
      success: true,
      data: specializations,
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
    console.error("Error fetching specializations:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch specializations" },
      { status: 500 }
    );
  }
}

// POST /api/specializations - Create new specialization
export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const { name, parent_id, description, icon } = body;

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

    // Check if parent exists (if parent_id is provided)
    if (parent_id) {
      const parentExists = await Specialization.findById(parent_id);
      if (!parentExists) {
        return NextResponse.json(
          { success: false, error: "Parent specialization not found" },
          { status: 400 }
        );
      }
    }

    // Check for duplicate names
    const existingSpecialization = await Specialization.findOne({
      "name.en": name.en,
      parent_id: parent_id || null,
    });

    if (existingSpecialization) {
      return NextResponse.json(
        {
          success: false,
          error: "Specialization with this name already exists",
        },
        { status: 400 }
      );
    }

    const specialization = new Specialization({
      name,
      parent_id: parent_id || null,
      description,
      icon,
    });

    await specialization.save();

    return NextResponse.json({
      success: true,
      data: specialization,
      message: "Specialization created successfully",
    });
  } catch (error) {
    console.error("Error creating specialization:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create specialization" },
      { status: 500 }
    );
  }
}
