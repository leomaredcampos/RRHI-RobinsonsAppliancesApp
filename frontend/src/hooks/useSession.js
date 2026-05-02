// useActivityTimeout.js - Activity-based timeout hook
import { useEffect, useRef } from 'react';

export default function useActivityTimeout(onTimeout, timeoutMinutes = 5) {
  const timeoutRef = useRef(null);
  const lastActivityRef = useRef(Date.now());

  useEffect(() => {
    const timeoutMs = timeoutMinutes * 60 * 1000; // Convert to milliseconds

    const resetTimer = () => {
      lastActivityRef.current = Date.now();
      
      // Clear existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Set new timeout
      timeoutRef.current = setTimeout(() => {
        console.log(`⏰ ${timeoutMinutes} minutes of inactivity - triggering timeout`);
        if (onTimeout) onTimeout();
      }, timeoutMs);

      console.log(`🔄 Activity detected - timer reset (${timeoutMinutes} min)`);
    };

    // Activity event handlers
    const handleActivity = () => {
      resetTimer();
    };

    // List of events to track
    const events = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click',
      'input',
      'change'
    ];

    // Add event listeners
    events.forEach(event => {
      window.addEventListener(event, handleActivity, { passive: true });
    });

    // Initialize timer
    resetTimer();

    // Cleanup
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
      console.log('🧹 Activity timeout cleaned up');
    };
  }, [onTimeout, timeoutMinutes]);

  return null;
}
