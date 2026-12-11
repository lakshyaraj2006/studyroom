import { Router } from "express";
import { checkAuth, checkVerified } from "@/core/middlewares";
import { discussionController } from "./discussion.controller";

const router = Router();

router.route("/:discussionId")
    .patch(checkAuth, checkVerified, discussionController.updateDiscussion)
    .delete(checkAuth, checkVerified, discussionController.deleteDiscussion);

export { router as discussionRouter };
