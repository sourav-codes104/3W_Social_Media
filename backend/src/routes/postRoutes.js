import express from "express";
import Post from "../models/Post.js";
import { requireAuth } from "../middleware/auth.js";
import { memoryPosts } from "../services/memoryStore.js";
import { isMongoConnected } from "../utils/database.js";

const router = express.Router();

function serializePost(post, userId) {
  const likedByCurrentUser = post.likes.some((like) => like.user.toString() === userId);
  const caption = post.caption || post.text || "";

  return {
    id: post._id.toString(),
    username: post.username,
    caption,
    text: caption,
    image: post.image,
    likes: post.likes,
    comments: post.comments,
    likesCount: post.likes.length,
    commentsCount: post.comments.length,
    likedByCurrentUser,
    createdAt: post.createdAt
  };
}

router.get("/", requireAuth, async (req, res) => {
  const posts = isMongoConnected()
    ? await Post.find().sort({ createdAt: -1 }).limit(50)
    : await memoryPosts.list();

  res.json(posts.map((post) => serializePost(post, req.user._id.toString())));
});

router.post("/", requireAuth, async (req, res) => {
  const caption = (req.body.caption || req.body.text || "").trim();
  const image = (req.body.image || "").trim();

  if (!caption && !image) {
    return res.status(400).json({ message: "Add a caption, an image, or both" });
  }

  const postData = {
    author: req.user._id,
    username: req.user.username,
    caption,
    text: caption,
    image
  };
  const post = isMongoConnected() ? await Post.create(postData) : await memoryPosts.create(postData);

  res.status(201).json(serializePost(post, req.user._id.toString()));
});

router.post("/:id/like", requireAuth, async (req, res) => {
  const post = isMongoConnected() ? await Post.findById(req.params.id) : await memoryPosts.findById(req.params.id);

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const userId = req.user._id.toString();
  const currentLikeIndex = post.likes.findIndex((like) => like.user.toString() === userId);

  if (currentLikeIndex >= 0) {
    post.likes.splice(currentLikeIndex, 1);
  } else {
    post.likes.push({ user: req.user._id.toString(), username: req.user.username });
  }

  if (isMongoConnected()) {
    await post.save();
  } else {
    await memoryPosts.save(post);
  }
  res.json(serializePost(post, userId));
});

router.post("/:id/comments", requireAuth, async (req, res) => {
  try {
    const text = (req.body.text || "").trim();

    if (!text) {
      return res.status(400).json({ message: "Comment cannot be empty" });
    }

    const post = isMongoConnected() ? await Post.findById(req.params.id) : await memoryPosts.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const comment = {
      user: req.user._id.toString(),
      username: req.user.username,
      text,
      createdAt: new Date().toISOString()
    };

    if (!isMongoConnected()) {
      comment._id = `comment_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
    }

    post.comments.push(comment);

    if (isMongoConnected()) {
      await post.save();
    } else {
      await memoryPosts.save(post);
    }
    res.status(201).json(serializePost(post, req.user._id.toString()));
  } catch (error) {
    console.error("Add comment failed", error);
    res.status(500).json({ message: "Unable to add comment" });
  }
});

export default router;
