import { Router, type IRouter } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { eq, ilike, and, sql, desc } from "drizzle-orm";
import { db, postsTable, commentsTable, usersTable } from "@workspace/db";
import {
  ListPostsQueryParams,
  ListPostsResponse,
  GetPostParams,
  GetPostResponse,
  DeletePostParams,
  ToggleLikeParams,
  ToggleLikeBody,
  ToggleLikeResponse,
  ListCommentsParams,
  ListCommentsResponse,
  CreateCommentParams,
  CreateCommentBody,
  GetUploadedFileParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
});

function getFileType(mimetype: string, originalname: string): string {
  if (mimetype.startsWith("image/")) return "image";
  if (mimetype.startsWith("video/")) return "video";
  if (mimetype.startsWith("audio/")) return "audio";
  const ext = path.extname(originalname).toLowerCase();
  const codeExts = [".js", ".ts", ".tsx", ".jsx", ".py", ".rb", ".go", ".rs", ".java", ".c", ".cpp", ".h", ".cs", ".php", ".swift", ".kt", ".html", ".css", ".json", ".yaml", ".yml", ".md", ".sh", ".bash", ".zsh"];
  if (codeExts.includes(ext)) return "code";
  return "other";
}

router.get("/posts", async (req, res): Promise<void> => {
  const params = ListPostsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { category, search, page = 1, limit = 20 } = params.data;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (category && category !== "all") {
    conditions.push(eq(postsTable.category, category));
  }
  if (search) {
    conditions.push(ilike(postsTable.title, `%${search}%`));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [postsRaw, countResult] = await Promise.all([
    db.select({
      id: postsTable.id,
      title: postsTable.title,
      description: postsTable.description,
      category: postsTable.category,
      fileType: postsTable.fileType,
      fileName: postsTable.fileName,
      fileSize: postsTable.fileSize,
      fileUrl: postsTable.fileUrl,
      thumbnailUrl: postsTable.thumbnailUrl,
      authorName: postsTable.authorName,
      authorId: postsTable.authorId,
      likesCount: postsTable.likesCount,
      commentsCount: postsTable.commentsCount,
      downloadCount: postsTable.downloadCount,
      verifiedAt: postsTable.verifiedAt,
      verificationReason: postsTable.verificationReason,
      createdAt: postsTable.createdAt,
      updatedAt: postsTable.updatedAt,
      authorVerifiedAt: usersTable.verifiedAt,
      authorVerificationReason: usersTable.verificationReason,
    })
      .from(postsTable)
      .leftJoin(usersTable, eq(postsTable.authorId, usersTable.id))
      .where(whereClause)
      .orderBy(desc(postsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(postsTable).where(whereClause),
  ]);

  const total = countResult[0]?.count ?? 0;

  res.json({ posts: postsRaw, total, page, limit });
});

router.post("/posts", upload.fields([
  { name: "file", maxCount: 1 },
  { name: "thumbnail", maxCount: 1 },
]), async (req, res): Promise<void> => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
  const file = files?.["file"]?.[0];
  const thumbnailFile = files?.["thumbnail"]?.[0];

  if (!file) {
    res.status(400).json({ error: "File is required" });
    return;
  }

  const { title, description, category, authorName, authorId } = req.body;
  if (!title || !category) {
    fs.unlinkSync(file.path);
    if (thumbnailFile) fs.unlinkSync(thumbnailFile.path);
    res.status(400).json({ error: "title and category are required" });
    return;
  }

  const fileType = getFileType(file.mimetype, file.originalname);
  const fileUrl = `/api/uploads/${file.filename}`;
  const thumbnailUrl = thumbnailFile ? `/api/uploads/${thumbnailFile.filename}` : null;

  const [post] = await db.insert(postsTable).values({
    title,
    description: description || null,
    category,
    fileType,
    fileName: file.originalname,
    fileSize: file.size,
    fileUrl,
    thumbnailUrl,
    authorName: authorName || null,
    authorId: authorId ? parseInt(authorId, 10) : null,
  }).returning();

  res.status(201).json(GetPostResponse.parse(post));
});

router.get("/posts/:id", async (req, res): Promise<void> => {
  const params = GetPostParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const results = await db.select({
    id: postsTable.id,
    title: postsTable.title,
    description: postsTable.description,
    category: postsTable.category,
    fileType: postsTable.fileType,
    fileName: postsTable.fileName,
    fileSize: postsTable.fileSize,
    fileUrl: postsTable.fileUrl,
    thumbnailUrl: postsTable.thumbnailUrl,
    authorName: postsTable.authorName,
    authorId: postsTable.authorId,
    likesCount: postsTable.likesCount,
    commentsCount: postsTable.commentsCount,
    downloadCount: postsTable.downloadCount,
    verifiedAt: postsTable.verifiedAt,
    verificationReason: postsTable.verificationReason,
    createdAt: postsTable.createdAt,
    updatedAt: postsTable.updatedAt,
    authorVerifiedAt: usersTable.verifiedAt,
    authorVerificationReason: usersTable.verificationReason,
  })
    .from(postsTable)
    .leftJoin(usersTable, eq(postsTable.authorId, usersTable.id))
    .where(eq(postsTable.id, params.data.id));

  const post = results[0];
  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  res.json(post);
});

router.delete("/posts/:id", async (req, res): Promise<void> => {
  const params = DeletePostParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, params.data.id));
  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  const adminToken = req.headers["x-admin-token"];
  const userId = req.headers["x-user-id"];
  const isAdmin = adminToken === "kanrisya1114";
  const isOwner = post.authorId !== null && userId && parseInt(userId as string, 10) === post.authorId;

  if (!isAdmin && !isOwner) {
    res.status(403).json({ error: "この投稿を削除する権限がありません" });
    return;
  }

  await db.delete(postsTable).where(eq(postsTable.id, params.data.id));

  const filePath = path.join(uploadsDir, path.basename(post.fileUrl));
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  if (post.thumbnailUrl) {
    const thumbPath = path.join(uploadsDir, path.basename(post.thumbnailUrl));
    if (fs.existsSync(thumbPath)) fs.unlinkSync(thumbPath);
  }

  res.sendStatus(204);
});

