import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Specialization from "@/models/specializationModel";

// GET /api/specializations/[id] - Get single specialization
export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = params;
    const specialization = await Specialization.findById(id).populate(
      "children"
    );

    if (!specialization) {
      return NextResponse.json(
        { success: false, error: "Specialization not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: specialization,
    });
  } catch (error) {
    console.error("Error fetching specialization:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch specialization" },
      { status: 500 }
    );
  }
}

// PUT /api/specializations/[id] - Update specialization
export async function PUT(request, { params }) {
  try {
    await connectDB();

    const { id } = params;
    const body = await request.json();
    const { name, parent_id, description, icon, is_active } = body;

    const specialization = await Specialization.findById(id);
    if (!specialization) {
      return NextResponse.json(
        { success: false, error: "Specialization not found" },
        { status: 404 }
      );
    }

    // Validation
    if (name && (!name.en || !name.bn)) {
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

      // Prevent self-reference
      if (parent_id === id) {
        return NextResponse.json(
          { success: false, error: "Specialization cannot be its own parent" },
          { status: 400 }
        );
      }
    }

    // Check for duplicate names (excluding current specialization)
    if (name) {
      const existingSpecialization = await Specialization.findOne({
        "name.en": name.en,
        parent_id: parent_id || null,
        _id: { $ne: id },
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
    }

    // Update fields
    if (name) {
      specialization.name = name;
    }
    if (parent_id !== undefined) specialization.parent_id = parent_id;
    if (description) specialization.description = description;
    if (icon !== undefined) specialization.icon = icon;
    if (is_active !== undefined) specialization.is_active = is_active;

    await specialization.save();

    return NextResponse.json({
      success: true,
      data: specialization,
      message: "Specialization updated successfully",
    });
  } catch (error) {
    console.error("Error updating specialization:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update specialization" },
      { status: 500 }
    );
  }
}

// DELETE /api/specializations/[id] - Delete specialization (hard delete)
export async function DELETE(request, { params }) {
  try {
    await connectDB();

    const { id } = params;
    const specialization = await Specialization.findById(id);

    if (!specialization) {
      return NextResponse.json(
        { success: false, error: "Specialization not found" },
        { status: 404 }
      );
    }

    // Check if specialization has children
    const children = await Specialization.find({
      parent_id: id,
      is_active: true,
    });
    if (children.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Cannot delete specialization with active children",
        },
        { status: 400 }
      );
    }

    // Hard delete - actually remove from database
    await Specialization.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Specialization deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting specialization:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete specialization" },
      { status: 500 }
    );
  }
}
