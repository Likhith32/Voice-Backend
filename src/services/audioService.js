const { supabaseAdmin } = require("../config/supabase");

async function uploadVoiceAudio(fileBuffer, fileName) {

  const { data, error } = await supabaseAdmin.storage
    .from("voice-audios")
    .upload(`leave-audios/${fileName}`, fileBuffer, {
      contentType: "audio/mpeg",
      upsert: false
    });

  if (error) {
    throw new Error(error.message);
  }

  // generate signed URL (private bucket)
  const { data: urlData, error: urlError } =
    await supabaseAdmin.storage
      .from("voice-audios")
      .createSignedUrl(`leave-audios/${fileName}`, 60 * 60);

  if (urlError) {
    throw new Error(urlError.message);
  }

  return urlData.signedUrl;
}

async function getVoiceAudioUrl(fileName) {
  const { data: urlData, error: urlError } = await supabaseAdmin.storage
    .from("voice-audios")
    .createSignedUrl(`leave-audios/${fileName}`, 60 * 60);

  if (urlError) {
    throw new Error(urlError.message);
  }

  return urlData.signedUrl;
}

module.exports = {
  uploadVoiceAudio,
  getVoiceAudioUrl
};