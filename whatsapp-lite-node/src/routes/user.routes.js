import { Router } from 'express';
import auth from '../middleware/auth.js';
import { listUsers } from '../controllers/user.controller.js';

const router = Router();
router.get('/', auth, listUsers);

export default router;
