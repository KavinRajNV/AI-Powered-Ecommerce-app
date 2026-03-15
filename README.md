# E-Commerce App

A full-stack e-commerce platform with AI-powered features, real-time chat, and admin management system.


## Tech Stack

- **Frontend:** React + Vite
- **Admin Panel:** React + Vite
- **Backend:** Node.js + Express + Socket.io
- **Database:** MongoDB
- **Storage:** Cloudinary
- **ML Features:** Python (Age/Gender detection, Sales prediction)

## Project Structure

```
├── frontend/          # Customer application
├── admin/             # Admin dashboard
├── backend/           # API server
└── Age_Gender_Detection-main/  # Python ML models
```

## Quick Start

### Backend
```bash
cd backend
npm install
npm run server
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Admin Panel
```bash
cd admin
npm install
npm run dev
```

## Live Deployment

- **Frontend:** [Paste your frontend URL here]
- **Admin Panel:** [Paste your admin panel URL here]

## Features

- AI-powered product recommendations
- Real-time customer & admin chat
- Age/Gender detection for personalization
- Order & return management
- Admin analytics & inventory management
- Email campaigns & notifications

## Environment Setup

Create `.env` files in `backend/`, `frontend/`, and `admin/` directories (see `.env.example` for required variables).

**Note:** `.env` and `.env.production` files are excluded from git for security.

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
