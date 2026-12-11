import { Router } from "express";
import { profileController } from "./profile.controller";
import { checkAuth, upload, checkVerified } from "@/core/middlewares";

const router = Router();

// Current user profile & media (must be defined before /:userHandle)
router.patch("/me", checkAuth, checkVerified, profileController.updateUserProfile);
router.delete("/me", checkAuth, checkVerified, profileController.deleteUserProfileConfirm);
router.post("/me/deletion-verification", checkAuth, checkVerified, profileController.sendDeleteUserProfileCode);

router.post("/me/avatar", checkAuth, checkVerified, upload.single("image"), profileController.uploadProfilePic);
router.delete("/me/avatar", checkAuth, checkVerified, profileController.deleteProfilePic);

router.post("/me/banner", checkAuth, checkVerified, upload.single("image"), profileController.uploadBanner);
router.delete("/me/banner", checkAuth, checkVerified, profileController.deleteBanner);

// Public / social profile actions
router.get("/:userHandle", profileController.getUserProfile);
router.post("/:userHandle/follow", checkAuth, checkVerified, profileController.followUser);
router.delete("/:userHandle/follow", checkAuth, checkVerified, profileController.unfollowUser);

export { router as profileRouter };
