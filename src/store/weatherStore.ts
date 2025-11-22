import { create } from 'zustand';

export type WeatherType = 'clear' | 'rain' | 'fog' | 'snow';

interface WeatherState {
    currentWeather: WeatherType;
    setWeather: (weather: WeatherType) => void;
}

export const useWeatherStore = create<WeatherState>((set) => ({
    currentWeather: 'clear',
    setWeather: (weather) => set({ currentWeather: weather }),
}));
