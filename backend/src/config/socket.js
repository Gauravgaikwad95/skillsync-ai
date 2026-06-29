import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import logger from '../utils/logger.js';

let io = null;
const userSockets = new Map(); // userId -> Set of socketIds

export function initializeSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
      methods: ['GET', 'POST']
    },
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // Auth middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
    if (!token) return next(new Error('Authentication required'));

    try {
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { userId } = socket;
    logger.info(`Socket connected: ${socket.id} (User: ${userId})`);

    // Track user sockets
    if (!userSockets.has(userId)) userSockets.set(userId, new Set());
    userSockets.get(userId).add(socket.id);

    // Join user room
    socket.join(`user:${userId}`);

    // Admin room
    if (socket.userRole === 'admin') socket.join('admins');

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
      const sockets = userSockets.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) userSockets.delete(userId);
      }
    });

    socket.on('mark_notification_read', (notificationId) => {
      socket.emit('notification_marked_read', notificationId);
    });
  });

  logger.info('✅ Socket.io initialized');
  return io;
}

export function getIO() { return io; }

export function emitToUser(userId, event, data) {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, data);
}

export function emitToAll(event, data) {
  if (!io) return;
  io.emit(event, data);
}

export function emitToAdmins(event, data) {
  if (!io) return;
  io.to('admins').emit(event, data);
}

export function isUserOnline(userId) {
  return userSockets.has(userId) && userSockets.get(userId).size > 0;
}
