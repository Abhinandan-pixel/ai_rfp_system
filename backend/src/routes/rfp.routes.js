import { Router } from 'express';
import { createRFPFromText, getAllRFPs, getRFPById, compareRfpPropasals, getRfpSummary } from '../controllers/rfp.controller.js';

const router = Router();

router.get('/', getAllRFPs);
router.post('/chat', createRFPFromText);
router.get('/summary', getRfpSummary);
router.get('/compare/:rfpId', compareRfpPropasals);
router.get('/:id', getRFPById);

export default router;
