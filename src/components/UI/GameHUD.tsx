import { useState, useEffect } from 'react';
import { useTimeStore } from '../../store/timeStore';
import { useGameStore } from '../../store/gameStore';
import { useWeatherStore, type WeatherType } from '../../store/weatherStore';
import { usePlayerStore } from '../../store/playerStore';

import { useVideoStore } from '../../store/videoStore';

const VideoControls = ({ isMobile }: { isMobile: boolean }) => {
    const { isMuted, toggleMute, setVideoId } = useVideoStore();
    const [link, setLink] = useState('');

    const handlePlay = () => {
        if (!link) return;
        let id = '';
        try {
            if (link.includes('youtube.com/watch?v=')) {
                id = link.split('v=')[1].split('&')[0];
            } else if (link.includes('youtu.be/')) {
                id = link.split('youtu.be/')[1].split('?')[0];
            } else if (link.includes('youtube.com/embed/')) {
                id = link.split('embed/')[1].split('?')[0];
            }

            if (id) {
                setVideoId(id);
                setLink('');
            } else {
                alert('Invalid YouTube Link');
            }
        } catch (e) {
            console.error("Error parsing link", e);
        }
    };

    return (
        <>
            <button
                onClick={toggleMute}
                style={{
                    background: isMuted ? '#ff4444' : '#44ff44',
                    border: 'none',
                    padding: '5px 10px',
                    borderRadius: '4px',
                    color: 'white',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '0.8rem',
                    width: isMobile ? '100%' : 'auto'
                }}
            >
                {isMuted ? 'UNMUTE' : 'MUTE'}
            </button>
            <div style={{ display: 'flex', gap: '5px', width: isMobile ? '100%' : 'auto' }}>
                <input
                    type="text"
                    placeholder="YouTube Link..."
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    style={{
                        padding: '5px',
                        borderRadius: '4px',
                        border: '1px solid #555',
                        background: '#222',
                        color: 'white',
                        width: isMobile ? '150px' : '200px',
                        fontSize: '0.8rem'
                    }}
                />
                <button
                    onClick={handlePlay}
                    style={{
                        background: '#2196f3',
                        border: 'none',
                        padding: '5px 10px',
                        borderRadius: '4px',
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                    }}
                >
                    PLAY
                </button>
            </div>
        </>
    );
};

export const GameHUD = () => {
    const { timeOfDay } = useTimeStore();

    const { triggerRespawn } = useGameStore();
    const { currentWeather, setWeather } = useWeatherStore();
    const { hasJetpack, jetpackFuel } = usePlayerStore();
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const cycleWeather = () => {
        const weathers: WeatherType[] = ['clear', 'rain', 'fog', 'snow'];
        const nextIndex = (weathers.indexOf(currentWeather) + 1) % weathers.length;
        setWeather(weathers[nextIndex]);
    };

    const formatTime = (time: number) => {
        const hours = Math.floor(time);
        const minutes = Math.floor((time - hours) * 60);
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12; // Convert 0 to 12
        const displayMinutes = minutes.toString().padStart(2, '0');
        return `${displayHours}:${displayMinutes} ${ampm}`;
    };

    return (
        <>
            <div style={{
                position: 'absolute',
                top: '20px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(0, 0, 0, 0.6)',
                padding: isMobile ? '5px 10px' : '10px 20px',
                borderRadius: '20px',
                color: 'white',
                fontFamily: 'monospace',
                fontSize: isMobile ? '1rem' : '1.5rem',
                fontWeight: 'bold',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(5px)',
                zIndex: 100,
                display: 'flex',
                alignItems: 'center',
                gap: '10px'

            }}>
                <button
                    onClick={cycleWeather}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '1.2rem',
                        marginRight: '5px',
                        padding: '5px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                    title="Change Weather"
                >
                    {currentWeather === 'clear' ? '☀️' : currentWeather === 'rain' ? '🌧️' : currentWeather === 'snow' ? '❄️' : '🌫️'}
                </button>
                <div style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: timeOfDay > 6 && timeOfDay < 18 ? '#FFD700' : '#4B0082',
                    boxShadow: timeOfDay > 6 && timeOfDay < 18 ? '0 0 10px #FFD700' : '0 0 5px #4B0082'
                }} />
                {formatTime(timeOfDay)}
            </div>

            {/* Video Controls */}
            <div style={{
                position: 'absolute',
                top: isMobile ? 'auto' : '80px',
                bottom: isMobile ? '220px' : 'auto',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(0, 0, 0, 0.6)',
                padding: '10px',
                borderRadius: '10px',
                backdropFilter: 'blur(5px)',
                zIndex: 100,
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row',
                gap: '10px',
                alignItems: 'center',
                border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
                <VideoControls isMobile={isMobile} />
            </div>

            {/* Jetpack Fuel Gauge */}
            {hasJetpack && (
                <div style={{
                    position: 'absolute',
                    bottom: isMobile ? '200px' : '20px',
                    right: '20px',
                    width: '20px',
                    height: '150px',
                    background: 'rgba(0, 0, 0, 0.6)',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    backdropFilter: 'blur(5px)',
                    zIndex: 100,
                    display: 'flex',
                    flexDirection: 'column-reverse'
                }}>
                    <div style={{
                        width: '100%',
                        height: `${jetpackFuel}%`,
                        background: jetpackFuel > 20 ? 'linear-gradient(to top, #ffaa00, #ffff00)' : '#ff0000',
                        transition: 'height 0.1s'
                    }} />
                    <div style={{
                        position: 'absolute',
                        bottom: '-25px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        color: 'white',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                        whiteSpace: 'nowrap'
                    }}>
                        FUEL
                    </div>
                </div>
            )}
            <button
                onClick={triggerRespawn}
                style={{
                    position: 'absolute',
                    top: isMobile ? '60px' : '20px',
                    right: '20px',
                    background: 'rgba(255, 0, 0, 0.6)',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    zIndex: 100,
                    backdropFilter: 'blur(5px)',
                }}
            >
                Respawn
            </button>
        </>
    );
};

