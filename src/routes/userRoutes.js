const express = require("express");
const multer = require("multer");

const { uploadVoiceAudio, getVoiceAudioUrl } = require("../services/audioService");
const { requireAuth } = require("../middleware/middleware");

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/apply-leave", requireAuth, upload.single("audio"), async (req, res) => {
  try {

    const file = req.file.buffer;
    const fileName = Date.now() + ".mp3";

    const audioUrl = await uploadVoiceAudio(file, fileName);

    res.json({
      success: true,
      audioUrl,
      fileName
    });

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }
});

router.post("/get-sas-url", requireAuth, async (req, res) => {
  try {
    const { blobName } = req.body;
    if (!blobName) {
      return res.status(400).json({ error: "blobName is required" });
    }

    const sasUrl = await getVoiceAudioUrl(blobName);

    res.json({
      success: true,
      sasUrl
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});

module.exports = router;