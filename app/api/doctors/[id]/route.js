import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Doctor from "@/models/doctorModel";
import Hospital from "@/models/hospitalModel";
import Specialization from "@/models/specializationModel";

// GET /api/doctors/[id] - Get a specific doctor
export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = params;

    const doctor = await Doctor.findById(id)
      .populate("hospital_id", "name address")
      .populate("hospital_ids", "name address")
      .populate("specializations", "name");

    if (!doctor) {
      return NextResponse.json(
        { success: false, error: "Doctor not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    console.error("Error fetching doctor:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch doctor" },
      { status: 500 }
    );
  }
}

// PUT /api/doctors/[id] - Update a specific doctor
export async function PUT(request, { params }) {
  try {
    await connectDB();

    const { id } = params;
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
      is_active,
    } = body;

    // Find the doctor
    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return NextResponse.json(
        { success: false, error: "Doctor not found" },
        { status: 404 }
      );
    }

    // Validate required fields
    if (name && (!name.en || !name.bn)) {
      return NextResponse.json(
        { success: false, error: "Doctor name in both languages is required" },
        { status: 400 }
      );
    }

    // Check if email already exists (excluding current doctor)
    if (email && email !== doctor.email) {
      const existingDoctorByEmail = await Doctor.findOne({
        email,
        _id: { $ne: id },
      });
      if (existingDoctorByEmail) {
        return NextResponse.json(
          { success: false, error: "Doctor with this email already exists" },
          { status: 400 }
        );
      }
    }

    // Check if BMDC license already exists (excluding current doctor)
    if (bmdc_license && bmdc_license !== doctor.bmdc_license) {
      const existingDoctorByLicense = await Doctor.findOne({
        bmdc_license,
        _id: { $ne: id },
      });
      if (existingDoctorByLicense) {
        return NextResponse.json(
          {
            success: false,
            error: "Doctor with this BMDC license already exists",
          },
          { status: 400 }
        );
      }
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

    // Validate specializations if provided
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

    // Update doctor fields
    const updateData = {};

    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (password) updateData.password = password;
    if (phone) updateData.phone = phone;
    if (bmdc_license) updateData.bmdc_license = bmdc_license;
    if (qualifications) updateData.qualifications = qualifications;
    if (experience !== undefined) updateData.experience = experience;
    if (hospital_id !== undefined) updateData.hospital_id = hospital_id || null;
    if (hospital_ids !== undefined)
      updateData.hospital_ids = hospital_ids || [];
    if (specializations) updateData.specializations = specializations;
    if (consultation_fee !== undefined)
      updateData.consultation_fee = consultation_fee;
    if (availability) updateData.availability = availability;
    if (languages) updateData.languages = languages;
    if (is_active !== undefined) updateData.is_active = is_active;

    // Update the doctor
    const updatedDoctor = await Doctor.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate("hospital_id", "name")
      .populate("hospital_ids", "name")
      .populate("specializations", "name");

    return NextResponse.json({
      success: true,
      data: updatedDoctor,
      message: "Doctor updated successfully",
    });
  } catch (error) {
    console.error("Error updating doctor:", error);

    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return NextResponse.json(
        { success: false, error: "Validation failed", errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Failed to update doctor" },
      { status: 500 }
    );
  }
}

// DELETE /api/doctors/[id] - Delete a specific doctor
export async function DELETE(request, { params }) {
  try {
    await connectDB();

    const { id } = params;

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return NextResponse.json(
        { success: false, error: "Doctor not found" },
        { status: 404 }
      );
    }

    await Doctor.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Doctor deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting doctor:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete doctor" },
      { status: 500 }
    );
  }
}