router.post("/posts/:id/like", async (req, res): Promise<void> => {
  const params = ToggleLikeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = ToggleLikeBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, params.data.id));
  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  const delta = body.data.action === "like" ? 1 : -1;
  const newCount = Math.max(0, post.likesCount + delta);

  const [updated] = await db.update(postsTable)
    .set({ likesCount: newCount })
    .where(eq(postsTable.id, params.data.id))
    .returning();

  res.json(ToggleLikeResponse.parse({ liked: body.data.action === "like", likesCount: updated.likesCount }));
});

router.get("/posts/:id/comments", async (req, res): Promise<void> => {
  const params = ListCommentsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const comments = await db.select().from(commentsTable)
    .where(eq(commentsTable.postId, params.data.id))
    .orderBy(desc(commentsTable.createdAt));

  res.json(ListCommentsResponse.parse(comments));
});

router.post("/posts/:id/comments", async (req, res): Promise<void> => {
  const params = CreateCommentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = CreateCommentBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, params.data.id));
  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  const [comment] = await db.insert(commentsTable).values({
    postId: params.data.id,
    authorName: body.data.authorName || null,
    content: body.data.content,
  }).returning();

  await db.update(postsTable)
    .set({ commentsCount: post.commentsCount + 1 })
    .where(eq(postsTable.id, params.data.id));

  res.status(201).json(comment);
});

router.get("/uploads/:filename", async (req, res): Promise<void> => {
  const params = GetUploadedFileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const filePath = path.join(uploadsDir, params.data.filename);
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: "File not found" });
    return;
  }

  res.sendFile(filePath);
});

export default router;
