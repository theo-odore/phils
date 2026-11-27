import React from 'react';
import { CatalogFold } from '../common/CatalogFold';
import { Eyebrow } from '../common/Eyebrow';
import { IconButton } from '../common/IconButton';
import { moodStyle } from '../../utils/discovery';

export function MiniCard({ d, dark, onOpen, onSave, saved, showSave = true }) {
  return (
    <article className="mini-card" style={moodStyle(d, dark)}>
      <CatalogFold />
      <button className="mini-open" onClick={() => onOpen(d.id)}>
        <Eyebrow>{d.type}</Eyebrow>
        <h3>{d.title}</h3>
        <p>{d.short}</p>
      </button>
      {showSave && (
        <IconButton
          name={saved ? 'bookmark' : 'bookmark_border'}
          label={`Save ${d.title}`}
          pressed={saved}
          onClick={() => onSave(d.id)}
          size={18}
          className={saved ? 'saved' : ''}
        />
      )}
    </article>
  );
}
