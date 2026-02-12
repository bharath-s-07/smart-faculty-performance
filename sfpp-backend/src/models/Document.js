const { Schema, model } = require("mongoose");

const documentSchema = new Schema(
  {
    faculty_id: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, maxlength: 200 },
    description: { type: String },
    category: { type: String, required: true, maxlength: 80 },
    file_path: { type: String, required: true, maxlength: 500 },
    version: { type: Number, required: true, default: 1, min: 1 },
    status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING", required: true },
  },
  {
    collection: "documents",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    versionKey: false,
  }
);

module.exports = model("Document", documentSchema);
