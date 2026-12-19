import { Router, type IRouter } from "express";
import healthRouter from "./health";
import recipesRouter from "./recipes";
import brewSessionsRouter from "./brew_sessions";
import inventoryRouter from "./inventory";
import dashboardRouter from "./dashboard";
import equipmentRouter from "./equipment";
import equipmentProfilesRouter from "./equipment_profiles";
import adminRouter from "./admin";
import authRouter from "./auth";
import accountRouter from "./account";
import settingsRouter from "./settings";
import systemRouter from "./system";
import backupRouter from "./backup";
import haRouter from "./ha";
import sensorsRouter from "./sensors";
import integrationsRouter from "./integrations";
import httpsRouter from "./https";
import devicesRouter from "./devices";
import flowsRouter from "./flows";
import tapsRouter from "./taps";
import { apiAuth } from "../middlewares/apiAuth";

const router: IRouter = Router();

// Auth gate runs first. It exempts a fixed list of health, recovery, Home
// Assistant, iSpindel and Kegerator Mode endpoints (middlewares/authExemptions.ts). The
// /admin/auth/* routes are not exempt; the web UI reaches them through the
// same-origin check, so the user can always recover from a lockdown.
router.use(apiAuth);

router.use(healthRouter);
router.use("/admin/auth", authRouter);
router.use("/auth", accountRouter);
router.use(dashboardRouter);
router.use(recipesRouter);
router.use(brewSessionsRouter);
router.use(inventoryRouter);
router.use("/equipment", equipmentRouter);
router.use("/equipment-profiles", equipmentProfilesRouter);
router.use("/admin", adminRouter);
router.use(settingsRouter);
router.use(systemRouter);
router.use(httpsRouter);
router.use(backupRouter);
router.use("/ha", haRouter);
router.use(sensorsRouter);
router.use("/integrations", integrationsRouter);
router.use("/devices", devicesRouter);
router.use("/flows", flowsRouter);
router.use(tapsRouter);

export default router;
