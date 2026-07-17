import { Router } from "express";
import { z } from "zod";
import { createAdminToken, verifyAdminCredentials } from "../auth.js";

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export const authRouter = Router();

authRouter.post("/login", (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Username and password are required." });
    return;
  }

  const { username, password } = parsed.data;
  if (!verifyAdminCredentials(username, password)) {
    res.status(401).json({ error: "Invalid username or password." });
    return;
  }

  res.json(createAdminToken());
});
