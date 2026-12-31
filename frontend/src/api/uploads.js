import api from "./client";

export const uploadsApi = {
  uploadImage: (file) => {
    const form = new FormData();
    form.append("image", file);
    return api
      .post("/uploads/image", form, { headers: { "Content-Type": "multipart/form-data" } })
      .then((r) => r.data.url);
  },
  uploadVideo: (file) => {
    const form = new FormData();
    form.append("video", file);
    return api
      .post("/uploads/video", form, { headers: { "Content-Type": "multipart/form-data" } })
      .then((r) => r.data.url);
  },
  uploadAudio: (file) => {
    const form = new FormData();
    form.append("audio", file);
    return api
      .post("/uploads/audio", form, { headers: { "Content-Type": "multipart/form-data" } })
      .then((r) => r.data.url);
  },
};
