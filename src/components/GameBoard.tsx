import type { Board } from '../utils/sudoku';

interface GameBoardProps {
  board: Board;
  puzzle: Board;
  selectedCell: [number, number] | null;
  conflicts: Set<string>;
  notes: boolean[][][];
  onCellClick: (row: number, col: number) => void;
}

export default function GameBoard({
  board,
  puzzle,
  selectedCell,
  conflicts,
  notes,
  onCellClick,
}: GameBoardProps) {
  const selectedNum =
    selectedCell ? board[selectedCell[0]][selectedCell[1]] : null;

  return (
    <div className="bg-white rounded-xl shadow-2xl p-1.5 w-full aspect-square">
      <div className="grid grid-cols-9 h-full w-full border-2 border-gray-800 rounded-lg overflow-hidden">
        {board.map((row, r) =>
          row.map((cell, c) => {
            const isOriginal = puzzle[r][c] !== 0;
            const isSelected =
              selectedCell?.[0] === r && selectedCell?.[1] === c;
            const isSameRow = selectedCell?.[0] === r;
            const isSameCol = selectedCell?.[1] === c;
            const isSameBox =
              selectedCell &&
              Math.floor(selectedCell[0] / 3) === Math.floor(r / 3) &&
              Math.floor(selectedCell[1] / 3) === Math.floor(c / 3);
            const isHighlighted =
              !isSelected && (isSameRow || isSameCol || isSameBox);
            const isSameNumber =
              !isSelected &&
              selectedNum !== null &&
              selectedNum !== 0 &&
              cell === selectedNum;
            const hasConflict = conflicts.has(`${r}-${c}`);

            const borderRight =
              c % 3 === 2 && c !== 8
                ? 'border-r-2 border-r-gray-800'
                : c !== 8
                  ? 'border-r border-r-gray-300'
                  : '';
            const borderBottom =
              r % 3 === 2 && r !== 8
                ? 'border-b-2 border-b-gray-800'
                : r !== 8
                  ? 'border-b border-b-gray-300'
                  : '';

            const cellNotes = notes[r]?.[c] || [];

            return (
              <button
                key={`${r}-${c}`}
                className={`
                  relative flex items-center justify-center
                  text-lg font-semibold aspect-square
                  transition-colors duration-100
                  ${borderRight} ${borderBottom}
                  ${isSelected ? 'bg-blue-200 z-10' : ''}
                  ${isHighlighted && !isSelected ? 'bg-blue-50' : ''}
                  ${isSameNumber ? 'bg-blue-100' : ''}
                  ${!isSelected && !isHighlighted && !isSameNumber ? 'bg-white' : ''}
                  ${hasConflict ? 'text-red-500' : isOriginal ? 'text-gray-800' : 'text-blue-600'}
                  ${isOriginal ? 'font-bold' : 'font-medium'}
                  hover:bg-blue-100
                  focus:outline-none
                `}
                onClick={() => onCellClick(r, c)}
              >
                {cell !== 0 ? (
                  <span className="text-[min(4.5vw,1.5rem)]">{cell}</span>
                ) : (
                  <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-[1px]">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                      <span
                        key={n}
                        className="flex items-center justify-center text-[min(2vw,0.55rem)] text-gray-400 leading-none"
                      >
                        {cellNotes[n - 1] ? n : ''}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
