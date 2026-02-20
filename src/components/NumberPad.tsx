import type { Board } from '../utils/sudoku';

interface NumberPadProps {
  board: Board;
  onNumberClick: (num: number) => void;
}

export default function NumberPad({ board, onNumberClick }: NumberPadProps) {
  return (
    <div className="grid grid-cols-9 gap-2 w-full">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
        const count = board.flat().filter((c) => c === num).length;
        const isDone = count >= 9;
        return (
          <button
            key={num}
            onClick={() => onNumberClick(num)}
            disabled={isDone}
            className={`
              aspect-square rounded-xl text-xl font-bold transition-all
              flex flex-col items-center justify-center
              ${
                isDone
                  ? 'bg-white/5 text-white/20 cursor-not-allowed'
                  : 'bg-white/15 text-white hover:bg-white/30 active:scale-90 shadow-sm'
              }
            `}
          >
            {num}
          </button>
        );
      })}
    </div>
  );
}
