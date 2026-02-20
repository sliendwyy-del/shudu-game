import type { Difficulty } from '../utils/sudoku';

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  newbie: '新手',
  beginner: '入门',
  easy: '简单',
  medium: '中等',
  hard: '困难',
};

interface VictoryScreenProps {
  difficulty: Difficulty;
  timer: number;
  hintsUsed: number;
  onPlayAgain: () => void;
  onNextDifficulty: () => void;
  onBackToMenu: () => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function VictoryScreen({
  difficulty,
  timer,
  hintsUsed,
  onPlayAgain,
  onNextDifficulty,
  onBackToMenu,
}: VictoryScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <div className="w-full max-w-sm flex flex-col gap-10">
        {/* 顶部庆祝 */}
        <div className="text-center">
          <div className="text-6xl mb-5">🎉</div>
          <h2 className="text-3xl font-bold text-white">恭喜完成！</h2>
        </div>

        {/* 统计卡片 */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/15">
          <div className="grid grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-xs text-white/40 mb-3 tracking-widest">难度</div>
              <div className="text-2xl font-bold text-white">
                {DIFFICULTY_LABELS[difficulty]}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-white/40 mb-3 tracking-widest">用时</div>
              <div className="text-2xl font-bold text-white">
                {formatTime(timer)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-white/40 mb-3 tracking-widest">提示</div>
              <div className="text-2xl font-bold text-white">
                {hintsUsed}
              </div>
            </div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex flex-col gap-4">
          <button
            onClick={onPlayAgain}
            className="w-full py-4 bg-white text-gray-800 rounded-2xl font-semibold text-lg hover:bg-white/90 transition-all active:scale-[0.98]"
          >
            再来一局
          </button>

          {difficulty !== 'hard' && (
            <button
              onClick={onNextDifficulty}
              className="w-full py-4 bg-white/15 text-white rounded-2xl font-semibold text-lg border border-white/20 hover:bg-white/25 transition-all active:scale-[0.98]"
            >
              挑战更高难度
            </button>
          )}

          <button
            onClick={onBackToMenu}
            className="w-full py-4 text-white/50 font-medium hover:text-white/80 transition-colors"
          >
            返回主菜单
          </button>
        </div>
      </div>
    </div>
  );
}
