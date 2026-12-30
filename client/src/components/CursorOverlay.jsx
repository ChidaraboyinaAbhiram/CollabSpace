import React, { useEffect, useState } from 'react';

// Map bright server cursor colors to high-contrast solid colors readable on white
const ACCESSIBLE_CURSOR_MAP = {
  '#6366f1': '#0F766E',
  '#10b981': '#2F7D32',
  '#f59e0b': '#B45309',
  '#ec4899': '#BE185D',
  '#06b6d4': '#0E7490',
  '#8b5cf6': '#6D28D9',
  '#f97316': '#C2410C',
};

function toReadableColor(hex = '') {
  const key = String(hex).toLowerCase();
  return ACCESSIBLE_CURSOR_MAP[key] || '#0F766E';
}

function CursorOverlay({ cursors = {}, quillRef }) {
  const [positions, setPositions] = useState([]);

  // Recalculate pixel bounds for all remote cursors
  useEffect(() => {
    if (!quillRef.current) return;
    const editor = quillRef.current.getEditor();

    const calculated = Object.entries(cursors).map(([userId, cursorData]) => {
      try {
        const { range, user } = cursorData;
        if (!range || typeof range.index !== 'number') return null;

        // Quill getBounds calculates exact pixel { left, top, height }
        const bounds = editor.getBounds(range.index);
        if (!bounds) return null;

        return {
          userId,
          name: user?.name || 'Collaborator',
          color: toReadableColor(user?.color),
          top: bounds.top,
          left: bounds.left,
          height: bounds.height || 20
        };
      } catch {
        return null;
      }
    }).filter(Boolean);

    setPositions(calculated);
  }, [cursors, quillRef]);

  if (positions.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-visible">
      {positions.map((pos) => (
        <div
          key={pos.userId}
          className="absolute transition-all duration-100 ease-out"
          style={{
            top: `${pos.top}px`,
            left: `${pos.left}px`
          }}
        >
          {/* Vertical Solid Cursor Caret Line */}
          <div
            className="w-0.5 rounded-full"
            style={{
              backgroundColor: pos.color,
              height: `${pos.height}px`
            }}
          ></div>

          {/* Floating User Name Tag */}
          <div
            className="absolute -top-5 left-0 px-1.5 py-0.5 rounded-[4px] text-[10px] font-semibold text-white whitespace-nowrap select-none animate-fadeIn"
            style={{ backgroundColor: pos.color }}
          >
            {pos.name}
          </div>
        </div>
      ))}
    </div>
  );
}

export default React.memo(CursorOverlay);
