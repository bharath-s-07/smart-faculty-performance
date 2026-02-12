const { Schema, model } = require("mongoose");

const facultyProfileSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    department: { type: String, maxlength: 120 },
    designation: { type: String, maxlength: 120 },
    joining_date: { type: Date },
    qualifications: { type: String },
  },
  {
    collection: "faculty_profiles",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    versionKey: false,
  }
);

module.exports = model("FacultyProfile", facultyProfileSchema);
