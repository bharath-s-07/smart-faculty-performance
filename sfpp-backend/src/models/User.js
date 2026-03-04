const { Schema, model } = require("mongoose");

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    username: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true, select: false },
    role: { type: String, enum: ["ADMIN", "STAFF", "FACULTY", "STUDENT"], required: true },
    group: { type: String, enum: ["ARTS", "SCIENCE"], default: null },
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

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ username: 1 }, { unique: true, sparse: true });

module.exports = model("User", userSchema);
