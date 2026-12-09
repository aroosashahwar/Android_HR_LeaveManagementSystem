import express from 'express';
import { getCaptcha, loginUser } from '../controllers/authController.mjs';
const router = express.Router();

router.get('/captcha-base64', getCaptcha);
router.post('/login', loginUser);

export default router;
