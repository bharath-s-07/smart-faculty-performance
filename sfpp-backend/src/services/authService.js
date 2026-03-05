const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const ApiError = require("../utils/ApiError");

const EMAIL_ROLE_RULES = Object.freeze({
  "admin.in": "ADMIN",
  "teacher.in": "TEACHER",
  "student.in": "STUDENT",
});

function issueAccessToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new ApiError(500, "JWT secret is not configured", "JWT_CONFIG_MISSING");
  }

  return jwt.sign(
    { userId: String(user._id), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
  );
}

function throwIfDuplicateKey(error) {
  if (error && error.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern || {})[0] || "field";
    throw new ApiError(409, `Duplicate value for ${duplicateField}`, "DUPLICATE_VALUE");
  }
}

function sanitizeName(name) {
  return name
    .trim()
    .replace(/\s+/g, " ");
}

function detectRoleFromEmail(email) {
  const normalizedEmail = email.trim().toLowerCase();
  const domain = normalizedEmail.split("@")[1];
  const role = EMAIL_ROLE_RULES[domain];
  return role;
}

function buildUsernameFromEmail(email) {
  const localPart = email.split("@")[0].toLowerCase();
  return localPart.replace(/[^a-z0-9._-]/g, "");
}

function toUserDto(user) {
  return {
    id: String(user._id),
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.created_at,
  };
}

async function registerUser(payload) {
  const name = sanitizeName(payload.name);
  const email = payload.email.trim().toLowerCase();
  const role = detectRoleFromEmail(email);
  if (!role) {
    throw new ApiError(400, "Email must end with @teacher.in or @student.in", "INVALID_EMAIL_DOMAIN");
  }
  const username = buildUsernameFromEmail(email);

  if (!username) {
    throw new ApiError(400, "Email local-part is invalid for username generation", "INVALID_EMAIL");
  }

  const existingUser = await User.findOne({ email }).select("_id");
  if (existingUser) {
    throw new ApiError(409, "Email is already registered", "DUPLICATE_EMAIL");
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);

  let user;
  try {
    user = await User.create({
      name,
      username,
      email,
      password_hash: passwordHash,
      role,
      status: "ACTIVE",
      must_change_password: false,
      created_by: null,
    });
  } catch (error) {
    throwIfDuplicateKey(error);
    throw error;
  }

  return toUserDto(user);
}

function getRedirectPath(role) {
  if (role === "ADMIN") return "/dashboard";
  if (role === "TEACHER") return "/dashboard/faculty-performance";
  return "/dashboard/feedback";
}

async function loginUser(email, password) {
  const normalizedEmail = email.toLowerCase().trim();
  const detectedRole = detectRoleFromEmail(normalizedEmail);
  const user = await User.findOne({
    email: normalizedEmail,
    status: "ACTIVE",
  }).select("+password_hash");
  if (!user) {
    throw new ApiError(401, "Invalid credentials", "INVALID_CREDENTIALS");
  }
  if (!detectedRole || user.role !== detectedRole) {
    throw new ApiError(403, "Role mismatch for provided email domain", "ROLE_MISMATCH");
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new ApiError(401, "Invalid credentials", "INVALID_CREDENTIALS");
  }

  const accessToken = issueAccessToken(user);

  return {
    accessToken,
    mustChangePassword: Boolean(user.must_change_password),
    user: {
      id: String(user._id),
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
    },
    redirectTo: getRedirectPath(user.role),
  };
}

async function firstLoginChangePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select("+password_hash");
  if (!user) {
    throw new ApiError(404, "User not found", "USER_NOT_FOUND");
  }
  if (!["ADMIN", "TEACHER", "STUDENT"].includes(user.role)) {
    throw new ApiError(403, "Forbidden", "FORBIDDEN");
  }
  if (!user.must_change_password) {
    throw new ApiError(400, "Password change is not required", "PASSWORD_CHANGE_NOT_REQUIRED");
  }

  const ok = await bcrypt.compare(currentPassword, user.password_hash);
  if (!ok) {
    throw new ApiError(401, "Current password is incorrect", "INVALID_CREDENTIALS");
  }
  if (currentPassword === newPassword) {
    throw new ApiError(400, "New password must be different from current password", "WEAK_PASSWORD");
  }

  user.password_hash = await bcrypt.hash(newPassword, 10);
  user.must_change_password = false;
  await user.save();

  return {
    accessToken: issueAccessToken(user),
    mustChangePassword: false,
    user: {
      id: String(user._id),
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
    },
  };
}

module.exports = { registerUser, loginUser, firstLoginChangePassword };
