import React, { useState } from 'react';
import { MiniCard } from '../components/cards/MiniCard';
import { Icon } from '../components/common/Icon';
import { IconButton } from '../components/common/IconButton';
import { searchDiscoveries } from '../utils/discovery';

const SUGGESTED_TOPICS = [
  'Stoicism',
  'Free Will',
  'Existentialism',
  'Consciousness',
  'Ethics',
  'Paradox',
  'Time',
  'Logic',
  'Identity',
  'Knowledge',
];

export function SearchView({ all, dark, saved, onSave, onOpen }) {
  const [query, setQuery] = useState('');
  const results = searchDiscoveries(all, query);

  return (
    <main className="screen search-screen">
      <h1>Search ideas</h1>
      <div className="search-field">
        <Icon name="search" size={20} />
        <input
          aria-label="Search by keyword, topic, philosopher"
          placeholder="Search by keyword, topic, philosopher..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <IconButton name="clear" label="Clear" size={16} onClick={() => setQuery('')} />
        )}
      </div>

      {!query ? (
        <>
          <div className="section-label">SUGGESTED TOPICS</div>
          <div className="chips suggestions">
            {SUGGESTED_TOPICS.map((topic) => (
              <button key={topic} onClick={() => setQuery(topic)}>
                {topic}
              </button>
            ))}
          </div>
        </>
      ) : results.length ? (
        <div className="card-grid">
          {results.map((d) => (
            <MiniCard
              key={d.id}
              d={d}
              dark={dark}
              saved={saved.includes(d.id)}
              onSave={onSave}
              onOpen={onOpen}
            />
          ))}
        </div>
      ) : (
        <div className="empty-result">No discoveries found for &quot;{query}&quot;</div>
      )}
    </main>
  );
}
