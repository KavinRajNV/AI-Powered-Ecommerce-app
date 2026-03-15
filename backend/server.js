import express from 'express'
import http from 'http'
import { initSocket } from './config/socket.js'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './config/mongodb.js'
import connectCloudinary from './config/cloudinary.js'
import userRouter from './routes/userRoute.js'
import productRouter from './routes/productRoutes.js'
import cartRouter from './routes/cartRoute.js'
import orderRouter from './routes/orderRoute.js'
import aiRouter from './routes/aiRoutes.js'
import chatRouter from './routes/chatRoutes.js'
import profileRouter from './routes/profileRoute.js'
import personalizationRouter from './ml/routes/personalizationRoutes.js'
import recommendationRoutes from './routes/recommendationRoutes.js'
import adminRouter from './routes/adminRoutes.js'
import analyticsRouter from './routes/analyticsRoutes.js'
import aiInsightsRouter from './routes/aiInsightsRoutes.js'
import adminChatRouter from './routes/adminChatRoutes.js'
import adminAIRouter from './routes/adminAIRoutes.js'
import predictionRouter from './routes/predictionRoutes.js'
import inventoryRouter from './routes/inventoryRoutes.js'
import feedbackRouter from './routes/feedbackRoute.js'
import newsletterRouter from './routes/newsletterRoute.js'
import promoEmailRouter from './routes/promoEmailRoute.js'
import emailDemoRouter from './routes/emailDemoRoute.js'
import couponRouter from './routes/couponRoute.js'
import chatSessionRouter from './routes/chatSessionRoutes.js'
import cron from 'node-cron'
import { processSalesPredictions } from './controller/predictionController.js'
import { processAutomatedInventoryAlerts } from './controller/inventoryController.js'
import { initCronJobs } from './utils/cronJobs.js'

//App config

const app = express()
const port = process.env.PORT || 4000
const server = http.createServer(app)

// Read allowed origins from environment variable (comma-separated)
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map(o => o.trim()).filter(Boolean)

// CORS middleware config
app.use(cors({
    origin: function(origin, callback) {
        // Allow requests with no origin (like mobile apps, curl, Postman)
        if (!origin) return callback(null, true)
        if (ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin)) {
            return callback(null, true)
        }
        return callback(new Error('Not allowed by CORS'))
    },
    credentials: true
}))

initSocket(server, ALLOWED_ORIGINS)

connectDB()
connectCloudinary()
initCronJobs() // Initialize AI Cron Jobs (Abandoned Cart, etc.)

//Middlewares
app.use(express.json())
app.use((cors()))

// API endpoints
app.use('/api/user', userRouter);
app.use('/api/product', productRouter);
app.use('/api/cart', cartRouter);
app.use('/api/order', orderRouter);
app.use('/api/feedback', feedbackRouter);
app.use('/api/newsletter', newsletterRouter);
app.use('/api/promo-email', promoEmailRouter);
app.use('/api/demo-email', emailDemoRouter);
app.use('/api/coupon', couponRouter);
app.use('/api/ai', aiRouter);
app.use('/api/chat', chatRouter);
app.use('/api/profile', profileRouter);
app.use('/api/personalization', personalizationRouter);
app.use('/api/recommendation', recommendationRoutes);
app.use('/api/admin', adminRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/ai', aiInsightsRouter);
app.use('/api/admin-ai', adminChatRouter);
app.use('/api/admin-agent', adminAIRouter);
app.use('/api/predict', predictionRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/chat-session', chatSessionRouter);

// AI ALERTS CRON JOB (Every 6 Hours)
cron.schedule("0 */6 * * *", async () => {
    console.log("CRON: Running Automated Business Monitoring...");
    await processSalesPredictions();
    await processAutomatedInventoryAlerts();
});


app.get('/', (req, res) => {
    res.send("API Working")
})

server.listen(port, () => console.log("Server started on PORT : " + port))