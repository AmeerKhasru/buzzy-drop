import type { Request, Response } from "express";
import app from "../app";
import { initDb } from "../db/initDb";

let ready: Promise<void> | null = null;

export default async function handler(req: Request, res: Response) {
  try {
    ready ??= initDb();
    await ready;
  } catch (err) {
    ready = null;
    console.error("DB init failed:", err);
    return res.status(500).json({ message: "Database init failed" });
  }
  return app(req, res);
}