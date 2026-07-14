import { Router } from 'express';
import { sendMessage, getChatHistory } from '../controllers/chat.controller.js';

const router = Router();
router.post('/', sendMessage);
router.get('/history/:sessionId', getChatHistory);

export default router;
