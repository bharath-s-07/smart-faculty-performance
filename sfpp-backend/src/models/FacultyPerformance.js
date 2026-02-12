const { Schema, model } = require("mongoose");

const facultyPerformanceSchema = new Schema(
  {
    faculty_id: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    period_start: { type: Date, required: true, index: true },
    period_end: { type: Date, required: true },
    teaching_score: { type: Number, required: true, default: 0 },
    academic_score: { type: Number, required: true, default: 0 },
    professional_score: { type: Number, required: true, default: 0 },
    total_score: { type: Number, required: true, default: 0 },
    trend: { type: String, enum: ["IMPROVING", "STABLE", "DECLINING"], default: "STABLE" },
  },
  {
    collection: "faculty_performance",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    versionKey: false,
  }
);

facultyPerformanceSchema.index({ faculty_id: 1, period_start: 1, period_end: 1 }, { unique: true });

module.exports = model("FacultyPerformance", facultyPerformanceSchema);
