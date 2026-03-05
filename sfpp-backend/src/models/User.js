const { Schema, model } = require("mongoose");

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    username: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true, select: false, alias: "password" },
    role: {
      type: String,
      enum: ["ADMIN", "TEACHER", "STUDENT"],
      required: true,
    },
    department: {
      type: String,
      trim: true,
      maxlength: 120,
      default: null,
      required() {
        return this.role === "TEACHER";
      },
    },
    group: {
      type: String,
      enum: ["ARTS", "SCIENCE"],
      default: null,
      required() {
        return this.role === "STUDENT";
      },
    },
    must_change_password: { type: Boolean, default: false, required: true },
    status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE", required: true },
    created_by: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  {
    collection: "users",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    versionKey: false,
  }
);

userSchema.pre("validate", function normalizeRoleScopedFields() {
  if (this.role === "TEACHER") {
    this.group = null;
  } else if (this.role === "STUDENT") {
    this.department = null;
  } else if (this.role === "ADMIN") {
    this.group = null;
    this.department = null;
  }
});

module.exports = model("User", userSchema);
