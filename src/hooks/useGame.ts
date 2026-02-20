import { useState, useCallback, useEffect, useRef } from 'react';
import { generatePuzzle, getConflicts, isBoardComplete } from '../utils/sudoku';
import type { Board, Difficulty } from '../utils/sudoku';

export interface GameState {
  board: Board;
  puzzle: Board;
  solution: Board;
  selectedCell: [number, number] | null;
  difficulty: Difficulty;
  conflicts: Set<string>;
  isComplete: boolean;
  timer: number;
  isPaused: boolean;
  history: Board[];
  historyIndex: number;
  notes: boolean[][][];
  isNotesMode: boolean;
  hintsUsed: number;
}

export function useGame() {
  const [board, setBoard] = useState<Board>([]);
  const [puzzle, setPuzzle] = useState<Board>([]);
  const [solution, setSolution] = useState<Board>([]);
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [conflicts, setConflicts] = useState<Set<string>>(new Set());
  const [isComplete, setIsComplete] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [history, setHistory] = useState<Board[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [notes, setNotes] = useState<boolean[][][]>([]);
  const [isNotesMode, setIsNotesMode] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 初始化笔记
  const createEmptyNotes = () =>
    Array.from({ length: 9 }, () =>
      Array.from({ length: 9 }, () => Array(9).fill(false))
    );

  // 保存游戏状态到 localStorage
  const saveGame = useCallback(() => {
    if (board.length === 0) return;
    const data = {
      board, puzzle, solution, difficulty,
      timer, notes, hintsUsed, isNotesMode,
      history, historyIndex, isComplete,
    };
    localStorage.setItem('sudoku-game', JSON.stringify(data));
  }, [board, puzzle, solution, difficulty, timer, notes, hintsUsed, isNotesMode, history, historyIndex, isComplete]);

  // 状态变化时自动保存
  useEffect(() => {
    saveGame();
  }, [saveGame]);

  // 恢复游戏状态
  const restoreGame = useCallback((): boolean => {
    try {
      const saved = localStorage.getItem('sudoku-game');
      if (!saved) return false;
      const data = JSON.parse(saved);
      if (!data.board || data.board.length === 0) return false;
      setBoard(data.board);
      setPuzzle(data.puzzle);
      setSolution(data.solution);
      setDifficulty(data.difficulty);
      setTimer(data.timer || 0);
      setNotes(data.notes || createEmptyNotes());
      setHintsUsed(data.hintsUsed || 0);
      setIsNotesMode(data.isNotesMode || false);
      setHistory(data.history || [data.board]);
      setHistoryIndex(data.historyIndex ?? 0);
      setIsComplete(data.isComplete || false);
      setConflicts(getConflicts(data.board));
      setSelectedCell(null);
      setIsPaused(false);
      return true;
    } catch {
      return false;
    }
  }, []);

  // 开始新游戏
  const startNewGame = useCallback((diff: Difficulty) => {
    const { puzzle: newPuzzle, solution: newSolution } = generatePuzzle(diff);
    setBoard(newPuzzle.map(row => [...row]));
    setPuzzle(newPuzzle.map(row => [...row]));
    setSolution(newSolution);
    setDifficulty(diff);
    setSelectedCell(null);
    setConflicts(new Set());
    setIsComplete(false);
    setTimer(0);
    setIsPaused(false);
    setHistory([newPuzzle.map(row => [...row])]);
    setHistoryIndex(0);
    setNotes(createEmptyNotes());
    setIsNotesMode(false);
    setHintsUsed(0);
  }, []);

  // 计时器
  useEffect(() => {
    if (isComplete || isPaused || board.length === 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimer(t => t + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isComplete, isPaused, board.length]);

  // 输入数字
  const setNumber = useCallback((num: number) => {
    if (!selectedCell || isComplete) return;
    const [row, col] = selectedCell;

    // 不能修改原始题目的数字
    if (puzzle[row][col] !== 0) return;

    if (isNotesMode) {
      setNotes(prev => {
        const newNotes = prev.map(r => r.map(c => [...c]));
        newNotes[row][col][num - 1] = !newNotes[row][col][num - 1];
        return newNotes;
      });
      return;
    }

    const newBoard = board.map(r => [...r]);
    newBoard[row][col] = num;
    setBoard(newBoard);

    // 清除该格的笔记
    setNotes(prev => {
      const newNotes = prev.map(r => r.map(c => [...c]));
      newNotes[row][col] = Array(9).fill(false);
      return newNotes;
    });

    // 更新冲突
    const newConflicts = getConflicts(newBoard);
    setConflicts(newConflicts);

    // 检查完成
    if (isBoardComplete(newBoard)) {
      setIsComplete(true);
    }

    // 添加到历史
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newBoard.map(r => [...r]));
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [selectedCell, board, puzzle, isComplete, isNotesMode, history, historyIndex]);

  // 清除格子
  const clearCell = useCallback(() => {
    if (!selectedCell || isComplete) return;
    const [row, col] = selectedCell;
    if (puzzle[row][col] !== 0) return;

    const newBoard = board.map(r => [...r]);
    newBoard[row][col] = 0;
    setBoard(newBoard);

    // 清除笔记
    setNotes(prev => {
      const newNotes = prev.map(r => r.map(c => [...c]));
      newNotes[row][col] = Array(9).fill(false);
      return newNotes;
    });

    setConflicts(getConflicts(newBoard));

    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newBoard.map(r => [...r]));
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [selectedCell, board, puzzle, isComplete, history, historyIndex]);

  // 撤销
  const undo = useCallback(() => {
    if (historyIndex <= 0) return;
    const newIndex = historyIndex - 1;
    setHistoryIndex(newIndex);
    setBoard(history[newIndex].map(r => [...r]));
    setConflicts(getConflicts(history[newIndex]));
  }, [historyIndex, history]);

  // 提示
  const getHint = useCallback(() => {
    if (!selectedCell || isComplete) return;
    const [row, col] = selectedCell;
    if (puzzle[row][col] !== 0) return;

    const newBoard = board.map(r => [...r]);
    newBoard[row][col] = solution[row][col];
    setBoard(newBoard);
    setHintsUsed(h => h + 1);

    // 清除笔记
    setNotes(prev => {
      const newNotes = prev.map(r => r.map(c => [...c]));
      newNotes[row][col] = Array(9).fill(false);
      return newNotes;
    });

    setConflicts(getConflicts(newBoard));

    if (isBoardComplete(newBoard)) {
      setIsComplete(true);
    }

    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newBoard.map(r => [...r]));
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [selectedCell, board, puzzle, solution, isComplete, history, historyIndex]);

  return {
    board,
    puzzle,
    selectedCell,
    setSelectedCell,
    difficulty,
    conflicts,
    isComplete,
    timer,
    isPaused,
    setIsPaused,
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
  };
}
