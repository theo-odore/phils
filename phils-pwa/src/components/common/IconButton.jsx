import React from 'react';
import { Icon } from './Icon';

export function IconButton({
  name,
  label,
  onClick,
  outline = false,
  size = 24,
  pressed,
  className = '',
}) {
  return (
    <button
      type="button"
      className={`icon-button ${className}`}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
    >
      <Icon name={name} outline={outline} size={size} />
    </button>
  );
}
