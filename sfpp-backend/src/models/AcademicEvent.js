const { Schema, model } = require("mongoose");

const academicEventSchema = new Schema(
  {
    title: { type: String, required: true, maxlength: 200 },
    description: { type: String },
    event_date: { type: Date, required: true },
    department: { type: String, maxlength: 120 },
    created_by: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    collection: "academic_events",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    versionKey: false,
  }
);

module.exports = model("AcademicEvent", academicEventSchema);
