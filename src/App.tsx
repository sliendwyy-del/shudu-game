import { useState, useCallback, useEffect } from 'react';
import StartScreen from './components/StartScreen';
import GameScreen from './components/GameScreen';
import VictoryScreen from './components/VictoryScreen';
import type { Difficulty } from './utils/sudoku';
import './index.css';

type Screen = 'start' | 'game' | 'victory';

function getInitialScreen(): Screen {
  const saved = localStorage.getItem('sudoku-app');
  if (saved) {
    try {
      const data = JSON.parse(saved);
      if (data.screen === 'game' || data.screen === 'victory') return data.screen;
    } catch { /* ignore */ }
  }
  return 'start';
}

function getInitialDifficulty(): Difficulty {
  const saved = localStorage.getItem('sudoku-app');
  if (saved) {
    try {
      const data = JSON.parse(saved);
      if (data.difficulty) return data.difficulty;
    } catch { /* ignore */ }
  }
  return 'easy';
}

function App() {
  const [screen, setScreen] = useState<Screen>(getInitialScreen);
  const [difficulty, setDifficulty] = useState<Difficulty>(getInitialDifficulty);
  const [gameTimer, setGameTimer] = useState(0);
  const [gameHints, setGameHints] = useState(0);
  const [gameKey, setGameKey] = useState(0);

  // 保存页面状态
  useEffect(() => {
    localStorage.setItem('sudoku-app', JSON.stringify({ screen, difficulty }));
  }, [screen, difficulty]);

  const handleStart = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    localStorage.removeItem('sudoku-game');
    setGameKey(k => k + 1);
    setScreen('game');
  }, []);

  const handleVictory = useCallback((timer: number, hintsUsed: number) => {
    setGameTimer(timer);
    setGameHints(hintsUsed);
    setScreen('victory');
  }, []);

  const handlePlayAgain = useCallback(() => {
    setGameKey(k => k + 1);
    setScreen('game');
  }, []);

  const handleNextDifficulty = useCallback(() => {
    const next: Record<Difficulty, Difficulty> = {
      newbie: 'beginner',
      beginner: 'easy',
      easy: 'medium',
      medium: 'hard',
      hard: 'hard',
    };
    setDifficulty(next[difficulty]);
    setGameKey(k => k + 1);
    setScreen('game');
  }, [difficulty]);

  const handleBackToMenu = useCallback(() => {
    setScreen('start');
  }, []);

  switch (screen) {
    case 'start':
      return <StartScreen onStart={handleStart} />;
    case 'game':
      return (
        <GameScreen
          key={gameKey}
          difficulty={difficulty}
          onVictory={handleVictory}
          onBackToMenu={handleBackToMenu}
        />
      );
    case 'victory':
      return (
        <VictoryScreen
          difficulty={difficulty}
          timer={gameTimer}
          hintsUsed={gameHints}
          onPlayAgain={handlePlayAgain}
          onNextDifficulty={handleNextDifficulty}
          onBackToMenu={handleBackToMenu}
        />
      );
  }
}

export default App;
