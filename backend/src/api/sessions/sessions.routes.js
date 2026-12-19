import express from "express";
import {
  createSessionController,
  listSessionsController,
  getSessionMessagesController,
  updateSessionTitleController,
  deleteSessionController,
} from "./sessions.controller.js";
import { requireAuth } from "../../middleware/auth.middleware.js";

const sessionsRouter = express.Router();

// All session routes require authentication
sessionsRouter.use(requireAuth);

sessionsRouter.post("/", createSessionController);
sessionsRouter.get("/", listSessionsController);
sessionsRouter.get("/:id/messages", getSessionMessagesController);
sessionsRouter.patch("/:id", updateSessionTitleController);
sessionsRouter.delete("/:id", deleteSessionController);

export default sessionsRouter;
