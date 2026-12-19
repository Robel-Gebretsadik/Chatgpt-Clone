import {
  createSessionService,
  listSessionsService,
  getSessionMessagesService,
  updateSessionTitleService,
  deleteSessionService,
} from "./sessions.service.js";

/** POST /api/sessions */
export async function createSessionController(req, res, next) {
  try {
    const session = await createSessionService(req.userId);
    res.status(201).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
}

/** GET /api/sessions */
export async function listSessionsController(req, res, next) {
  try {
    const sessions = await listSessionsService(req.userId);
    res.json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
}

/** GET /api/sessions/:id/messages */
export async function getSessionMessagesController(req, res, next) {
  try {
    const messages = await getSessionMessagesService(req.params.id, req.userId);
    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
}

/** PATCH /api/sessions/:id */
export async function updateSessionTitleController(req, res, next) {
  try {
    const { title } = req.body;
    const session = await updateSessionTitleService(req.params.id, req.userId, title);
    res.json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
}

/** DELETE /api/sessions/:id */
export async function deleteSessionController(req, res, next) {
  try {
    await deleteSessionService(req.params.id, req.userId);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}
