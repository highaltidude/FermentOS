import { Router } from "express";
import { CreateEquipmentProfileBody, UpdateEquipmentProfileBody } from "@workspace/api-zod";
import { parseIdParam } from "../lib/http";
import {
  createEquipmentProfile,
  deleteEquipmentProfile,
  listEquipmentProfiles,
  updateEquipmentProfile,
} from "../services/equipmentProfiles";

const router = Router();

router.get("/", async (_req, res) => {
  res.json(await listEquipmentProfiles());
});

router.post("/", async (req, res) => {
  const body = CreateEquipmentProfileBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid input", details: body.error.flatten() });
  return res.status(201).json(await createEquipmentProfile(body.data));
});

router.put("/:id", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;
  const body = UpdateEquipmentProfileBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid input", details: body.error.flatten() });
  const profile = await updateEquipmentProfile(id, body.data);
  if (!profile) return res.status(404).json({ error: "Equipment profile not found" });
  return res.json(profile);
});

router.delete("/:id", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;
  await deleteEquipmentProfile(id);
  return res.status(204).send();
});

export default router;
