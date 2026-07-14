import { Router } from 'express';
import { getTools } from '../controllers/tools.controller.js';

const router = Router();
router.get('/', getTools);

export default router;
