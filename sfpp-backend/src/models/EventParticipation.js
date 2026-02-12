const { Schema, model } = require("mongoose");

const eventParticipationSchema = new Schema(
  {
    faculty_id: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    event_id: { type: Schema.Types.ObjectId, ref: "AcademicEvent", required: true, index: true },
    status: { type: String, enum: ["REGISTERED", "ATTENDED"], default: "REGISTERED", required: true },
  },
  {
    collection: "event_participation",
    timestamps: { createdAt: "created_at", updatedAt: false },
    versionKey: false,
  }
);

eventParticipationSchema.index({ faculty_id: 1, event_id: 1 }, { unique: true });

module.exports = model("EventParticipation", eventParticipationSchema);
