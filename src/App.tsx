import { Canvas } from '@react-three/fiber';
import { KeyboardControls, Loader } from '@react-three/drei';
import { Suspense, useRef, useState, useEffect, useMemo } from 'react';
import { Experience } from './components/Experience';


import { GameHUD } from './components/UI/GameHUD';
import { DevShortcuts } from './components/Utils/DevShortcuts';
import { MobileControls } from './components/UI/MobileControls';
import { Minimap } from './components/UI/Minimap';
import { ControlsHelp } from './components/UI/ControlsHelp';

export default function App() {
  const [started, setStarted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const crowdAudioRef = useRef<HTMLAudioElement>(null);

  const map = useMemo(() => [
    { name: 'forward', keys: ['ArrowUp', 'w', 'W'] },
    { name: 'backward', keys: ['ArrowDown', 's', 'S'] },
    { name: 'left', keys: ['ArrowLeft', 'a', 'A'] },
    { name: 'right', keys: ['ArrowRight', 'd', 'D'] },
    { name: 'jump', keys: ['Space'] },
    { name: 'interact', keys: ['e', 'E'] },
    { name: 'run', keys: ['Shift'] },
    { name: 'fly', keys: ['z', 'Z', 'KeyZ'] },
  ], []);

  const handleStart = () => {
    setStarted(true);

    if (audioRef.current) {
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(e => console.error("Audio play failed:", e));
    }

    if (crowdAudioRef.current) {
      crowdAudioRef.current.volume = 0.4;
      crowdAudioRef.current.play().catch(e => console.error("Crowd Audio play failed:", e));
    }
  };

  // Fix for stuck keys on window blur (Alt-Tab)
  useEffect(() => {
    const handleBlur = () => {
      // Dispatch keyup for all movement keys to prevent sticking
      ['w', 'a', 's', 'd', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', ' ', 'Shift'].forEach(key => {
        window.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
      });
    };

    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, []);

  return (
    <>
      {!started && (

        <div
          onClick={handleStart}
          style={{
            position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh',
            background: 'rgba(0,0,0,0.8)', color: 'white', display: 'flex',
            alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
            zIndex: 1000, cursor: 'pointer'
          }}
        >
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Ghost Town Riders</h1>
          <p style={{ fontSize: '1.5rem' }}>Click to Start</p>
        </div>
      )}

      {started && <GameHUD />}
      {started && <DevShortcuts />}
      {started && <MobileControls />}
      {started && <Minimap />}
      {started && <ControlsHelp />}

      <KeyboardControls map={map}>
        <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', background: '#000' }}>
          <Canvas
            shadows
            camera={{ position: [0, 5, 10], fov: 50 }}
            style={{ width: '100%', height: '100%', display: 'block' }}
          >
            <Suspense fallback={null}>
              {started && <Experience />}
            </Suspense>
          </Canvas>
          <Loader />
          <audio ref={audioRef} src="/sounds/background_ambience.wav" loop preload="auto" />
          <audio ref={crowdAudioRef} src="/sounds/crowd_ambience.wav" loop preload="auto" />
        </div>
      </KeyboardControls>
    </>
  );
}


