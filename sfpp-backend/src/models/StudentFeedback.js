const { Schema, model } = require("mongoose");

const studentFeedbackSchema = new Schema(
  {
    student_id: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    student_email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    teacher_id: { type: Schema.Types.ObjectId, ref: "Teacher", required: true, index: true },
    teacher_name: { type: String, required: true, trim: true, maxlength: 120 },
    semester: { type: String, required: true, trim: true, maxlength: 32, index: true },
    rating_teaching_clarity: { type: Number, required: true, min: 1, max: 5 },
    rating_subject_knowledge: { type: Number, required: true, min: 1, max: 5 },
    rating_communication_skills: { type: Number, required: true, min: 1, max: 5 },
    rating_student_interaction: { type: Number, required: true, min: 1, max: 5 },
    rating_punctuality: { type: Number, required: true, min: 1, max: 5 },
    rating_overall_satisfaction: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 1200, default: "" },
    sentiment_type: {
      type: String,
      enum: ["positive", "neutral", "negative"],
      default: "neutral",
      required: true,
      alias: "sentimentType",
    },
    sentiment_score: { type: Number, default: 0, min: -1, max: 1, alias: "sentimentScore" },
    sentiment_analysis_date: { type: Date, default: Date.now, alias: "analysisDate" },
  },
  {
    collection: "feedbacks",
    timestamps: { createdAt: "created_at", updatedAt: false },
    versionKey: false,
  }
);

studentFeedbackSchema.index(
  { student_id: 1, teacher_id: 1, semester: 1 },
  { unique: true }
);

module.exports = model("StudentFeedback", studentFeedbackSchema);
