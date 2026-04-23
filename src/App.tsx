import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, RefreshCw } from 'lucide-react';

const TRACKS = [
  {
    title: "Cybernetic Horizon (AI Gen)",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    title: "Neon Streets (AI Gen)",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    title: "Digital Mirage (AI Gen)",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

const GRID_SIZE = 20;
const CELL_SIZE = 22;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 150;

type Point = { x: number; y: number };

export default function App() {
  // Game State
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isGamePaused, setIsGamePaused] = useState(false);

  // Music Player State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- Music Player Logic ---
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const skipBack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [currentTrackIndex]);

  // --- Snake Game Logic ---
  const spawnFood = useCallback(() => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      // Ensure food doesn't spawn on snake
      // eslint-disable-next-line no-loop-func
      if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    setFood(newFood);
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsGamePaused(false);
    spawnFood();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (gameOver) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (direction.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
          if (direction.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
          if (direction.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
          if (direction.x !== -1) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          setIsGamePaused(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, gameOver]);

  useEffect(() => {
    if (gameOver || isGamePaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + direction.x,
          y: head.y + direction.y
        };

        // Check walls
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          spawnFood();
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameLoop = setInterval(moveSnake, Math.max(INITIAL_SPEED - score, 50));
    return () => clearInterval(gameLoop);
  }, [direction, food, gameOver, isGamePaused, score, spawnFood]);

  return (
    <div className="flex flex-col min-h-screen p-6 bg-slate-950 gap-6 font-sans">
      <header className="flex justify-between items-center w-full max-w-6xl mx-auto">
        <div className="flex flex-col">
          <h1 className="text-3xl font-black tracking-tighter neon-text-cyan italic uppercase">Cybersonic.io</h1>
          <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">v4.2.0 // Neural Link Active</p>
        </div>
        <div className="flex items-center gap-8">
          <div className="text-right">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Core Temperature</p>
            <p className="font-mono neon-text-pink">42°C [STABLE]</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">High Score</p>
            <p className="font-mono text-xl text-white">12,450</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row gap-6 items-start justify-center w-full max-w-7xl mx-auto overflow-hidden">
        
        {/* Left Column: Library & System Log */}
        <section className="w-full lg:w-64 flex flex-col gap-4 order-2 lg:order-1">
          <div className="flex-1 neon-border bg-slate-900/50 rounded-xl p-4 overflow-hidden shadow-2xl">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'}`}></span> Audio Library
            </h3>
            <div className="space-y-2">
              {TRACKS.map((track, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentTrackIndex(idx);
                    setIsPlaying(true);
                  }}
                  className={`w-full text-left p-3 rounded-lg border-l-4 transition-colors ${
                    idx === currentTrackIndex 
                    ? 'bg-slate-800/80 border-cyan-400' 
                    : 'bg-slate-900/40 border-transparent hover:bg-slate-800'
                  }`}
                >
                  <p className={`text-sm font-bold truncate ${idx === currentTrackIndex ? 'text-slate-200' : 'text-slate-300'}`}>{track.title}</p>
                  <p className={`text-[10px] font-mono mt-0.5 flex items-center justify-between ${idx === currentTrackIndex ? 'text-cyan-400' : 'text-slate-500'}`}>
                    <span>AI-GEN // MP3</span>
                    {idx === currentTrackIndex && isPlaying && <Volume2 size={12} className="opacity-80" />}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="neon-border bg-slate-900/50 rounded-xl p-4 h-32 hidden lg:block overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">System Log</span>
              <span className="text-[10px] font-mono text-cyan-400">[OK]</span>
            </div>
            <div className="text-[10px] font-mono text-slate-400 leading-relaxed overflow-hidden">
              {'>'} INITIALIZING SNAKE_OS...<br/>
              {'>'} LOADING TRACKS...<br/>
              {isPlaying ? '> NEURAL_ASSETS LOADED...' : '> WAITING FOR INPUT...'}<br/>
              {'>'} READY.
            </div>
          </div>
        </section>

        {/* Center: Game Container */}
        <section className="flex-1 flex flex-col items-center justify-center relative bg-slate-900/20 rounded-3xl border border-slate-800 p-8 order-1 lg:order-2 w-full">
          
          <div className="game-grid rounded-lg">
            <div className="scanline"></div>
            {/* Grid Cells */}
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
              const x = i % GRID_SIZE;
              const y = Math.floor(i / GRID_SIZE);
              const isSnake = snake.some(segment => segment.x === x && segment.y === y);
              const isHead = snake[0].x === x && snake[0].y === y;
              const isFood = food.x === x && food.y === y;

              let cellClass = "";
              if (isHead) cellClass = "snake-head";
              else if (isSnake) cellClass = "snake-segment";
              else if (isFood) cellClass = "food";

              return (
                <div 
                  key={i} 
                  className={cellClass}
                  style={{ gridColumn: x + 1, gridRow: y + 1 }}
                />
              );
            })}

            {/* Overlays */}
            {gameOver && (
              <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm z-20">
                <span className="neon-text-pink text-3xl font-bold mb-4 uppercase tracking-widest">GAME OVER</span>
                <button 
                  onClick={resetGame}
                  className="mt-4 px-6 py-2 bg-slate-900 border border-slate-700 text-cyan-400 font-bold hover:bg-slate-800 transition-all flex items-center gap-2 uppercase text-xs tracking-widest rounded-lg"
                >
                  <RefreshCw size={16} /> REBOOT SYSTEM
                </button>
              </div>
            )}

            {isGamePaused && !gameOver && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm z-20">
                <span className="neon-text-cyan text-2xl font-bold tracking-widest uppercase">PAUSED</span>
              </div>
            )}
          </div>

          <div className="mt-6 flex gap-12">
            <div className="text-center">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Current Score</p>
              <p className="text-4xl font-black neon-text-cyan">{score.toString().padStart(4, '0')}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Snake Length</p>
              <p className="text-4xl font-black neon-text-pink">{snake.length}</p>
            </div>
          </div>
        </section>

        {/* Right Column: Music Player Container */}
        <section className="w-full lg:w-72 flex flex-col gap-4 order-3">
          <div className="neon-border bg-slate-900/50 rounded-xl p-6 flex-1 flex flex-col items-center text-center shadow-2xl">
            
            {/* Album Art Mock */}
            <div className="w-40 h-40 bg-slate-800 rounded-lg mb-6 relative overflow-hidden border border-slate-700 shadow-2xl flex items-center justify-center">
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-fuchsia-500/20"></div>
              <div className="w-24 h-24 border-2 border-cyan-400 rounded-full animate-spin flex items-center justify-center" style={{ animationDuration: '10s' }}>
                <div className={`w-16 h-16 border-2 border-fuchsia-500 rounded-full ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '6s', animationDirection: 'reverse' }}></div>
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-200 truncate w-full px-2">{TRACKS[currentTrackIndex].title}</h2>
            <p className="neon-text-cyan font-mono text-xs uppercase tracking-widest mt-1 mb-6">Cybergen Records</p>
            
            {/* Progress Bar (Mock) */}
            <div className="w-full bg-slate-800 h-1 rounded-full mb-2 overflow-hidden relative">
              <div className="bg-cyan-400 h-full shadow-[0_0_8px_#22d3ee] transition-all absolute left-0 top-0" style={{ width: isPlaying ? '100%' : '0%', animation: isPlaying ? 'progress 240s linear' : 'none' }}></div>
            </div>
            <style>{`
              @keyframes progress {
                0% { width: 0%; }
                100% { width: 100%; }
              }
            `}</style>
            
            <div className="w-full flex justify-between text-[10px] font-mono text-slate-500 mb-8">
              <span>00:00</span>
              <span>LIVE</span>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-6">
              <button 
                onClick={skipBack}
                className="text-slate-400 hover:text-cyan-400 transition-all"
              >
                <SkipBack size={24} />
              </button>
              
              <button 
                onClick={togglePlay}
                className="w-14 h-14 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:scale-105 transition-transform"
              >
                {isPlaying ? <Pause size={28} /> : <Play size={28} className="translate-x-0.5" />}
              </button>

              <button 
                onClick={skipForward}
                className="text-slate-400 hover:text-cyan-400 transition-all"
              >
                <SkipForward size={24} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex justify-between items-center text-[10px] font-mono text-slate-600 uppercase tracking-widest pt-2 border-t border-slate-900 w-full max-w-6xl mx-auto">
        <div>Input: WASD / Arrow Keys / Space</div>
        <div>Link-State: Secure SSL-256</div>
        <div>Buffer: 128ms</div>
      </footer>

      <style>{`
        @keyframes bounce {
          0% { transform: scaleY(0.3); }
          100% { transform: scaleY(1); }
        }
      `}</style>
      
      {/* Hidden audio element */}
      <audio 
        ref={audioRef} 
        src={TRACKS[currentTrackIndex].src} 
        onEnded={skipForward}
      />
    </div>
  );
}

