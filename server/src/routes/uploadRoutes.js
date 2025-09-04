import express from "express";
import upload from "../middleware/upload.js";

const router = express.Router();

// Upload avatar
router.post("/avatar", upload.single("avatar"), (req, res) => {
  try {
    res.json({
      message: "Avatar uploaded successfully",
      url: req.file.path, // Cloudinary ka secure URL
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
