import process from 'process';
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Reaction from './models/Reaction.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

// Initialize Socket.io with CORS allowed
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// MongoDB Connection (optional with graceful fallback)
let isMongoConnected = false;
const MONGO_URI = process.env.MONGO_URI;

if (MONGO_URI) {
  mongoose
    .connect(MONGO_URI)
    .then(() => {
      isMongoConnected = true;
      console.log('✅ Connected to MongoDB Atlas');
    })
    .catch((err) => {
      console.warn('⚠️ MongoDB connection error, running in memory-fallback mode:', err.message);
    });
} else {
  console.log('ℹ️ No MONGO_URI provided in .env, running in in-memory mode');
}

// Store active users globally
const activeUsers = {};

// In-memory fallback object for reaction counts
let reactionCounts = { '🚀': 0, '💡': 0, '⚡': 0, '☕': 0 };

// Helper to fetch counts from DB or Memory
async function getReactionCountsArray() {
  if (isMongoConnected) {
    try {
      const docs = await Reaction.find({});
      const dbCounts = { '🚀': 0, '💡': 0, '⚡': 0, '☕': 0 };
      docs.forEach((doc) => {
        dbCounts[doc.emoji] = doc.count;
      });
      return Object.keys(dbCounts).map((emoji) => ({
        emoji,
        count: dbCounts[emoji],
      }));
    } catch (e) {
      console.error('Error reading from DB:', e);
    }
  }

  return Object.keys(reactionCounts).map((emoji) => ({
    emoji,
    count: reactionCounts[emoji],
  }));
}

io.on('connection', async (socket) => {
  console.log(`New recruiter/visitor connected: ${socket.id}`);

  // Assign random starting position and color
  activeUsers[socket.id] = { x: 0, y: 0, color: generateRandomColor() };
  // Send full active users list ONLY to the newly connected user
  socket.emit('users-update', activeUsers);
  // Broadcast to existing users that a new user joined
  socket.broadcast.emit('user-joined', { id: socket.id, user: activeUsers[socket.id] });

  // Emit initial counts to the newly connected user
  const initialCountsArray = await getReactionCountsArray();
  socket.emit('initial-counts', initialCountsArray);

  // Listen for cursor movements - emit lightweight delta instead of full state
  socket.on('cursor-move', (position) => {
    if (activeUsers[socket.id]) {
      activeUsers[socket.id] = { ...activeUsers[socket.id], ...position };
      socket.broadcast.emit('user-moved', { id: socket.id, position });
    }
  });

  // Listen for global reactions
  socket.on('send-reaction', async (reactionData) => {
    const { emoji } = reactionData;
    console.log('SERVER RECEIVED REACTION:', emoji);

    // Increment in DB if connected
    if (isMongoConnected && emoji) {
      try {
        await Reaction.findOneAndUpdate(
          { emoji },
          { $inc: { count: 1 } },
          { upsert: true, new: true }
        );
      } catch (err) {
        console.error('Error saving reaction to DB:', err);
      }
    }

    // Always update in-memory cache as well
    if (reactionCounts[emoji] !== undefined) {
      reactionCounts[emoji]++;
    } else {
      reactionCounts[emoji] = 1;
    }

    io.emit('receive-reaction', {
      id: Date.now() + Math.random(),
      emoji,
      x: reactionData.x,
      y: reactionData.y,
    });
  });

  // Handle disconnects
  socket.on('disconnect', () => {
    console.log(`Visitor disconnected: ${socket.id}`);
    delete activeUsers[socket.id];
    io.emit('user-left', socket.id);
  });
});

function generateRandomColor() {
  const colors = ['#60a5fa', '#c084fc', '#f472b6', '#34d399', '#fbbf24'];
  return colors[Math.floor(Math.random() * colors.length)];
}

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`🚀 Live Portfolio Brain running on port ${PORT}`);
});