import type { Difficulty } from '../utils/sudoku';

interface StartScreenProps {
  onStart: (difficulty: Difficulty) => void;
}

const difficulties: { key: Difficulty; label: string }[] = [
  { key: 'newbie', label: '新手' },
  { key: 'beginner', label: '入门' },
  { key: 'easy', label: '简单' },
  { key: 'medium', label: '中等' },
  { key: 'hard', label: '困难' },
];

export default function StartScreen({ onStart }: StartScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      {/* 装饰背景数字 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none select-none">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span
            key={n}
            className="absolute text-white/[0.04] font-bold"
            style={{
              fontSize: `${80 + Math.random() * 120}px`,
              top: `${Math.random() * 90}%`,
              left: `${Math.random() * 90}%`,
              transform: `rotate(${-20 + Math.random() * 40}deg)`,
            }}
          >
            {n}
          </span>
        ))}
      </div>

      {/* 主卡片 */}
      <div className="relative z-10 w-full max-w-sm">
        {/* 标题区域 */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
            <span className="text-4xl font-black text-white tracking-tighter">9</span>
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-wider">
            数 独
          </h1>
          <p className="text-white/50 text-sm mt-2 tracking-widest">SUDOKU</p>
        </div>

        {/* 难度卡片 */}
        <div className="flex flex-col gap-4">
          {difficulties.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => onStart(key)}
              className="
                w-full py-4 px-6 rounded-2xl
                bg-white/10 backdrop-blur-sm
                border border-white/15 hover:border-white/30
                hover:bg-white/20
                transition-all duration-300
                text-center
              "
            >
              <span className="text-white text-lg font-semibold tracking-wide">
                {label}
              </span>
            </button>
          ))}
        </div>

        {/* 规则提示 */}
        <div className="mt-10 text-center">
          <p className="text-white/30 text-xs leading-relaxed tracking-wide">
            每行 · 每列 · 每宫 填入不重复的 1-9
          </p>
        </div>
      </div>
    </div>
  );
}
