import { io } from 'socket.io-client';

// Connect to the admin namespace
export const adminSocket = io('/admin', {
  autoConnect: false, // We'll connect it manually when the admin dashboard mounts
  withCredentials: true,
});

// Connect to the customer namespace
export const customerSocket = io('/customer', {
  autoConnect: false,
  withCredentials: true,
});
