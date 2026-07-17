import { Router } from "express";
import { z } from "zod";
import { addSubmission, readStore } from "../store.js";
import type { FormSubmission } from "../types.js";

const submissionSchema = z.object({
  formName: z.string().min(1),
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  subject: z.string().min(1),
  message: z.string().optional().default(""),
});

export const publicRouter = Router();

publicRouter.get("/content", async (_req, res) => {
  const store = await readStore();
  const announcementsEnabled = store.announcementsEnabled ?? true;
  const announcements = announcementsEnabled
    ? store.announcements.filter(
        (ann) =>
          ann.enabled !== false &&
          ann.visibility !== "internal" &&
          ann.status !== "draft",
      )
    : [];

  res.json({
    blogs: store.blogs,
    events: store.events,
    announcements,
    announcementsEnabled,
  });
});

publicRouter.post("/inquiries", async (req, res) => {
  const parsed = submissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid inquiry payload.", details: parsed.error.flatten() });
    return;
  }

  const submission: FormSubmission = {
    id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    formName: parsed.data.formName,
    timestamp: new Date().toLocaleString(),
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    subject: parsed.data.subject,
    message: parsed.data.message ?? "",
  };

  await addSubmission(submission);
  res.status(201).json({ ok: true, id: submission.id });
});
