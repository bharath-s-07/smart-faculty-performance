const bcrypt = require("bcrypt");
const { Teacher, User } = require("../models");
const ApiError = require("../utils/ApiError");

function toTeacherDto(teacher) {
  return {
    id: String(teacher._id),
    userId: String(teacher.user_id),
    name: teacher.name,
    email: teacher.email,
    department: teacher.department,
    designation: teacher.designation,
    joining_date: teacher.joining_date,
    is_active: teacher.is_active,
    created_at: teacher.created_at,
  };
}

async function createTeacher(payload, actorId) {
  const existing = await Teacher.findOne({ email: payload.email });
  if (existing) {
    throw new ApiError(409, "Teacher email already exists", "DUPLICATE_EMAIL");
  }

  const username = payload.email.split("@")[0].toLowerCase();
  const hashedPassword = await bcrypt.hash(payload.password || "Teacher@123", 10);

  const user = await User.create({
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    username,
    password_hash: hashedPassword,
    role: "TEACHER",
    department: payload.department.trim(),
    group: null,
    status: "ACTIVE",
    must_change_password: false,
    created_by: actorId,
  });

  const teacher = await Teacher.create({
    user_id: user._id,
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    department: payload.department.trim(),
    designation: payload.designation.trim(),
    joining_date: new Date(payload.joining_date),
    is_active: true,
  });

  return toTeacherDto(teacher);
}

async function listTeachers() {
  const rows = await Teacher.find().sort({ created_at: -1 });
  return rows.map(toTeacherDto);
}

async function getTeacherById(teacherId) {
  const teacher = await Teacher.findById(teacherId);
  if (!teacher) {
    throw new ApiError(404, "Teacher not found", "TEACHER_NOT_FOUND");
  }
  return toTeacherDto(teacher);
}

async function getTeacherByUserId(userId) {
  const teacher = await Teacher.findOne({ user_id: userId });
  if (!teacher) {
    throw new ApiError(404, "Teacher profile not found", "TEACHER_NOT_FOUND");
  }
  return toTeacherDto(teacher);
}

async function updateTeacher(teacherId, payload) {
  const teacher = await Teacher.findById(teacherId);
  if (!teacher) {
    throw new ApiError(404, "Teacher not found", "TEACHER_NOT_FOUND");
  }

  if (payload.name !== undefined) teacher.name = payload.name.trim();
  if (payload.department !== undefined) teacher.department = payload.department.trim();
  if (payload.designation !== undefined) teacher.designation = payload.designation.trim();
  if (payload.joining_date !== undefined) teacher.joining_date = new Date(payload.joining_date);
  if (payload.is_active !== undefined) {
    teacher.is_active = Boolean(payload.is_active);
    await User.findByIdAndUpdate(teacher.user_id, {
      $set: { status: teacher.is_active ? "ACTIVE" : "INACTIVE" },
    });
  }

  if (payload.department !== undefined) {
    await User.findByIdAndUpdate(teacher.user_id, {
      $set: { department: teacher.department, group: null },
    });
  }

  await teacher.save();
  return toTeacherDto(teacher);
}

module.exports = {
  createTeacher,
  listTeachers,
  getTeacherById,
  getTeacherByUserId,
  updateTeacher,
};
