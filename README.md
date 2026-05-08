Public Transport Pass Management System

A full-stack web application developed to digitize and automate the public transport pass issuing and management process. The system enables passengers to apply, renew, and verify transport passes online while allowing administrators to manage users, approvals, and pass verification efficiently.

🚀 Features
User Registration & Login
Online Transport Pass Application
Pass Renewal System
Admin Dashboard
QR Code-Based Pass Verification
Real-Time Pass Status Tracking
Secure Authentication using JWT
Centralized Database Management
Responsive User Interface
🛠️ Tech Stack
Technology	Usage
React.js	Frontend
Node.js	Backend Runtime
Express.js	Backend Framework
MongoDB Atlas	Database
JWT	Authentication
CSS / Tailwind CSS	Styling
📂 Project Structure
project/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── server.js
│   ├── routes/
│   ├── models/
│   ├── controllers/
│   └── package.json
│
└── README.md
⚙️ Installation
Clone Repository
git clone https://github.com/yourusername/SmartPassTransit.git
Frontend Setup
cd frontend
npm install
npm run dev
Backend Setup
cd backend
npm install
npm start
🔑 Environment Variables

Create a .env file inside backend folder:

MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_secret_key
🌐 MongoDB Connection

This project uses MongoDB Atlas for cloud database storage.

📌 Main Modules
Authentication Module
Pass Management Module
Admin Management Module
QR Verification Module
Payment & Renewal Module
📊 UML Diagrams Included
Use Case Diagram
Class Diagram
Activity Diagram
Sequence Diagram
ER Diagram
🔒 Security Features
JWT Authentication
Password Encryption
Role-Based Access Control
QR Verification
📈 Future Enhancements
Mobile Application
AI-Based Fraud Detection
GPS Integration
SMS/Email Notifications
👨‍💻 Developed By

Haarish Guru

📄 License

This project is developed for educational and academic purposes.
