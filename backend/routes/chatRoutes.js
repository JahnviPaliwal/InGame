const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/chatController");

router.get("/chats", ctrl.listConversations);
router.post("/chats/start", ctrl.startConversation);
router.post("/chats/group", ctrl.createGroup);

router.get("/chats/:id", ctrl.getConversation);
router.post("/chats/:id/messages", ctrl.sendMessage);
router.post("/chats/:id/accept", ctrl.acceptRequest);
router.post("/chats/:id/decline", ctrl.declineRequest);
router.post("/chats/:id/clear", ctrl.clearConversation);
router.post("/chats/:id/pin", ctrl.togglePin);
router.post("/chats/:id/leave", ctrl.leaveGroup);
router.delete("/chats/:id", ctrl.deleteConversation);

module.exports = router;
