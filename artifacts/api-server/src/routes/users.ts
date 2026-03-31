import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";

const router: IRouter = Router();

router.post("/users", async (req, res): Promise<void> => {
  const { username } = req.body;
  if (!username || typeof username !== "string" || username.trim().length < 1) {
    res.status(400).json({ error: "ユーザー名が必要です" });
    return;
  }
  const trimmed = username.trim();
  if (trimmed.length > 30) {
    res.status(400).json({ error: "ユーザー名は30文字以内にしてください" });
    return;
  }

  const existing = await db.select().from(usersTable).where(eq(usersTable.username, trimmed));
  if (existing.length > 0) {
    res.status(409).json({ error: "そのユーザー名はすでに使われています" });
    return;
  }

  const [user] = await db.insert(usersTable).values({ username: trimmed }).returning();
  res.status(201).json(user);
});

router.get("/users/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

export default router;
