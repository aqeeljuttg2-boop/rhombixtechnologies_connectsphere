# ConnectSphere - Modern Social Media Platform
## Production Architecture & Portfolio Guide

This blueprint details the complete, production-ready architecture of **ConnectSphere**, a modern high-density social networking platform. Below is the full system design, backend setup, Mongoose schemas, real-time WebSocket implementation, and deployment steps suitable for a senior-level software portfolio.

---

## 1. Directory & Folder Structure

### Full-Stack Architecture Layout

```text
connectsphere/
├── backend/                       # Node.js + Express + Socket.io Server
│   ├── config/
│   │   ├── db.js                  # MongoDB / Mongoose connection
│   │   └── cloudinary.js          # Cloudinary Media SDK config
│   ├── middleware/
│   │   ├── auth.js                # JWT verification middleware
│   │   └── errorHandler.js        # Global error boundary handlers
│   ├── models/                    # Mongoose database schemas
│   │   ├── User.js
│   │   ├── Post.js
│   │   ├── Comment.js
│   │   ├── Message.js
│   │   └── Notification.js
│   ├── routes/                    # Express REST routes
│   │   ├── auth.js
│   │   ├── posts.js
│   │   ├── users.js
│   │   ├── messages.js
│   │   └── notifications.js
│   ├── sockets/
│   │   └── chatSocket.js          # Socket.io event-based handlers
│   ├── .env.example
│   ├── server.js                  # App Entry & Socket.io server
│   └── package.json
│
├── frontend/                      # Next.js 15+ App Router / React
│   ├── app/
│   │   ├── globals.css            # Tailwind + Custom utilities
│   │   ├── layout.tsx             # Root page shell & fonts
│   │   └── page.tsx               # Master router dashboard coordinate
│   ├── components/                # Reusable high-density widgets
│   │   ├── ChatWindow.tsx         # Real-time chat & AI Prompt chips
│   │   ├── CommentBox.tsx         # Nested replies comment box
│   │   ├── Navbar.tsx             # Brand header with search and tools
│   │   ├── NotificationPanel.tsx  # Dynamic notify logs
│   │   ├── PostCard.tsx           # Timeline post cards with micro-actions
│   │   ├── ProfileHeader.tsx      # Cover, avatar, stats banner
│   │   ├── Sidebar.tsx            # Left navigational lists with badges
│   │   └── UserCard.tsx           # Suggested followers connect buttons
│   ├── context/
│   │   └── AppContext.tsx         # Global state client database client
│   ├── public/                    # Static image/video assets
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
```

---

## 2. Installation & Quickstart Commands

### Backend Initialization
```bash
# Navigate to backend and install core dependencies
cd backend
npm init -y
npm install express mongoose socket.io jsonwebtoken bcryptjs dotenv cors cloudinary multer multer-storage-cloudinary

# Install dev tools
npm install -D nodemon
```

### Frontend Setup (Vite / Next.js)
```bash
# Navigate to frontend and install layout components
cd ../frontend
npm install lucide-react motion clsx tailwind-merge
```

---

## 3. Database Connection & Schemas (Mongoose)

### Database Bootstrap (`backend/config/db.js`)
```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
```

### Models & Schemas

#### User Schema (`backend/models/User.js`)
```javascript
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  avatar: { type: String, default: 'https://picsum.photos/seed/default/150/150' },
  coverImage: { type: String, default: '' },
  bio: { type: String, default: '', maxLength: 160 },
  location: { type: String, default: '' },
  website: { type: String, default: '' },
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isPrivate: { type: Boolean, default: false },
  whoCanRequest: { type: String, enum: ['everyone', 'friends_of_friends'], default: 'everyone' },
  whoCanViewPosts: { type: String, enum: ['everyone', 'friends'], default: 'everyone' },
  blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  reportedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
```

#### Post Schema (`backend/models/Post.js`)
```javascript
const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true, trim: true },
  mediaUrl: { type: String, default: '' },
  mediaType: { type: String, enum: ['image', 'video', ''], default: '' },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  sharesCount: { type: Number, default: 0 },
  savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

module.exports = mongoose.model('Post', PostSchema);
```

#### Comment Schema (`backend/models/Comment.js`)
```javascript
const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  text: { type: String, required: true, trim: true },
  replies: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Comment', CommentSchema);
```

