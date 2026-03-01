import express from 'express';
import { analyzeProfile, listProfiles, deleteProfile } from '../controllers/personalizationController.js';
import upload from '../../middleware/multer.js';

const personalizationRouter = express.Router();

personalizationRouter.post('/analyze', upload.single('image'), analyzeProfile);
personalizationRouter.get('/:userId', listProfiles);
personalizationRouter.delete('/:id', deleteProfile);

export default personalizationRouter;
