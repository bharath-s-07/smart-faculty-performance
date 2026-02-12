const { Schema, model } = require("mongoose");

const studentFeedbackSchema = new Schema(
  {
    student_id: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    faculty_id: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    course_name: { type: String, required: true, maxlength: 160, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String },
    sentiment_score: { type: Number, default: null },
    period_start: { type: Date, required: true, index: true },
    period_end: { type: Date, required: true },
  },
  {
    collection: "student_feedback",
    timestamps: { createdAt: "created_at", updatedAt: false },
    versionKey: false,
  }
);

studentFeedbackSchema.index(
  { student_id: 1, faculty_id: 1, period_start: 1, period_end: 1, course_name: 1 },
  { unique: true }
);

module.exports = model("StudentFeedback", studentFeedbackSchema);
