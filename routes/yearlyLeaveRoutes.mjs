import express from 'express';
import { getAllYearlyLeaves } from '../controllers/yearlyLeaveController.mjs';
//import { checkRole } from '../routes/roleMiddleware.mjs';

const router = express.Router();

router.get('/', getAllYearlyLeaves);

export default router;
