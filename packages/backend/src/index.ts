import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { routes } from './routes';
import * as websocket from './websocket';
import { scheduler } from './scheduler';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', routes);
app.use('/webhook', routes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

const PORT = process.env.PORT || 3001;

io.on('connection', (socket) => {
  websocket.handleConnection(socket, io);
});

scheduler.start();

httpServer.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════╗
║          🚀 OmniCRM AI Backend Started            ║
║           http://localhost:${PORT}                  ║
╚═══════════════════════════════════════════════════╝
  `);
});

export { app, io };