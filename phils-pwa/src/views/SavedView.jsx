import React from 'react';
import { MiniCard } from '../components/cards/MiniCard';
import { Icon } from '../components/common/Icon';

export function SavedView({ all, dark, saved, onSave, onOpen }) {
  const items = all.filter((d) => saved.includes(d.id));

  return (
    <main className="screen saved-screen">
      <h1>Saved ideas</h1>
      <p className="screen-subtitle">Your private shelf of ideas to revisit.</p>

      {items.length ? (
        <div className="card-grid">
          {items.map((d) => (
            <MiniCard
              key={d.id}
              d={d}
              dark={dark}
              saved
              onSave={onSave}
              onOpen={onOpen}
            />
          ))}
        </div>
      ) : (
        <div className="empty-shelf">
          <div className="empty-icon">
            <Icon name="bookmark_border" size={24} />
          </div>
          <h2>Your shelf is quiet.</h2>
          <p>
            Ideas you bookmark while discovering will be kept here for deeper reading anytime.
          </p>
        </div>
      )}
    </main>
  );
}
