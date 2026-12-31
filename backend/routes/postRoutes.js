const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/postController");

router.get("/posts", ctrl.listPosts);
router.post("/posts", ctrl.createPost);
router.put("/posts/:id", ctrl.updatePost);
router.delete("/posts/:id", ctrl.deletePost);

router.post("/posts/:id/pin", ctrl.togglePin);
router.post("/posts/:id/like", ctrl.toggleLike);
router.post("/posts/:id/comments", ctrl.addComment);
router.post("/posts/:id/comments/:commentId/like", ctrl.toggleCommentLike);

module.exports = router;
