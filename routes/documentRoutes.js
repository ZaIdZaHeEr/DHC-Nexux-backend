const express = require("express");
const {
  upload,
  uploadDocument,
  getDocuments,
  signDocument,
} = require("../controllers/documentController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect); // Secure all document routes

router.post("/upload", upload.single("document"), uploadDocument);
router.get("/", getDocuments);
router.put("/:id/sign", upload.single("signature"), signDocument);

module.exports = router;
