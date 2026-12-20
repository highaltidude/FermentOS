import { Router } from "express";
import path from "path";
import { AddTapBody, UpdateTapBody, UpdateTapSettingsBody, UpdateTapParams, DeleteTapParams, GetTapBoardPhotoParams } from "@workspace/api-zod";
import { SESSION_UPLOADS_DIR } from "../lib/paths";
import { setUploadHeaders } from "../lib/uploads";
import { addTap, deleteTap, getTapBoard, getTapSettings, listTaps, photoOnTap, updateTap, updateTapSettings } from "../services/taps";

const router = Router();

router.get("/taps", async (_req, res) => {
  res.json(await listTaps());
});

router.post("/taps", async (req, res) => {
  const body = AddTapBody.safeParse(req.body ?? {});
  if (!body.success) return res.status(400).json({ error: "Invalid input" });
  const result = await addTap(body.data.label ?? null);
  if (!result.ok) return res.status(400).json({ error: result.error });
  return res.status(201).json(result.tap);
});

router.get("/taps/settings", async (_req, res) => {
  res.json(await getTapSettings());
});

// Before /taps/:id, which would otherwise take "settings" for an id.
router.put("/taps/settings", async (req, res) => {
  const body = UpdateTapSettingsBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid input" });
  return res.json(await updateTapSettings(body.data));
});

router.put("/taps/:id", async (req, res) => {
  const params = UpdateTapParams.safeParse(req.params);
  const body = UpdateTapBody.safeParse(req.body);
  if (!params.success || !body.success) return res.status(400).json({ error: "Invalid input" });
  const result = await updateTap(params.data.id, body.data);
  if (!result.ok) return res.status(result.status).json({ error: result.error });
  return res.json(result.tap);
});

router.delete("/taps/:id", async (req, res) => {
  const params = DeleteTapParams.safeParse(req.params);
  if (!params.success) return res.status(400).json({ error: "Invalid id" });
  if (!(await deleteTap(params.data.id))) return res.status(404).json({ error: "Tap not found" });
  return res.status(204).send();
});

// Kegerator Mode. Both are open without sign-in (see authExemptions.ts) and
// say only what a guest at the kegerator would see.
router.get("/tap-board", async (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.json(await getTapBoard());
});

router.get("/tap-board/photo/:position", async (req, res) => {
  const params = GetTapBoardPhotoParams.safeParse(req.params);
  if (!params.success) return res.status(404).json({ error: "No photo" });
  const photo = await photoOnTap(params.data.position);
  if (!photo) return res.status(404).json({ error: "No photo" });
  // The stored filename, never anything from the request; basename in case
  // an old row holds more than a name.
  res.set("Cache-Control", "no-cache");
  setUploadHeaders(res, photo);
  return res.sendFile(path.basename(photo), { root: SESSION_UPLOADS_DIR }, (err) => {
    if (err && !res.headersSent) res.status(404).json({ error: "No photo" });
  });
});

export default router;
