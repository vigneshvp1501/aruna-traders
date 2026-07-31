import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import * as jwt from 'jsonwebtoken';
import { env } from './config/env';

let io: Server;

export const initializeSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: env.FRONTEND_URL,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });
  
  (global as any).__socketIoInstance = io;


  const adminNamespace = io.of('/admin');

  adminNamespace.use((socket: Socket, next) => {
    try {
      // In a real scenario, this would come from the connection payload
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));

      const decoded = jwt.verify(token, env.JWT_SECRET) as any;
      
      // Ensure only authorized roles can connect to admin sockets
      if (['admin', 'sales', 'super_admin'].includes(decoded.role)) {
        socket.data.user = decoded;
        next();
      } else {
        next(new Error('Forbidden: Insufficient privileges'));
      }
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  adminNamespace.on('connection', (socket) => {
    console.log(`Admin connected via Socket.IO: ${socket.data.user.id}`);

    socket.on('disconnect', () => {
      console.log(`Admin disconnected: ${socket.data.user.id}`);
    });
  });

  const customerNamespace = io.of('/customer');

  customerNamespace.use((socket: Socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));

      const decoded = jwt.verify(token, env.JWT_SECRET) as any;
      socket.data.user = decoded;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  customerNamespace.on('connection', (socket) => {
    const userId = socket.data.user.id;
    socket.join(`user_${userId}`);
    console.log(`Customer connected via Socket.IO: ${userId}`);

    socket.on('disconnect', () => {
      console.log(`Customer disconnected: ${userId}`);
    });
  });

  console.log('Socket.IO initialized');
};

export const getIo = () => {
  const instance = (global as any).__socketIoInstance || io;
  if (!instance) {
    throw new Error('Socket.io not initialized!');
  }
  return instance;
};
