import { create } from 'zustand';

interface VideoState {
    videoId: string;
    isMuted: boolean;
    setVideoId: (id: string) => void;
    toggleMute: () => void;
    setIsMuted: (muted: boolean) => void;
}

export const useVideoStore = create<VideoState>((set) => ({
    videoId: 'kC5PwG8Ebw8', // Default video
    isMuted: true,
    setVideoId: (id) => set({ videoId: id }),
    toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
    setIsMuted: (muted) => set({ isMuted: muted }),
}));
