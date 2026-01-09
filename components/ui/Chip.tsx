import React from 'react';

interface ChipProps {
  value: number;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
}

export const Chip: React.FC<ChipProps> = ({ value, onClick, selected, disabled }) => {
  let colorClass = '';
  let borderClass = 'border-dashed';
  let textClass = 'text-white';

  switch (value) {
    // Standard
    case 5: colorClass = 'bg-red-600 border-white'; break;
    case 10: colorClass = 'bg-blue-600 border-white'; break;
    case 25: colorClass = 'bg-green-600 border-white'; break;
    case 50: colorClass = 'bg-zinc-900 border-white'; break;
    case 100: colorClass = 'bg-purple-600 border-yellow-400'; break;
    
    // High Stakes
    case 500: colorClass = 'bg-fuchsia-800 border-fuchsia-300'; break;
    case 1000: colorClass = 'bg-gradient-to-br from-gray-300 to-white border-gray-400'; textClass='text-black'; break; // Platinum
    case 5000: colorClass = 'bg-gradient-to-br from-yellow-400 to-yellow-600 border-yellow-200'; textClass='text-black'; break; // Gold
    case 10000: colorClass = 'bg-gradient-to-br from-black to-zinc-800 border-yellow-500'; textClass='text-yellow-400'; break; // Obsidian
    
    default: colorClass = 'bg-gray-400 border-white';
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative w-12 h-12 rounded-full border-4 flex items-center justify-center shadow-lg transition-all
        ${colorClass} 
        ${selected ? 'ring-4 ring-yellow-400 transform -translate-y-2' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 active:scale-95 cursor-pointer'}
      `}
    >
      <div className="w-8 h-8 rounded-full border-2 border-dashed border-white/50 flex items-center justify-center">
        <span className={`text-[10px] font-bold ${textClass} drop-shadow-md`}>
            {value >= 1000 ? `${value/1000}k` : value}
        </span>
      </div>
    </button>
  );
};