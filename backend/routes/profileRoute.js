import express from 'express';
import { addProfile, listProfiles, deleteProfile, getProfiles } from '../controller/profileController.js';
import auth from '../middleware/auth.js';

const profileRouter = express.Router();

profileRouter.post('/add', addProfile);
profileRouter.post('/list', listProfiles);
profileRouter.post('/delete', deleteProfile);
profileRouter.get('/user', getProfiles);
profileRouter.get('/:userId', getProfiles);

export default profileRouter;
