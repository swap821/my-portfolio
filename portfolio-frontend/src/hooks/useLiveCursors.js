import { useEffect, useState, useRef } from 'react';
import { socket } from '../socket';

export const useLiveCursors = () => {
  const socketRef = useRef(socket);
  const [activeUsers, setActiveUsers] = useState({});
  const [reactions, setReactions] = useState([]);

  useEffect(() => {
    // If not connected yet, connect it
    if (!socket.connected) {
      socket.connect();
    }

    socket.on('users-update', (users) => {
      const others = { ...users };
      if (socket.id && others[socket.id]) {
        delete others[socket.id];
      }
      setActiveUsers(others);
    });

    socket.on('user-joined', ({ id, user }) => {
      if (id !== socket.id) {
        setActiveUsers((prev) => ({ ...prev, [id]: user }));
      }
    });

    socket.on('user-moved', ({ id, position }) => {
      if (id !== socket.id) {
        setActiveUsers((prev) => {
          if (!prev[id]) return prev;
          return {
            ...prev,
            [id]: { ...prev[id], ...position },
          };
        });
      }
    });

    socket.on('user-left', (id) => {
      setActiveUsers((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    });

    socket.on('receive-reaction', (reaction) => {
      setReactions((prev) => [...prev, reaction]);
      setTimeout(() => {
        setReactions((prev) => prev.filter((r) => r.id !== reaction.id));
      }, 3000); 
    });

    let lastEmitTime = 0;
    const throttleDelay = 30; // Fast 30ms throttle for smooth multiplayer

    const handleMouseMove = (e) => {
      const position = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      };

      const now = Date.now();
      if (now - lastEmitTime > throttleDelay) {
        if (socket.connected) {
          socket.emit('cursor-move', position);
          lastEmitTime = now;
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      socket.off('users-update');
      socket.off('user-joined');
      socket.off('user-moved');
      socket.off('user-left');
      socket.off('receive-reaction');
    };
  }, []);

  const sendReaction = (emoji, x, y) => {
    if (socket.connected) {
      socket.emit('send-reaction', { emoji, x, y });
    }
  };

  return { socket: socketRef, activeUsers, reactions, sendReaction };
};