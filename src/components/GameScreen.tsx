import { useCallback, useEffect } from 'react';
import { useGame } from '../hooks/useGame';
import GameBoard from './GameBoard';
import NumberPad from './NumberPad';
import Toolbar from './Toolbar';
import type { Difficulty } from '../utils/sudoku';

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  newbie: '新手',
  beginner: '入门',
  easy: '简单',
  medium: '中等',
  hard: '困难',
};

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

interface GameScreenProps {
  difficulty: Difficulty;
  onVictory: (timer: number, hintsUsed: number) => void;
  onBackToMenu: () => void;
}

export default function GameScreen({ difficulty, onVictory, onBackToMenu }: GameScreenProps) {
  const {
    board,
    puzzle,
    selectedCell,
    setSelectedCell,
    conflicts,
    isComplete,
    timer,
    isNotesMode,
    setIsNotesMode,
    notes,
    hintsUsed,
    setNumber,
    clearCell,
    undo,
    getHint,
    startNewGame,
    restoreGame,
  } = useGame();

  // 初始化游戏：优先恢复存档，没有存档才开新局
  useEffect(() => {
    if (!restoreGame()) {
      startNewGame(difficulty);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 胜利时通知父组件
  useEffect(() => {
    if (isComplete) {
      onVictory(timer, hintsUsed);
    }
  }, [isComplete, timer, hintsUsed, onVictory]);

  // 键盘事件
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!selectedCell || isComplete) return;

      const num = parseInt(e.key);
      if (num >= 1 && num <= 9) {
        setNumber(num);
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete') {
        clearCell();
        return;
      }

      const [row, col] = selectedCell;
      if (e.key === 'ArrowUp' && row > 0) setSelectedCell([row - 1, col]);
      if (e.key === 'ArrowDown' && row < 8) setSelectedCell([row + 1, col]);
      if (e.key === 'ArrowLeft' && col > 0) setSelectedCell([row, col - 1]);
      if (e.key === 'ArrowRight' && col < 8) setSelectedCell([row, col + 1]);
    },
    [selectedCell, setNumber, clearCell, setSelectedCell, isComplete]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (board.length === 0) return null;

  return (
    <div className="flex flex-col items-center p-4 w-full max-w-lg mx-auto select-none min-h-screen justify-center gap-3">
      {/* 顶部栏 */}
      <div className="flex justify-between items-center w-full">
        <button
          onClick={onBackToMenu}
          className="text-white/60 hover:text-white transition-colors text-sm px-3 py-1.5 rounded-lg hover:bg-white/10"
        >
          ← 返回
        </button>
        <span className="text-white/70 text-sm font-medium">
          {DIFFICULTY_LABELS[difficulty]}
        </span>
        <span className="text-white font-mono text-sm font-semibold bg-white/10 px-3 py-1.5 rounded-lg">
          {formatTime(timer)}
        </span>
      </div>

      {/* 棋盘 */}
      <GameBoard
        board={board}
        puzzle={puzzle}
        selectedCell={selectedCell}
        conflicts={conflicts}
        notes={notes}
        onCellClick={(r, c) => setSelectedCell([r, c])}
      />

      {/* 工具栏 */}
      <Toolbar
        isNotesMode={isNotesMode}
        onToggleNotes={() => setIsNotesMode(!isNotesMode)}
        onUndo={undo}
        onClear={clearCell}
        onHint={getHint}
      />

      {/* 数字键盘 */}
      <NumberPad board={board} onNumberClick={setNumber} />
    </div>
  );
}
