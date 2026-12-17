import { Router } from "express";
import { getNotifications, markAllRead, markRead } from "../controllers/notification.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").get(verifyJWT, getNotifications);
router.route("/read").patch(verifyJWT, markAllRead);
router.route("/:id/read").patch(verifyJWT, markRead);

export default router;
