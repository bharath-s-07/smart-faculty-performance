const bcrypt = require("bcrypt");
const { User } = require("../models");
const ApiError = require("../utils/ApiError");

const ROLE_DOMAIN_MAP = Object.freeze({
  ADMIN: "admin.in",
  TEACHER: "teacher.in",
  STUDENT: "student.in",
});

function sanitizeName(name) {
  return name.trim().replace(/\s+/g, " ");
}

function sanitizeDepartment(value) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ");
}

function sanitizeGroup(value) {
  if (typeof value !== "string") return "";
  return value.trim().toUpperCase();
}

function buildUsernameFromEmail(email) {
  const localPart = email.split("@")[0].toLowerCase();
  return localPart.replace(/[^a-z0-9._-]/g, "");
}

function getEmailDomain(email) {
  return email.trim().toLowerCase().split("@")[1] || "";
}

function assertRoleEmailMatch(role, email) {
  const expectedDomain = ROLE_DOMAIN_MAP[role];
  if (!expectedDomain) {
    throw new ApiError(400, "Unsupported role", "INVALID_ROLE");
  }
  if (getEmailDomain(email) !== expectedDomain) {
    throw new ApiError(
      400,
      `Email must end with @${expectedDomain} for ${role} role`,
      "INVALID_EMAIL_DOMAIN"
    );
  }
}

function assertDepartmentRules(role, department) {
  if (role === "TEACHER" && !department) {
    throw new ApiError(400, "Department is required for teacher accounts", "DEPARTMENT_REQUIRED");
  }
}

function assertGroupRules(role, group) {
  if (role === "STUDENT" && !group) {
    throw new ApiError(400, "Group is required for student accounts", "GROUP_REQUIRED");
  }
  if (role === "STUDENT" && !["ARTS", "SCIENCE"].includes(group)) {
    throw new ApiError(400, "Group must be ARTS or SCIENCE", "INVALID_GROUP");
  }
}

function toUserDto(user) {
  return {
    id: String(user._id),
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    department: user.department || null,
    group: user.group || null,
    status: user.status,
    createdBy: user.created_by ? String(user.created_by) : null,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}

async function listUserDtos() {
  const rows = await User.find({ role: { $in: ["ADMIN", "TEACHER", "STUDENT"] } })
    .sort({ created_at: -1 })
    .select("-password_hash");
  return rows.map(toUserDto);
}

function throwIfDuplicateKey(error) {
  if (error && error.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern || {})[0] || "field";
    throw new ApiError(409, `Duplicate value for ${duplicateField}`, "DUPLICATE_VALUE");
  }
}

async function createUserAccount(actorId, payload) {
  const role = payload.role;
  const name = sanitizeName(payload.name);
  const email = payload.email.trim().toLowerCase();
  const department = sanitizeDepartment(payload.department);
  const group = sanitizeGroup(payload.group);

  assertRoleEmailMatch(role, email);
  assertDepartmentRules(role, department);
  assertGroupRules(role, group);

  const username = buildUsernameFromEmail(email);
  if (!username) {
    throw new ApiError(400, "Email local-part is invalid for username generation", "INVALID_EMAIL");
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
      department: role === "TEACHER" ? department : null,
      group: role === "STUDENT" ? group : null,
      status: "ACTIVE",
      must_change_password: false,
      created_by: actorId,
    });
  } catch (error) {
    throwIfDuplicateKey(error);
    throw error;
  }

  return {
    user: toUserDto(user),
    users: await listUserDtos(),
  };
}

async function listUserAccounts() {
  return listUserDtos();
}

async function updateUserAccount(actorId, userId, payload) {
  const user = await User.findById(userId).select("+password_hash");
  if (!user || !["ADMIN", "TEACHER", "STUDENT"].includes(user.role)) {
    throw new ApiError(404, "User account not found", "ACCOUNT_NOT_FOUND");
  }

  if (String(user._id) === actorId && payload.status === "INACTIVE") {
    throw new ApiError(400, "Admin cannot deactivate own account", "SELF_UPDATE_NOT_ALLOWED");
  }

  const nextRole = payload.role || user.role;
  const nextEmail = (payload.email ? payload.email.trim().toLowerCase() : user.email).toLowerCase();
  const nextDepartment =
    payload.department !== undefined ? sanitizeDepartment(payload.department) : sanitizeDepartment(user.department || "");
  const nextGroup = payload.group !== undefined ? sanitizeGroup(payload.group) : sanitizeGroup(user.group || "");

  assertRoleEmailMatch(nextRole, nextEmail);
  assertDepartmentRules(nextRole, nextDepartment);
  assertGroupRules(nextRole, nextGroup);

  if (payload.name) {
    user.name = sanitizeName(payload.name);
  }
  if (payload.email) {
    user.email = nextEmail;
    user.username = buildUsernameFromEmail(nextEmail);
  }
  if (payload.role) {
    user.role = payload.role;
  }
  if (payload.department !== undefined || payload.role) {
    user.department = nextRole === "TEACHER" ? nextDepartment : null;
  }
  if (payload.group !== undefined || payload.role) {
    user.group = nextRole === "STUDENT" ? nextGroup : null;
  }
  if (payload.status) {
    user.status = payload.status;
  }
  if (payload.password) {
    user.password_hash = await bcrypt.hash(payload.password, 10);
    user.must_change_password = false;
  }

  try {
    await user.save();
  } catch (error) {
    throwIfDuplicateKey(error);
    throw error;
  }

  return {
    user: toUserDto(user),
    users: await listUserDtos(),
  };
}

async function deleteUserAccount(actorId, userId) {
  if (actorId === userId) {
    throw new ApiError(400, "Admin cannot delete own account", "SELF_DELETE_NOT_ALLOWED");
  }

  const deleted = await User.findOneAndDelete({
    _id: userId,
    role: { $in: ["ADMIN", "TEACHER", "STUDENT"] },
  });
  if (!deleted) {
    throw new ApiError(404, "User account not found", "ACCOUNT_NOT_FOUND");
  }

  return {
    deletedUserId: userId,
    users: await listUserDtos(),
  };
}

module.exports = {
  createUserAccount,
  listUserAccounts,
  updateUserAccount,
  deleteUserAccount,
};
