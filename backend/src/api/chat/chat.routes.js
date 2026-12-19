import express from "express";
import { createConversationController, getConversationController } from "./controller/chat.controller.js";
import { requireAuth } from "../../middleware/auth.middleware.js";

const chatRouter = express.Router();

chatRouter.post("/conversations", requireAuth, createConversationController);
chatRouter.get("/conversations", getConversationController);

export default chatRouter;