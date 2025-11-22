import { create } from 'zustand';

interface PlayerState {
    hasJetpack: boolean;
    jetpackFuel: number; // 0 to 100
    isFlying: boolean;
    isPressingFly: boolean;
    setHasJetpack: (has: boolean) => void;
    setJetpackFuel: (fuel: number) => void;
    setIsFlying: (flying: boolean) => void;
    setPressingFly: (pressing: boolean) => void;
    consumeFuel: (amount: number) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
    hasJetpack: false,
    jetpackFuel: 100,
    isFlying: false,
    isPressingFly: false,
    setHasJetpack: (has) => set({ hasJetpack: has }),
    setJetpackFuel: (fuel) => set({ jetpackFuel: fuel }),
    setIsFlying: (flying) => set({ isFlying: flying }),
    setPressingFly: (pressing) => set({ isPressingFly: pressing }),
    consumeFuel: (amount) => set((state) => ({
        jetpackFuel: Math.max(0, state.jetpackFuel - amount)
    })),
}));
