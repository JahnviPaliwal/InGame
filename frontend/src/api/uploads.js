import api from "./client";

export const uploadsApi = {
  uploadImage: (file) => {
    const form = new FormData();
    form.append("image", file);
    return api
      .post("/uploads/image", form, { headers: { "Content-Type": "multipart/form-data" } })
      .then((r) => r.data.url);
  },

  // Chat attachments — any file type (images, GIFs, video, audio, generic
  // files). Returns { url, name, mimeType, type } where type is a coarse
  // "image" | "video" | "audio" | "file" derived server-side.
  uploadFile: (file) => {
    const form = new FormData();
    form.append("file", file);
    return api
      .post("/uploads/file", form, { headers: { "Content-Type": "multipart/form-data" } })
      .then((r) => r.data);
  },
};
