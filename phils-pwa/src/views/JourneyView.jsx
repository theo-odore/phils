import React from 'react';
import { MiniCard } from '../components/cards/MiniCard';
import { Icon } from '../components/common/Icon';

export function JourneyView({ all, history, saved, dark, onTheme, onOpen }) {
  const discovered = history.map((id) => all.find((d) => d.id === id)).filter(Boolean).reverse();
  const tally = {};
  discovered.forEach((d) => {
    tally[d.type] = (tally[d.type] || 0) + 1;
  });

  const stats = [
    [discovered.length, 'Ideas discovered'],
    [discovered.filter((d) => d.type === 'PHILOSOPHY').length, 'Philosophies explored'],
    [saved.length, 'Ideas saved'],
  ];

  return (
    <main className="screen journey-screen">
      <h1>Your Journey</h1>
      <p className="screen-subtitle">A record of what you&apos;ve explored, not who&apos;s watching.</p>

      <div className="stats">
        {stats.map(([count, label]) => (
          <div key={label}>
            <strong>{count}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {discovered.length > 0 && (
        <>
          <section className="journey-section">
            <div className="section-label">RECENTLY DISCOVERED</div>
            <div className="recent-cards">
              {discovered.slice(0, 6).map((d) => (
                <MiniCard
                  key={d.id}
                  d={d}
                  dark={dark}
                  onOpen={onOpen}
                  showSave={false}
                />
              ))}
            </div>
          </section>

          <section className="journey-section">
            <div className="section-label">MOST EXPLORED AREAS</div>
            <div className="areas">
              {Object.entries(tally)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([type, count]) => (
                  <div key={type}>
                    <span>{type}</span>
                    <strong>{count}</strong>
                  </div>
                ))}
            </div>
          </section>
        </>
      )}

      <section className="journey-section">
        <div className="section-label">APPEARANCE</div>
        <label className="theme-setting">
          <span>
            <Icon name={dark ? 'dark_mode' : 'light_mode'} size={20} />
            {dark ? 'Máni (Dark night)' : 'Sól (Light parchment)'}
          </span>
          <input
            type="checkbox"
            role="switch"
            aria-label="Dark theme"
            checked={dark}
            onChange={(e) => onTheme(e.target.checked)}
          />
          <span className="switch-track" aria-hidden="true" />
        </label>
      </section>
    </main>
  );
}
