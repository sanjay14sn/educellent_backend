import { Router } from "express";
import { z } from "zod";
import { requireAdmin } from "../middleware.js";
import { readStore, writeStore } from "../store.js";
import type { Announcement, BlogPost, FormSubmission, WebinarEvent } from "../types.js";

const blogSchema = z.object({
  id: z.string().optional(),
  tag: z.string().min(1),
  title: z.string().min(1),
  desc: z.string().min(1),
  date: z.string().min(1),
  readTime: z.string().min(1),
  author: z.string().min(1),
  img: z.string().min(1),
});

const eventSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  date: z.string().min(1),
  time: z.string().min(1),
  speaker: z.string().min(1),
  platform: z.string().min(1),
  desc: z.string().min(1),
  img: z.string().min(1),
});

const announcementSchema = z.object({
  id: z.string().optional(),
  text: z.string().min(1),
  time: z.string().min(1),
  type: z.string().min(1),
  enabled: z.boolean().optional(),
  visibility: z.enum(["public", "internal"]).optional(),
  status: z.enum(["draft", "published"]).optional(),
});

export const adminRouter = Router();
adminRouter.use(requireAdmin);

adminRouter.get("/dashboard", async (_req, res) => {
  const store = await readStore();
  res.json(store);
});

adminRouter.put("/blogs", async (req, res) => {
  const parsed = z.object({ blogs: z.array(blogSchema) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid blogs payload." });
    return;
  }
  const store = await readStore();
  store.blogs = parsed.data.blogs as BlogPost[];
  await writeStore(store);
  res.json({ ok: true });
});

adminRouter.put("/events", async (req, res) => {
  const parsed = z.object({ events: z.array(eventSchema) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid events payload." });
    return;
  }
  const store = await readStore();
  store.events = parsed.data.events as WebinarEvent[];
  await writeStore(store);
  res.json({ ok: true });
});

adminRouter.put("/announcements", async (req, res) => {
  const parsed = z.object({
    announcements: z.array(announcementSchema),
    announcementsEnabled: z.boolean().optional(),
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid announcements payload." });
    return;
  }
  const store = await readStore();
  store.announcements = parsed.data.announcements.map((ann) => ({
    ...ann,
    id: ann.id ?? `ann_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    visibility: ann.visibility ?? "public",
    status: ann.status ?? (ann.enabled === false ? "draft" : "published"),
    enabled: ann.status === "draft" ? false : ann.enabled !== false,
  })) as Announcement[];
  if (parsed.data.announcementsEnabled !== undefined) {
    store.announcementsEnabled = parsed.data.announcementsEnabled;
  }
  await writeStore(store);
  res.json({ ok: true });
});

adminRouter.put("/submissions", async (req, res) => {
  const parsed = z.object({ submissions: z.array(z.any()) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid submissions payload." });
    return;
  }
  const store = await readStore();
  store.submissions = parsed.data.submissions as FormSubmission[];
  await writeStore(store);
  res.json({ ok: true });
});
