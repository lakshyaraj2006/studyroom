import { Router } from "express";
import { checkAuth, upload, checkVerified } from "@/core/middlewares";
import { checkAuthOptional } from "@/core/middlewares/checkAuthOptional";
import { roomController } from "./room.controller";
import { discussionController } from "../discussions/discussion.controller";

const router = Router();

// Room CRUD
router.route("/")
    .get(checkAuthOptional, roomController.getRooms)
    .post(checkAuth, checkVerified, upload.single("image"), roomController.createRoom);

router.route("/:roomId")
    .get(checkAuthOptional, roomController.getRoom)
    .patch(checkAuth, checkVerified, upload.single("image"), roomController.updateRoom)
    .delete(checkAuth, checkVerified, roomController.deleteRoom);

// Room Membership (define /members/me before /members/:userId)
router.get("/:roomId/members", checkAuth, checkVerified, roomController.getRoomMembersWithStatus);
router.route("/:roomId/members/me")
    .get(checkAuth, checkVerified, roomController.checkMember)
    .post(checkAuth, checkVerified, roomController.joinRoom)
    .delete(checkAuth, checkVerified, roomController.leaveRoom);
router.delete("/:roomId/members/:userId", checkAuth, checkVerified, roomController.removeUser);

// Room Moderation / Blocks
router.route("/:roomId/blocks")
    .get(checkAuth, checkVerified, roomController.getBlockedUsers)
    .post(checkAuth, checkVerified, roomController.blockUser);
router.delete("/:roomId/blocks/:userId", checkAuth, checkVerified, roomController.unblockUser);

// Room Invitations (define /invitations/users/:userId before /invitations/:token)
router.route("/:roomId/invitations")
    .get(checkAuth, checkVerified, roomController.getInvitations)
    .post(checkAuth, checkVerified, roomController.sendInvite);
router.delete("/:roomId/invitations/users/:userId", checkAuth, checkVerified, roomController.revokeInvitation);
router.post("/:roomId/invitations/:token/accept", checkAuth, checkVerified, roomController.acceptInvite);
router.delete("/:roomId/invitations/:token", checkAuth, checkVerified, roomController.rejectInvite);

// Invitable User Search
router.get("/:roomId/invitable-users", checkAuth, checkVerified, roomController.searchUserByNameOrEmail);

// Room Discussions
router.route("/:roomId/discussions")
    .get(checkAuthOptional, discussionController.getDiscussions)
    .post(checkAuth, checkVerified, discussionController.createDiscussion);

export { router as roomRouter };
