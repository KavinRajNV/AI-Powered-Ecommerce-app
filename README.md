# Forever Fashion - MERN Ecommerce Platform

A full-stack, production-ready ecommerce platform with AI-powered chatbot, real-time admin-user chat, personalized recommendations, and advanced features like age/gender detection, analytics, and inventory management.

## Features

### For Customers
- **AI Fashion Assistant (Vision)** - Intelligent chatbot for shopping guidance
- **Personalized Recommendations** - Style-based product suggestions
- **Real-time Chat** - Connect with support team
- **Smart Search** - AI-powered product discovery
- **Order Management** - Track orders, initiate returns/exchanges
- **Multi-language Support** - i18n ready
- **Secure Payments** - Razorpay integration

### For Admin
- **Dashboard Analytics** - Sales, revenue, topproducts
- **Inventory Management** - Stock tracking, automated alerts
- **Order Management** - Process, fulfill, track orders
- **User Support** - Real-time chat with customers
- **AI Insights** - Sales predictions, customer analytics
- **Email Campaigns** - Newsletter and promo emails
- **Coupon Management** - Create and manage discounts

### Technical Features
- **Socket.io** - Real-time messaging and notifications
- **OpenAI Integration** - AI-powered chatbot responses
- **Cloudinary** - Image upload and optimization
- **MongoDB** - NoSQL database
- **JWT Authentication** - Secure token-based auth

## Project Structure
```
├── admin/                      # Admin dashboard (React + Vite)
├── frontend/                   # Customer frontend (React + Vite)
├── backend/                    # API server (Express.js + Socket.io)
├── Age_Gender_Detection-main/  # Python ML microservice
├── DEPLOYMENT_GUIDE.md         # Step-by-step deployment instructions
└── README.md                   # This file
```

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    PRODUCTION DEPLOYMENT                 │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  Frontend (Vercel)      Admin (Vercel)   Backend (Render)│
│  React + Vite           React + Vite     Node + Express  │
│  ↓                      ↓                ↓               │
│  HTTPS                  HTTPS            HTTPS + WSS     │
│  ↓                      ↓                ↓               │
│  └──────────────────────┴────────────────┘               │
│                         │                                 │
│                         ↓                                 │
│                   MongoDB Atlas                           │
│                   Cloudinary CDN                          │
│                   Redis (optional)                        │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

## Getting Started

### Prerequisites
- **Node.js** 18+ ([Download](https://nodejs.org/))
- **MongoDB Atlas** (Free tier available: [Create Account](https://www.mongodb.com/cloud/atlas))
- **Git** ([Download](https://git-scm.com/))
- **Cloudinary Account** (Free tier: [Sign Up](https://cloudinary.com/))
- **OpenAI API Key** (Optional for AI features: [Get Key](https://platform.openai.com/))

### Quick Start - Local Development

#### 1. Clone Repository
```bash
git clone <your-repo-url>
cd ecommerce-app
```

#### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run server    # starts on http://localhost:4000
```

#### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env.local
# Set VITE_BACKEND_URL=http://localhost:4000
npm run dev       # starts on http://localhost:5173
```

#### 4. Admin Setup
```bash
cd admin
npm install
cp .env.example .env.local
# Set VITE_BACKEND_URL=http://localhost:4000
npm run dev       # starts on http://localhost:5174
```

### Access Locally
- **Frontend:** http://localhost:5173
- **Admin:** http://localhost:5174 (login with admin credentials from `.env`)
- **Backend API:** http://localhost:4000

## Environment Variables

### Backend (`backend/.env`)
Create from `backend/.env.example`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_SECRET_KEY=your_secret_key
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=your_openai_key
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
Email=your_email@gmail.com
Email_password=your_app_password
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174
PORT=4000
```

### Frontend/Admin (`frontend/.env.local` and `admin/.env.local`)
```
VITE_BACKEND_URL=http://localhost:4000
```

## Deployment

### ⚠️ Important: Read [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) before deploying!

**Quick Summary:**
- **Backend:** Deploy to [Render.com](https://render.com)
- **Frontend:** Deploy to [Vercel.com](https://vercel.com)
- **Admin:** Deploy to [Vercel.com](https://vercel.com)

For detailed step-by-step instructions, see [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md).

## API Documentation

### Base URL (Production)
```
https://your-backend.onrender.com
```

### Key Endpoints
- `POST /api/user/login` - User authentication
- `GET /api/product/list` - Get products
- `POST /api/cart/add` - Add to cart
- `POST /api/order/place` - Place order
- `WebSocket /socket.io` - Real-time socket connection

For full API docs, check `/api/` routes in `backend/routes/`.

## Build & Optimization

### Build Frontend
```bash
cd frontend
npm run build
npm run preview  # Preview built version
```

### Build Admin
```bash
cd admin
npm run build
npm run preview
```

### Check for Errors
```bash
npm run lint
```

## Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, Vite, Tailwind CSS, Socket.io-client |
| **Admin** | React 19, Vite, Tailwind CSS, Recharts |
| **Backend** | Node.js, Express 5, Socket.io, MongoDB |
| **Database** | MongoDB Atlas |
| **Auth** | JWT tokens |
| **API** | REST + WebSocket (Socket.io) |
| **CDN** | Cloudinary |
| **Payments** | Razorpay, Stripe |
| **AI** | OpenAI GPT |
| **Email** | Nodemailer (Gmail SMTP) |

## Git Workflow

```bash
# 1. Create a feature branch
git checkout -b feature/your-feature

# 2. Make changes and commit
git add .
git commit -m "Add: description"

# 3. Push to GitHub
git push origin feature/your-feature

# 4. Create Pull Request and merge
```

## Troubleshooting

### Backend won't start
- Check if port 4000 is available
- Verify `.env` has all required variables
- Check MongoDB connection string

### Frontend shows blank screen
- Check VITE_BACKEND_URL in `.env.local`
- Clear browser cache
- Check browser console for errors (F12)
- Verify backend is running

### Socket.io not connecting
- Check CORS settings in backend
- Verify Socket.io connection URL
- Check for firewall/proxy issues
- Look at Network tab in DevTools

## Security Considerations

✅ **Implemented**
- JWT token authentication
- CORS protection
- Environment variables for secrets
- Password hashing with bcrypt
- Secure API routes with middleware

⚠️ **Before Production**
- [ ] Enable HTTPS everywhere
- [ ] Use strong JWT_SECRET
- [ ] Set secure environment variables on Render/Vercel
- [ ] Enable MongoDB IP whitelist
- [ ] Set up SSL certificates
- [ ] Use rate limiting for APIs
- [ ] Enable logging and monitoring

## Performance Tips

- Images are optimized via Cloudinary
- Frontend uses Vite for fast builds
- Database queries are indexed
- Implement caching for frequently accessed data
- Use CDN for static assets

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - Feel free to use this project!

## Support

For issues or questions:
1. Check [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
2. Review error logs
3. Check GitHub Issues
4. Contact the development team

---

**Built with ❤️ using MERN Stack**

**Last Updated:** March 2026

npm install
npm run dev
```
#### Admin
```
cd admin
npm install
npm run dev
```
#### Age/Gender Detection (Python)
```
cd Age_Gender_Detection-main
python -m venv venv
venv\Scripts\activate  # On Windows
pip install -r requirements.txt
python main.py
```

## Deployment
Each folder (`admin`, `frontend`, `backend`) contains a `vercel.json` for Vercel deployment.

## Security
- All secrets must be stored in `.env` files (never commit them!)
- `.gitignore` is set up to exclude `.env`, `node_modules`, and Python virtual environments

## License
MIT
