import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, postsTable, usersTable } from "@workspace/db";
import path from "path";
import fs from "fs";

const ADMIN_PASSWORD = "kanrisya1114";
const router: IRouter = Router();

function requireAdmin(req: any, res: any, next: any) {
  const token = req.headers["x-admin-token"];
  if (token !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

router.post("/admin/login", (req, res): void => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    res.json({ ok: true });
  } else {
    res.status(401).json({ error: "パスワードが違います" });
  }
});

router.get("/admin/posts", requireAdmin, async (req, res): Promise<void> => {
  const posts = await db.select().from(postsTable).orderBy(desc(postsTable.createdAt));
  res.json(posts);
});

router.delete("/admin/posts/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [post] = await db.delete(postsTable).where(eq(postsTable.id, id)).returning();
  if (!post) { res.status(404).json({ error: "Post not found" }); return; }

  const uploadsDir = path.join(process.cwd(), "uploads");
  const filePath = path.join(uploadsDir, path.basename(post.fileUrl));
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  if (post.thumbnailUrl) {
    const thumbPath = path.join(uploadsDir, path.basename(post.thumbnailUrl));
    if (fs.existsSync(thumbPath)) fs.unlinkSync(thumbPath);
  }

  res.sendStatus(204);
});

router.post("/admin/posts/:id/verify", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [existing] = await db.select().from(postsTable).where(eq(postsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Post not found" }); return; }

  const { reason } = req.body;
  let updated;
  if (existing.verifiedAt) {
    [updated] = await db.update(postsTable)
      .set({ verifiedAt: null, verificationReason: null })
      .where(eq(postsTable.id, id))
      .returning();
  } else {
    [updated] = await db.update(postsTable)
      .set({ verifiedAt: new Date(), verificationReason: reason || null })
      .where(eq(postsTable.id, id))
      .returning();
  }
  res.json(updated);
});

router.get("/admin/users", requireAdmin, async (req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
  res.json(users);
});

router.post("/admin/users/:id/verify", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  if (!existing) { res.status(404).json({ error: "User not found" }); return; }

  const { reason } = req.body;
  let updated;
  if (existing.verifiedAt) {
    [updated] = await db.update(usersTable)
      .set({ verifiedAt: null, verificationReason: null })
      .where(eq(usersTable.id, id))
      .returning();
  } else {
    [updated] = await db.update(usersTable)
      .set({ verifiedAt: new Date(), verificationReason: reason || null })
      .where(eq(usersTable.id, id))
      .returning();
  }
  res.json(updated);
});

export default router;
