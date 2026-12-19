import { createConversationService, getLatestConversations } from "../service/chat.service.js";


export async function createConversationController(req, res, next) {
  try {
    console.log(req.body)
    const { question, sessionId } = req.body;
    const result = await createConversationService(question, sessionId, req.userId);
    res.status(201).json({ 
        success: true,
        message:"conversation posted succesfully" ,
        data: result
    });
  } catch (error) {
    next(error);
  }
}

export async function getConversationController(req, res, next) {
  try {
    const conversations = await getLatestConversations();
    res.json({ success: true, data: { conversations } });
  } catch (error) {
    next(error);
  }
}