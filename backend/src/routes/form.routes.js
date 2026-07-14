import { Router } from 'express';
import { saveInteraction, getInteractions, getInteraction } from '../controllers/form.controller.js';

const router = Router();
router.post('/', saveInteraction);
router.get('/', getInteractions);
router.get('/:id', getInteraction);

export default router;
