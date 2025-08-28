import { Router } from 'express';
import auth from '../middleware/auth.js';
import { getConversation } from '../controllers/message.controller.js';

const router = Router();
router.get('/:userId', auth, getConversation);

export default router;
