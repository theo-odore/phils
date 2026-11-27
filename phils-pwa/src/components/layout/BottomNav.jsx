import React from 'react';
import { Icon } from '../common/Icon';

const NAV_ITEMS = [
  ['discover', 'Discover', 'explore'],
  ['search', 'Search', 'search'],
  ['saved', 'Saved', 'bookmark'],
  ['you', 'You', 'person'],
];

export function BottomNav({ tab, onTab }) {
  return (
    <nav className="bottom-bar" aria-label="Main navigation">
      {NAV_ITEMS.map(([id, label, name]) => {
        const iconName =
          id === 'saved' && tab !== id
            ? 'bookmark_border'
            : id === 'you' && tab !== id
              ? 'person_outline'
              : name;

        return (
          <button
            key={id}
            aria-current={tab === id ? 'page' : undefined}
            onClick={() => onTab(id)}
            className={tab === id ? 'active' : ''}
          >
            <Icon name={iconName} outline={id === 'discover' && tab !== id} size={22} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
