import express from 'express';
import { semanticSearch, explainProduct, getOrderStatus } from '../controller/aiController.js';

const aiRouter = express.Router();

aiRouter.post('/semantic-search', semanticSearch);
aiRouter.post('/product-explain', explainProduct);
aiRouter.post('/order-status', getOrderStatus);

export default aiRouter;
