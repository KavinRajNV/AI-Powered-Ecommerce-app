# Ecommerce App

A full-stack ecommerce platform with AI-powered chatbot, admin-user chat, personalized recommendations, and age/gender detection.

## Features
- AI Chatbot for user support and shopping assistance
- Real-time chat between admin and users
- Personalized product recommendations
- Admin dashboard for order, inventory, and user management
- Age and gender detection microservice (Python)
- Vercel-ready deployment for frontend, admin, and backend

## Project Structure
```
- admin/        # Admin dashboard (React, Vite)
- backend/      # Node.js/Express API server
- frontend/     # User-facing frontend (React, Vite)
- Age_Gender_Detection-main/ # Python microservice for age/gender detection
```

## Getting Started

### Prerequisites
- Node.js (18+ recommended)
- Python 3.8+
- MongoDB Atlas or local MongoDB
- Vercel CLI (for deployment)

### Environment Variables
Create a `.env` file in each deployable folder (`backend/`, `frontend/`, `admin/`, `Age_Gender_Detection-main/` if needed) with the required secrets. Example for backend:
```
MONGODB_URI=your_mongodb_uri
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_SECRET_KEY=your_cloudinary_secret
OPENAI_API_KEY=your_openai_key
Email=your_email@gmail.com
Email_password=your_email_password
```

### Local Development
#### Backend
```
cd backend
npm install
npm run dev
```
#### Frontend
```
cd frontend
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
