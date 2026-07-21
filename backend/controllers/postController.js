const Post = require("../models/Post");

const AUTHOR_FIELDS = "name headline photoUrl";

function serializePost(post, userId) {
  const obj = post.toObject();
  return {
    ...obj,
    likeCount: obj.likes.length,
    commentCount: obj.comments.length,
    likedByMe: obj.likes.some((id) => id.toString() === userId),
  };
}

async function listPosts(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 10);

    const filter = {};
    if (req.query.authorId) filter.author = req.query.authorId;

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .populate("author", AUTHOR_FIELDS)
        .populate("comments.author", AUTHOR_FIELDS),
      Post.countDocuments(filter),
    ]);

    res.json({
      data: posts.map((p) => serializePost(p, req.userId)),
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (err) {
    next(err);
  }
}

async function createPost(req, res, next) {
  try {
    if (!req.body.content || !req.body.content.trim()) {
      return res.status(400).json({ message: "Post content is required" });
    }

    let post = await Post.create({
      author: req.userId,
      content: req.body.content.trim(),
      images: req.body.images || [],
    });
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

    if (req.body.content !== undefined) post.content = req.body.content;
    if (req.body.images !== undefined) post.images = req.body.images;
    await post.save();
    await post.populate("author", AUTHOR_FIELDS);

    res.json(serializePost(post, req.userId));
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
    const images = Array.isArray(req.body.images) ? req.body.images : [];
    if (!content && images.length === 0) {
      return res.status(400).json({ message: "A comment needs text, an image, or a GIF" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.comments.push({ author: req.userId, content, images });
    await post.save();
    await post.populate("comments.author", AUTHOR_FIELDS);

    res.status(201).json(post.comments[post.comments.length - 1]);
  } catch (err) {
    next(err);
  }
}

module.exports = { listPosts, createPost, updatePost, deletePost, toggleLike, addComment };
