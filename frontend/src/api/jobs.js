import api from "./client";

export const jobsApi = {
  list: (filters) => api.get("/jobs", { params: filters }).then((r) => r.data),
  getById: (id) => api.get(`/jobs/${id}`).then((r) => r.data),
  create: (data) => api.post("/jobs", data).then((r) => r.data),

  apply: ({ jobId, resume, coverLetter, phone, email }) => {
    const form = new FormData();
    form.append("jobId", jobId);
    if (resume) form.append("resume", resume);
    if (coverLetter) form.append("coverLetter", coverLetter);
    if (phone) form.append("phone", phone);
    if (email) form.append("email", email);
    return api.post("/apply", form, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data);
  },

  sendMessageRequest: (jobId, message) =>
    api.post("/message-request", { jobId, message }).then((r) => r.data),
};
