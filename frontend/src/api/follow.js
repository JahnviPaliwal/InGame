import api from "./client";

// Follow requests: following someone needs their approval. (Sending/cancelling
// a request and unfollowing all go through profileApi.toggleFollow.)
export const followApi = {
  incoming: () => api.get("/follow/requests").then((r) => r.data),
  accept: (requestId) => api.post(`/follow/requests/${requestId}/accept`).then((r) => r.data),
  decline: (requestId) => api.post(`/follow/requests/${requestId}/decline`),
  removeFollower: (userId) => api.delete(`/follow/followers/${userId}`),
};
