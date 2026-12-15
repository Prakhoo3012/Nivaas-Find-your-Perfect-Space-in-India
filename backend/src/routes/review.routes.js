import { Router } from "express";
import { createReview, getPropertyReviews } from "../controllers/review.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/property/:id").get(getPropertyReviews);
router.route("/create").post(verifyJWT, createReview);

export default router