import { create } from 'zustand';

interface GameState {
    respawnSignal: number;
    triggerRespawn: () => void;
}

export const useGameStore = create<GameState>((set) => ({
    respawnSignal: 0,
    triggerRespawn: () => set((state) => ({ respawnSignal: state.respawnSignal + 1 })),
}));
