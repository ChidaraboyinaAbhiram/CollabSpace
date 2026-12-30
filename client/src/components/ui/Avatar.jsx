import React from 'react';

// Generates deterministic solid high-contrast colors readable with white initials on white backgrounds
function getColorFromName(name = '') {
  const colors = [
    '#0F766E', // teal
    '#1D4ED8', // blue
    '#B45309', // amber-brown
    '#BE185D', // rose-magenta
    '#6D28D9', // purple
    '#2F7D32', // forest green
    '#0E7490', // cyan
    '#374151', // charcoal
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
}

function Avatar({
  name = 'User',
  email = '',
  size = 'md',
  showTooltip = true,
  className = ''
}) {
  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'U';

  const sizeStyles = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm'
  };

  const backgroundColor = getColorFromName(name || email);

  return (
    <div
      title={showTooltip ? `${name}${email ? ` (${email})` : ''}` : undefined}
      style={{ backgroundColor }}
      className={`relative inline-flex items-center justify-center rounded-full font-semibold text-white border-2 border-page select-none shrink-0 ${sizeStyles[size]} ${className}`}
    >
      {initials}
    </div>
  );
}

export default Avatar;
