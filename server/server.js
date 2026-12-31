import certificateRoutes from './routes/certificateRoutes.js';
import express from 'express';

import path from 'path';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import connectDB from './configs/db.js';
import authRoutes from './routes/authRoutes.js';

dotenv.config();

const app = express();

// Middleware
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// Authentication Routes
app.use('/api/auth', authRoutes);

app.use('/uploads', express.static(path.resolve('uploads')));

app.use('/api/certificates', certificateRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('CertVault API is running');
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
