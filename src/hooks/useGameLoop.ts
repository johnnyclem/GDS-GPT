import { useEffect, useRef } from 'react';

export function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) return;

    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

export function useGameLoop() {
  const { tick, isPaused, speed } = useGameStore();
  
  const baseDelay = 1000;
  const delay = isPaused ? null : baseDelay / speed;

  useInterval(tick, delay);
}

import { useGameStore } from '../store/gameStore';
