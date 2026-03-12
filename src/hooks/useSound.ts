import { useCallback, useEffect } from 'react';
import { soundService } from '../services/sound';
import { useGameStore } from '../store/gameStore';

export function useSound() {
  const volume = useGameStore((state) => state.settings.volume);

  useEffect(() => {
    soundService.setVolume(volume);
  }, [volume]);

  const initSound = useCallback(async () => {
    await soundService.init();
  }, []);

  const playClick = useCallback(() => soundService.playClick(), []);
  const playSuccess = useCallback(() => soundService.playSuccess(), []);
  const playWarning = useCallback(() => soundService.playWarning(), []);
  const playError = useCallback(() => soundService.playError(), []);
  const playPhaseTransition = useCallback(() => soundService.playPhaseTransition(), []);
  const playCoin = useCallback(() => soundService.playCoin(), []);
  const playTyping = useCallback(() => soundService.playTyping(), []);

  return {
    initSound,
    playClick,
    playSuccess,
    playWarning,
    playError,
    playPhaseTransition,
    playCoin,
    playTyping,
  };
}
