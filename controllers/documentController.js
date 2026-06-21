const Document = require("../models/Document");
const multer = require("multer");
const path = require("path");

// Configure Multer Storage Engine
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); // Files will be saved in an 'uploads' directory
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

// File filter to restrict uploads to PDFs and Images
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase(),
  );
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error("Only PDF documents and image files (JPEG/PNG) are allowed!"));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB Limit
});

// @desc    Upload a new document
// @route   POST /api/documents/upload
// @access  Private
const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Please upload a file" });
    }

    const doc = await Document.create({
      title: req.body.title || req.file.originalname,
      filePath: req.file.path,
      uploadedBy: req.user.id,
    });

    res.status(201).json({ success: true, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all accessible documents
// @route   GET /api/documents
// @access  Private
const getDocuments = async (req, res) => {
  try {
    const docs = await Document.find().populate(
      "uploadedBy",
      "name email role",
    );
    res.status(200).json({ success: true, count: docs.length, data: docs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Apply E-Signature to a document
// @route   PUT /api/documents/:id/sign
// @access  Private
const signDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);

    if (!doc) {
      return res
        .status(404)
        .json({ success: false, message: "Document not found" });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Please upload a signature image" });
    }

    doc.signaturePath = req.file.path;
    doc.status = "signed";
    doc.version += 1; // Increment version snapshot on modification

    await doc.save();
    res
      .status(200)
      .json({
        success: true,
        message: "Document successfully signed!",
        data: doc,
      });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  upload,
  uploadDocument,
  getDocuments,
  signDocument,
};
