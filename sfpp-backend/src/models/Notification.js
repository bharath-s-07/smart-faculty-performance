const { Schema, model } = require("mongoose");

const notificationSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: "User", default: null },
    role: { type: String, enum: ["ADMIN", "FACULTY", "STUDENT"], default: null },
    title: { type: String, required: true, maxlength: 160 },
    message: { type: String, required: true },
    type: { type: String, enum: ["INFO", "ALERT", "REMINDER"], default: "INFO", required: true },
    is_read: { type: Boolean, default: false, required: true },
  },
  {
    collection: "notifications",
    timestamps: { createdAt: "created_at", updatedAt: false },
    versionKey: false,
  }
);

module.exports = model("Notification", notificationSchema);
