const { Schema, model } = require("mongoose");

const performancePredictionSchema = new Schema(
  {
    faculty_id: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    period_start: { type: Date, required: true },
    period_end: { type: Date, required: true },
    predicted_score: { type: Number, required: true },
    model_version: { type: String, required: true, maxlength: 80 },
    predicted_at: { type: Date, required: true, default: Date.now },
  },
  {
    collection: "performance_predictions",
    versionKey: false,
  }
);

module.exports = model("PerformancePrediction", performancePredictionSchema);
