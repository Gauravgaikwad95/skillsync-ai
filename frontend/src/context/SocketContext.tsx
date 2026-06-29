import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { io, type Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

interface SocketContextType {
  socket: Socket | null;
}

const SocketContext = createContext<SocketContextType>({ socket: null });

export function SocketProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      return;
    }

    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const WS_URL = import.meta.env.VITE_WS_URL || window.location.origin;

    socketRef.current = io(WS_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    const socket = socketRef.current;

    socket.on('connect', () => {
      console.log('🔌 Socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('🔌 Socket disconnected');
    });

    socket.on('new_notification', (notification) => {
      // Show toast for real-time notifications
      const icons: Record<string, string> = {
        ats_score_ready: '📊',
        ai_feedback_ready: '🤖',
        interview_completed: '🎯',
        welcome: '🎉',
        achievement_unlocked: '🏆'
      };

      const icon = icons[notification.type] || '🔔';
      toast(`${icon} ${notification.title}`, {
        duration: 5000,
        style: {
          background: '#1a1a2e',
          color: '#fff',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          borderRadius: '12px',
          fontSize: '14px'
        }
      });

      // Dispatch custom event for notification badge update
      window.dispatchEvent(new CustomEvent('new_notification', { detail: notification }));
    });

    socket.on('connect_error', (error) => {
      console.warn('Socket connection error:', error.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated]);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
