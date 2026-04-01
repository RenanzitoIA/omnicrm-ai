import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { routes } from './routes';
import * as websocket from './websocket';
import { scheduler } from './scheduler';
import { errorHandler } from './middleware/errorHandler';
import { securityHeaders, requestLogger } from './middleware/security';
import { registrarTodosAgentes } from './agents';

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

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(securityHeaders);
app.use(requestLogger);

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version || '1.0.0'
  });
});

app.get('/api', (req, res) => {
  res.json({ 
    message: 'OmniCRM AI API', 
    version: '1.0.0',
    docs: '/api/docs'
  });
});

app.use('/api', routes);
app.use('/webhook', routes);

app.use(errorHandler);

const PORT = process.env.PORT || 3001;

io.on('connection', (socket) => {
  websocket.handleConnection(socket, io);
});

registrarTodosAgentes();
scheduler.start();

httpServer.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════╗
║          OmniCRM AI Backend Started               ║
║           http://localhost:${PORT}                  ║
╚═══════════════════════════════════════════════════╝
  `);
});

export { app, io };