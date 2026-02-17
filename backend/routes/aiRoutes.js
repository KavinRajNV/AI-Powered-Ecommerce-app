import express from 'express';
import { semanticSearch } from '../controller/aiController.js';

const aiRouter = express.Router();

aiRouter.post('/semantic-search', semanticSearch);

export default aiRouter;
