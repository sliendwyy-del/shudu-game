export type Board = number[][];
export type Difficulty = 'newbie' | 'beginner' | 'easy' | 'medium' | 'hard';

const BOARD_SIZE = 9;
const BOX_SIZE = 3;

// 创建空棋盘
function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0));
}

// 检查某个数字是否可以放在指定位置
function isValid(board: Board, row: number, col: number, num: number): boolean {
  // 检查行
  for (let c = 0; c < BOARD_SIZE; c++) {
    if (board[row][c] === num) return false;
  }

  // 检查列
  for (let r = 0; r < BOARD_SIZE; r++) {
    if (board[r][col] === num) return false;
  }

  // 检查 3x3 宫
  const boxRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
  const boxCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;
  for (let r = boxRow; r < boxRow + BOX_SIZE; r++) {
    for (let c = boxCol; c < boxCol + BOX_SIZE; c++) {
      if (board[r][c] === num) return false;
    }
  }

  return true;
}

// 随机打乱数组
function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// 用回溯法填满整个棋盘
function fillBoard(board: Board): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] === 0) {
        const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (const num of nums) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (fillBoard(board)) return true;
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

// 计算解的数量（最多找到2个就停止，用于确认唯一解）
function countSolutions(board: Board, limit: number = 2): number {
  let count = 0;

  function solve(): boolean {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (board[row][col] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (isValid(board, row, col, num)) {
              board[row][col] = num;
              if (solve()) return true;
              board[row][col] = 0;
            }
          }
          return false;
        }
      }
    }
    count++;
    return count >= limit;
  }

  solve();
  return count;
}

// 根据难度获取需要挖空的格子数
function getCluesCount(difficulty: Difficulty): number {
  switch (difficulty) {
    case 'newbie': return 76;
    case 'beginner': return 45;
    case 'easy': return 36;
    case 'medium': return 28;
    case 'hard': return 22;
  }
}

// 生成数独谜题
export function generatePuzzle(difficulty: Difficulty): { puzzle: Board; solution: Board } {
  const solution = createEmptyBoard();
  fillBoard(solution);

  const puzzle = solution.map(row => [...row]);
  const cluesCount = getCluesCount(difficulty);
  const totalCells = BOARD_SIZE * BOARD_SIZE;
  let cellsToRemove = totalCells - cluesCount;

  // 生成所有位置并打乱
  const positions: [number, number][] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      positions.push([r, c]);
    }
  }
  const shuffledPositions = shuffle(positions);

  for (const [row, col] of shuffledPositions) {
    if (cellsToRemove <= 0) break;

    const backup = puzzle[row][col];
    puzzle[row][col] = 0;

    const boardCopy = puzzle.map(r => [...r]);
    if (countSolutions(boardCopy) !== 1) {
      puzzle[row][col] = backup;
    } else {
      cellsToRemove--;
    }
  }

  return { puzzle, solution };
}

// 求解数独
export function solveSudoku(board: Board): Board | null {
  const copy = board.map(row => [...row]);

  function solve(): boolean {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (copy[row][col] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (isValid(copy, row, col, num)) {
              copy[row][col] = num;
              if (solve()) return true;
              copy[row][col] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  return solve() ? copy : null;
}

// 检查玩家当前输入是否存在冲突
export function getConflicts(board: Board): Set<string> {
  const conflicts = new Set<string>();

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const num = board[row][col];
      if (num === 0) continue;

      // 检查行冲突
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (c !== col && board[row][c] === num) {
          conflicts.add(`${row}-${col}`);
          conflicts.add(`${row}-${c}`);
        }
      }

      // 检查列冲突
      for (let r = 0; r < BOARD_SIZE; r++) {
        if (r !== row && board[r][col] === num) {
          conflicts.add(`${row}-${col}`);
          conflicts.add(`${r}-${col}`);
        }
      }

      // 检查宫冲突
      const boxRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
      const boxCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;
      for (let r = boxRow; r < boxRow + BOX_SIZE; r++) {
        for (let c = boxCol; c < boxCol + BOX_SIZE; c++) {
          if ((r !== row || c !== col) && board[r][c] === num) {
            conflicts.add(`${row}-${col}`);
            conflicts.add(`${r}-${c}`);
          }
        }
      }
    }
  }

  return conflicts;
}

// 检查棋盘是否已完成
export function isBoardComplete(board: Board): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] === 0) return false;
    }
  }
  return getConflicts(board).size === 0;
}

// 获取某个格子的候选数字
export function getCandidates(board: Board, row: number, col: number): number[] {
  if (board[row][col] !== 0) return [];
  const candidates: number[] = [];
  for (let num = 1; num <= 9; num++) {
    if (isValid(board, row, col, num)) {
      candidates.push(num);
    }
  }
  return candidates;
}
