const mongoose = require("mongoose");

const DocumentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Please add a document title"],
    trim: true,
  },
  filePath: {
    type: String,
    required: [true, "File path is required"],
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  version: {
    type: Number,
    default: 1,
  },
  status: {
    type: String,
    enum: ["pending", "signed", "rejected"],
    default: "pending",
  },
  signaturePath: {
    type: String, // Stores path to the electronic signature image when signed
    default: "",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Document", DocumentSchema);
