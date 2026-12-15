import { Router } from "express";
import { changePassword, dashboardInfo, getCurrentUser, loginUser, logoutUser, refreshAccessToken, toggleWishlist, updateAvatar, updateProfile, userRegister } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { changePasswordLimiter, loginLimiter, registerLimiter } from "../middlewares/rateLimit.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

export const router = Router();

router.route("/register").post(
    registerLimiter,
    upload.fields([
    {
        name: "avatar",
        maxCount: 1
    }
]), 
userRegister
)

router.route("/login").post(loginLimiter, upload.none(), loginUser)

// Secured Routes
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/current-user").get(verifyJWT, getCurrentUser)
router.route("/dashboard").get(verifyJWT, dashboardInfo)
router.route("/update-profile").patch(verifyJWT, updateProfile)
router.route("/avatar").patch(verifyJWT, upload.single("avatar"), updateAvatar)
router.route("/change-password").patch(verifyJWT, changePasswordLimiter, changePassword)
router.route("/wishlist/:propertyId").post(verifyJWT, toggleWishlist)

// Uses the refresh token itself, so no verifyJWT
router.route("/refreshToken").post(refreshAccessToken)

export default router