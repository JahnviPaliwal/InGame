const mongoose = require("mongoose");
const Post = require("../models/Post");
const User = require("../models/User");
const Comment = require("../models/Comment");
const { sanitizeSticker, sanitizeGif } = require("../utils/avatar");

const AUTHOR_FIELDS = "name headline photoUrl";
const COMMENT_POPULATE = [
  { path: "author", select: AUTHOR_FIELDS },
  { path: "mentions", select: "name" },
];

const MAX_COMMENT_LENGTH = 2000;
const MAX_COMMENT_MEDIA = 6;
const MAX_MENTIONS = 10;

// Comment files must be ones this server issued through /uploads/*, so a
// client can't make every viewer's browser load an arbitrary external URL.
function ownUploadUrls(value, max = MAX_COMMENT_MEDIA) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((url) => typeof url === "string" && /^\/uploads\/[\w.-]+$/.test(url))
    .slice(0, max);
}

// A post holds up to 10 photos or videos (kept in `images`).
const postMedia = (value) => ownUploadUrls(value, 10);

function serializeComment(comment, userId) {
  const { likes = [], ...rest } = comment;
  return {
    ...rest,
    likeCount: likes.length,
    likedByMe: likes.some((id) => id.toString() === userId),
  };
}

const loadComments = (postIds) =>
  Comment.find({ post: { $in: postIds } }).sort({ createdAt: 1 }).populate(COMMENT_POPULATE).lean();

function serializePost(post, userId, comments = []) {
  const obj = post.toObject();
  return {
    ...obj,
    likeCount: obj.likes.length,
    commentCount: comments.length,
    likedByMe: obj.likes.some((id) => id.toString() === userId),
    comments: comments.map((c) => serializeComment(c, userId)),
  };
}

// Keep only mention ids that are real users AND still appear as "@Name" in
// the final text (the user may have edited the tag away after picking it).
async function resolveMentions(content, rawIds) {
  if (!Array.isArray(rawIds) || !content) return [];
  const ids = [...new Set(rawIds.filter((id) => mongoose.isValidObjectId(id)).map(String))].slice(0, MAX_MENTIONS);
  if (ids.length === 0) return [];
  const users = await User.find({ _id: { $in: ids } }, "name");
  return users.filter((u) => content.includes(`@${u.name}`)).map((u) => u._id);
}

async function listPosts(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 10);

    const filter = {};
    if (req.query.authorId) filter.author = req.query.authorId;

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort(filter.author ? { pinned: -1, createdAt: -1 } : { createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .populate("author", AUTHOR_FIELDS),
      Post.countDocuments(filter),
    ]);

    const comments = await loadComments(posts.map((p) => p._id));

    res.json({
      data: posts.map((p) => serializePost(p, req.userId, comments.filter((c) => String(c.post) === String(p._id)))),
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (err) {
    next(err);
  }
}

const MAX_POST_LENGTH = 3000;
const cleanContent = (v) => (typeof v === "string" ? v.trim() : "");
const badContent = (v, images) => (!v && images.length === 0) || v.length > MAX_POST_LENGTH;
const CONTENT_ERROR = `A post needs 1 to ${MAX_POST_LENGTH} characters of text`;

async function createPost(req, res, next) {
  try {
    const content = cleanContent(req.body.content);
    if (badContent(content, postMedia(req.body.images))) return res.status(400).json({ message: CONTENT_ERROR });

    let post = await Post.create({ author: req.userId, content, images: postMedia(req.body.images) });
    post = await post.populate("author", AUTHOR_FIELDS);

    res.status(201).json(serializePost(post, req.userId));
  } catch (err) {
    next(err);
  }
}

async function updatePost(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.author.toString() !== req.userId) {
      return res.status(403).json({ message: "You can only edit your own posts" });
    }

    if (req.body.content !== undefined) {
      const content = cleanContent(req.body.content);
      if (badContent(content, req.body.images !== undefined ? postMedia(req.body.images) : post.images)) {
        return res.status(400).json({ message: CONTENT_ERROR });
      }
      post.content = content;
    }
    if (req.body.images !== undefined) post.images = postMedia(req.body.images);
    await post.save();
    await post.populate("author", AUTHOR_FIELDS);

    res.json(serializePost(post, req.userId, await loadComments([post._id])));
  } catch (err) {
    next(err);
  }
}

// POST /api/posts/:id/pin — author only
async function togglePin(req, res, next) {
  try {
    const post = await Post.findById(req.params.id, "author pinned");
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.author.toString() !== req.userId) {
      return res.status(403).json({ message: "You can only pin your own posts" });
    }
    // timestamps: false, so pinning doesn't mark the post as edited.
    await Post.updateOne({ _id: post._id }, { pinned: !post.pinned }, { timestamps: false });
    res.json({ pinned: !post.pinned });
  } catch (err) {
    next(err);
  }
}

async function deletePost(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.author.toString() !== req.userId) {
      return res.status(403).json({ message: "You can only delete your own posts" });
    }

    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function toggleLike(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const alreadyLiked = post.likes.some((id) => id.toString() === req.userId);
    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== req.userId);
    } else {
      post.likes.push(req.userId);
    }
    await post.save();

    res.json({ liked: !alreadyLiked, likeCount: post.likes.length });
  } catch (err) {
    next(err);
  }
}

async function addComment(req, res, next) {
  try {
    const content = (req.body.content || "").trim();
    // Attached pictures are either our own uploads or GIPHY GIFs.
    const images = (Array.isArray(req.body.images) ? req.body.images : [])
      .flatMap((url) => ownUploadUrls([url]).concat(sanitizeGif({ url })?.url || []))
      .slice(0, 6);
    const audio = ownUploadUrls(req.body.audio);
    const sticker = req.body.sticker ? sanitizeSticker(req.body.sticker) : null;
    if (req.body.sticker && !sticker) return res.status(400).json({ message: "Invalid sticker" });
    if (!content && images.length === 0 && audio.length === 0 && !sticker) {
      return res.status(400).json({ message: "A comment needs text, an image, a GIF, an audio clip, or a sticker" });
    }
    if (content.length > MAX_COMMENT_LENGTH) {
      return res.status(400).json({ message: `Comments are limited to ${MAX_COMMENT_LENGTH} characters` });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    // Replies: always attach to the top-level comment of the thread.
    let parent = null;
    if (req.body.parentId) {
      const target = await Comment.findOne({ _id: req.body.parentId, post: post._id });
      if (!target) return res.status(404).json({ message: "The comment you're replying to no longer exists" });
      parent = target.parent || target._id;
    }

    const mentions = await resolveMentions(content, req.body.mentions);

    const comment = await Comment.create({ post: post._id, author: req.userId, content, images, audio, parent, mentions, ...(sticker ? { sticker } : {}) });
    await comment.populate(COMMENT_POPULATE);

    const saved = comment.toObject();
    res.status(201).json(serializeComment(saved, req.userId));
  } catch (err) {
    next(err);
  }
}

async function toggleCommentLike(req, res, next) {
  try {
    const comment = await Comment.findOne({ _id: req.params.commentId, post: req.params.id });
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    const alreadyLiked = comment.likes.some((id) => id.toString() === req.userId);
    if (alreadyLiked) {
      comment.likes = comment.likes.filter((id) => id.toString() !== req.userId);
    } else {
      comment.likes.push(req.userId);
    }
    await comment.save();

    res.json({ liked: !alreadyLiked, likeCount: comment.likes.length });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  togglePin, listPosts, createPost, updatePost, deletePost, toggleLike, addComment, toggleCommentLike };