#### Message Schema (`backend/models/Message.js`)
```javascript
const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, trim: true },
  status: { type: String, enum: ['unseen', 'seen'], default: 'unseen' },
}, { timestamps: true });

module.exports = mongoose.model('Message', MessageSchema);
```

#### Notification Schema (`backend/models/Notification.js`)
```javascript
const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['like', 'comment', 'friend_request', 'message', 'mention'], required: true },
  readStatus: { type: Boolean, default: false },
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
  commentText: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);
```

---

## 4. Secure Authentication & Middleware

### JWT Sign Middleware (`backend/middleware/auth.js`)
```javascript
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. Security Token missing.' });
  }

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid authentication credentials.' });
  }
};

module.exports = authMiddleware;
```

### Password Encryption during Registration (`backend/routes/auth.js`)
```javascript
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

router.post('/register', async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    const emailExist = await User.findOne({ email });
    if (emailExist) return res.status(400).json({ error: 'Email already registered' });

    // Hashing pass code
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      username,
      email,
      password: hashedPassword
    });

    const savedUser = await newUser.save();
    const token = jwt.sign({ id: savedUser._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: savedUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
```

---

## 5. Real-Time Features using WebSockets (Socket.io)

### WebSocket Gateway Setup (`backend/sockets/chatSocket.js`)
```javascript
module.exports = (io) => {
  let activeConnections = {}; // Map of userIds to SocketIds

  io.on('connection', (socket) => {
    console.log(`Socket client connected: ${socket.id}`);

    // Map verified user id to socket instance
    socket.on('register_user', (userId) => {
      activeConnections[userId] = socket.id;
      io.emit('user_status_changed', { userId, status: 'online' });
    });

    // Handle messaging pipelines
    socket.on('private_message', ({ senderId, receiverId, text }) => {
      const targetSocketId = activeConnections[receiverId];
      if (targetSocketId) {
        socket.to(targetSocketId).emit('new_message_received', { senderId, text });
      }
    });

    // Handle typing states
    socket.on('typing_started', ({ senderId, receiverId }) => {
      const targetSocketId = activeConnections[receiverId];
      if (targetSocketId) {
        socket.to(targetSocketId).emit('peer_typing_state', { senderId, isTyping: true });
      }
    });

    socket.on('typing_stopped', ({ senderId, receiverId }) => {
      const targetSocketId = activeConnections[receiverId];
      if (targetSocketId) {
        socket.to(targetSocketId).emit('peer_typing_state', { senderId, isTyping: false });
      }
    });

    socket.on('disconnect', () => {
      const disconnectedUserId = Object.keys(activeConnections).find(
        key => activeConnections[key] === socket.id
      );
      if (disconnectedUserId) {
        delete activeConnections[disconnectedUserId];
        io.emit('user_status_changed', { userId: disconnectedUserId, status: 'offline' });
      }
      console.log(`Socket client disconnected: ${socket.id}`);
    });
  });
};
```

---

## 6. Multimedia Upload Integrations (Cloudinary)

### Storage Configuration (`backend/config/cloudinary.js`)
```javascript
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'connectsphere_uploads',
    allowed_formats: ['jpg', 'png', 'jpeg', 'mp4'],
    resource_type: 'auto'
  }
});

const uploadParser = multer({ storage });
module.exports = uploadParser;
```

---

## 7. Production Deployment Guide

### A. Environment Config Files (`.env`)
Configure credentials in your environment configurations:
```env
PORT=3000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/connectsphere
JWT_SECRET=supersecretjwtauthenticationkeys ConnectSphere
CLOUDINARY_CLOUD_NAME=my_cloudinary_cloud_name
CLOUDINARY_API_KEY=my_cloudinary_api_key
CLOUDINARY_API_SECRET=my_cloudinary_api_secret
GEMINI_API_KEY=my_gemini_copilot_secret
```

### B. Dockerizing ConnectSphere for Google Cloud Run / VPS
Create a unified `Dockerfile` in the root of your Node server:
```dockerfile
FROM node:20-alpine
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### C. Build & Deploy Command Workflow
```bash
# Build docker container
docker build -t gcr.io/my-gcp-project/connectsphere-backend:v1 .

# Push image to Container Registry
docker push gcr.io/my-gcp-project/connectsphere-backend:v1

# Deploy directly to Cloud Run
gcloud run deploy connectsphere-backend \
  --image gcr.io/my-gcp-project/connectsphere-backend:v1 \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```
