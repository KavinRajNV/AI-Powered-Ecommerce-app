import express from 'express';
import { addProfile, listProfiles, deleteProfile } from '../controller/profileController.js';

const profileRouter = express.Router();

profileRouter.post('/add', addProfile);
profileRouter.post('/list', listProfiles);
profileRouter.post('/delete', deleteProfile);

export default profileRouter;
