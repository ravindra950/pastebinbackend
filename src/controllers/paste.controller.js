import Paste from "../models/Paste.js";
import { getNow } from "../utils/now.js";
import crypto from "crypto";
// Create Post API
export const createPaste = async (req, res) => {
  const { content, ttl_seconds, max_views } = req.body;

  if (!content || typeof content !== "string" || !content.trim()) {
    return res.status(400).json({ error: "Content is required" });
  }

  if (ttl_seconds && (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)) {
    return res.status(400).json({ error: "Invalid ttl_seconds" });
  }

  if (max_views && (!Number.isInteger(max_views) || max_views < 1)) {
    return res.status(400).json({ error: "Invalid max_views" });
  }

  const now = getNow(req);
  const expiresAt = ttl_seconds ? new Date(now.getTime() + ttl_seconds * 1000) : null;

  const paste = await Paste.create({
    content,
    expiresAt,
    maxViews: max_views || null,
  });

res.status(201).json({
  id: paste._id
});
};

// Fetch Data API
export const getPaste = async (req, res) => {
  const paste = await Paste.findById(req.params.id);
  if (!paste) return res.status(404).json({ error: "Not found" });

  const now = getNow(req);

  if (paste.expiresAt && now > paste.expiresAt) {
    return res.status(404).json({ error: "Expired" });
  }

  if (paste.maxViews !== null && paste.views >= paste.maxViews) {
    return res.status(404).json({ error: "View limit exceeded" });
  }

  res.json({
  content: paste.content,
  remaining_views:
    paste.maxViews === null
      ? null
      : Math.max(paste.maxViews - paste.views - 1, 0),
  expires_at: paste.expiresAt,
});

paste.views += 1;
await paste.save();

};
