interface ToolbarProps {
  isNotesMode: boolean;
  onToggleNotes: () => void;
  onUndo: () => void;
  onClear: () => void;
  onHint: () => void;
}

export default function Toolbar({
  isNotesMode,
  onToggleNotes,
  onUndo,
  onClear,
  onHint,
}: ToolbarProps) {
  const buttons = [
    { label: '撤销', icon: '↩', onClick: onUndo, active: false },
    { label: '擦除', icon: '✕', onClick: onClear, active: false },
    { label: '笔记', icon: '✎', onClick: onToggleNotes, active: isNotesMode },
    { label: '提示', icon: '💡', onClick: onHint, active: false },
  ];

  return (
    <div className="flex justify-between w-full">
      {buttons.map(({ label, icon, onClick, active }) => (
        <button
          key={label}
          onClick={onClick}
          className={`
            flex flex-col items-center gap-1 px-3 py-2 rounded-xl
            transition-all active:scale-90
            ${
              active
                ? 'bg-white text-gray-800 shadow-md'
                : 'text-white/70 hover:text-white hover:bg-white/10'
            }
          `}
        >
          <span className="text-xl leading-none">{icon}</span>
          <span className="text-[0.65rem] font-medium">{label}</span>
        </button>
      ))}
    </div>
  );
}
