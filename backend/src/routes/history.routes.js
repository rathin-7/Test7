import { Router } from 'express';
import { getHistory, searchHCPs, searchMaterials } from '../controllers/history.controller.js';

const router = Router();
router.get('/', getHistory);
router.get('/hcp', searchHCPs);
router.get('/materials', searchMaterials);

export default router;
