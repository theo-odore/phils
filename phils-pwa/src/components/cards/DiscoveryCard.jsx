import React from 'react';
import { CatalogFold } from '../common/CatalogFold';
import { Eyebrow } from '../common/Eyebrow';
import { Icon } from '../common/Icon';
import { IconButton } from '../common/IconButton';
import { moodStyle } from '../../utils/discovery';

export function DiscoveryCard({
  d,
  dark,
  saved,
  onSave,
  onWhy,
  onOpen,
  interactive = true,
}) {
  return (
    <article className="discovery-card" style={moodStyle(d, dark)}>
      <CatalogFold />
      <div className="card-header">
        <Eyebrow>{d.type}</Eyebrow>
        <div>
          <IconButton
            name="info"
            label="Why this idea"
            onClick={() => interactive && onWhy(d)}
            size={20}
          />
          <IconButton
            name={saved ? 'bookmark' : 'bookmark_border'}
            label="Save"
            pressed={saved}
            onClick={() => interactive && onSave(d.id)}
            size={22}
            className={saved ? 'saved' : ''}
          />
        </div>
      </div>

      <button
        className="card-content"
        onClick={() => interactive && onOpen(d.id)}
        tabIndex={interactive ? 0 : -1}
      >
        <h2>{d.hook}</h2>
        <h3>{d.title}</h3>
        <p>{d.short}</p>
      </button>

      <button
        className="explore-button"
        onClick={() => interactive && onOpen(d.id)}
        tabIndex={interactive ? 0 : -1}
      >
        Explore idea <Icon name="arrow_forward" size={18} />
      </button>
    </article>
  );
}
