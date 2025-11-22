import { create } from 'zustand';

interface TimeState {
    timeOfDay: number; // 0 to 24
    timeSpeed: number; // Multiplier for real-time seconds to game minutes
    isPlaying: boolean;
    setTime: (time: number) => void;
    updateTime: (delta: number) => void;
    togglePlay: () => void;
}

export const useTimeStore = create<TimeState>((set) => ({
    timeOfDay: 12, // Start at noon
    timeSpeed: 1, // 1 real second = 1 game minute (adjust as needed)
    isPlaying: true,
    setTime: (time) => set({ timeOfDay: time }),
    updateTime: (delta) =>
        set((state) => {
            if (!state.isPlaying) return state;
            // delta is in seconds. 
            // If timeSpeed is 1, we want 1 second -> 1 minute of game time.
            // 1 day = 24 hours = 1440 minutes.
            // So 1 game hour = 60 real seconds.
            // 24 game hours = 1440 real seconds = 24 minutes.

            // Let's make it a bit faster: 1 real second = 10 game minutes?
            // No, let's stick to a reasonable default: 1 real second = 0.1 game hours (6 mins)
            // So 24 hours takes 240 seconds (4 minutes).
            const addedHours = (delta * state.timeSpeed) / 60;
            let newTime = state.timeOfDay + addedHours;
            if (newTime >= 24) newTime -= 24;
            return { timeOfDay: newTime };
        }),
    togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
}));
