const express = require("express");
const multer = require("multer");

const { uploadVoiceAudio } = require("../services/audioService");

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/apply-leave", upload.single("audio"), async (req, res) => {
  try {

    const file = req.file.buffer;
    const fileName = Date.now() + ".mp3";

    const audioUrl = await uploadVoiceAudio(file, fileName);

    res.json({
      success: true,
      audioUrl
    });

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }
});

module.exports = router;