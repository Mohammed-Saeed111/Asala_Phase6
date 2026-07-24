import Notification from "../models/Notification.js";
export const notify = async (req, userId, data) => {
  if (!userId) return null;
  try { const n = await Notification.create({ user: userId, ...data }); const io = req?.app?.get("io"); if (io) io.to(`user:${userId}`).emit("notification", n); return n; } catch { return null; }
};
