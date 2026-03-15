import express from 'express';
import { addProfile, listProfiles, deleteProfile, getProfiles } from '../controller/profileController.js';
import auth from '../middleware/auth.js';

const profileRouter = express.Router();

profileRouter.post('/add', auth, addProfile);
profileRouter.post('/list', listProfiles);
profileRouter.post('/delete', auth, deleteProfile);
profileRouter.get('/:userId', getProfiles);

export default profileRouter;
