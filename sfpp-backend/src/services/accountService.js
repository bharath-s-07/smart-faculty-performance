const bcrypt = require("bcrypt");
const { User } = require("../models");
const ApiError = require("../utils/ApiError");

const STAFF_EMAIL_SUFFIX = ".sys@edu.in";
const STAFF_ROLE = "STAFF";
const STAFF_ACCOUNT_LIMIT = 4;

function sanitizeName(name) {
  return name
    .trim()
    .replace(/\s+/g, " ");
}

function sanitizeNameToEmailLocalPart(name) {
  const localPart = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, ".")
    .replace(/\.+/g, ".")
    .replace(/^[._-]+|[._-]+$/g, "");

  if (!localPart) {
    throw new ApiError(400, "Name does not produce a valid email local-part", "INVALID_NAME");
  }

  return localPart;
}

function buildStaffEmail(localPart) {
  return `${localPart}${STAFF_EMAIL_SUFFIX}`.toLowerCase();
}

function buildStaffUsername(localPart) {
  return `${localPart}.sys`;
}

function toUserDto(user) {
  return {
    id: String(user._id),
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    group: user.group,
    status: user.status,
    createdBy: user.created_by ? String(user.created_by) : null,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}

function throwIfDuplicateKey(error) {
  if (error && error.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern || {})[0] || "field";
    throw new ApiError(409, `Duplicate value for ${duplicateField}`, "DUPLICATE_VALUE");
  }
}

async function listStaffDtos() {
  const rows = await User.find({ role: STAFF_ROLE })
    .sort({ created_at: -1 })
    .select("-password_hash");

  return rows.map(toUserDto);
}

async function createStaffAccount(actorId, payload) {
  // Hard cap to keep staff pool constrained to operational limit.
  const staffCount = await User.countDocuments({ role: STAFF_ROLE });
  if (staffCount >= STAFF_ACCOUNT_LIMIT) {
    throw new ApiError(400, "Maximum of four staff accounts allowed", "STAFF_LIMIT_REACHED");
  }

  const cleanedName = sanitizeName(payload.name);
  const localPart = sanitizeNameToEmailLocalPart(cleanedName);
  const email = buildStaffEmail(localPart);
  const username = buildStaffUsername(localPart);

  const existingEmail = await User.exists({ email });
  if (existingEmail) {
    // Generated emails are deterministic; duplicates are rejected instead of auto-suffixed.
    throw new ApiError(409, "Generated email already exists", "DUPLICATE_EMAIL");
  }

  const existingUsername = await User.exists({ username });
  if (existingUsername) {
    throw new ApiError(409, "Generated username already exists", "DUPLICATE_USERNAME");
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);

  let user;
  try {
    user = await User.create({
      name: cleanedName,
      username,
      email,
      password_hash: passwordHash,
      role: STAFF_ROLE,
      status: "ACTIVE",
      must_change_password: false,
      created_by: actorId,
    });
  } catch (error) {
    throwIfDuplicateKey(error);
    throw error;
  }

  return {
    staff: toUserDto(user),
    staffList: await listStaffDtos(),
  };
}

async function listStaffAccounts() {
  return listStaffDtos();
}

async function updateStaffAccount(userId, payload) {
  const user = await User.findOne({ _id: userId, role: STAFF_ROLE }).select("+password_hash");
  if (!user) {
    throw new ApiError(404, "Staff account not found", "ACCOUNT_NOT_FOUND");
  }

  if (payload.name) {
    user.name = sanitizeName(payload.name);
  }
  if (payload.status) {
    user.status = payload.status;
  }
  if (payload.password) {
    user.password_hash = await bcrypt.hash(payload.password, 10);
  }

  try {
    await user.save();
  } catch (error) {
    throwIfDuplicateKey(error);
    throw error;
  }

  // Return fresh list so admin dashboard can re-render from DB truth immediately.
  return {
    staff: toUserDto(user),
    staffList: await listStaffDtos(),
  };
}

async function deleteStaffAccount(userId) {
  const deleted = await User.findOneAndDelete({ _id: userId, role: STAFF_ROLE });
  if (!deleted) {
    throw new ApiError(404, "Staff account not found", "ACCOUNT_NOT_FOUND");
  }

  return {
    deletedStaffId: userId,
    staffList: await listStaffDtos(),
  };
}

module.exports = {
  createStaffAccount,
  listStaffAccounts,
  updateStaffAccount,
  deleteStaffAccount,
};
