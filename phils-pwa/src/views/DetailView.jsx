import React, { useLayoutEffect, useRef, useState } from 'react';
import { CatalogFold } from '../components/common/CatalogFold';
import { Eyebrow } from '../components/common/Eyebrow';
import { Icon } from '../components/common/Icon';
import { IconButton } from '../components/common/IconButton';
import { moodStyle } from '../utils/discovery';
import { DeepDive } from './detail/DeepDive';
import { QuickOverview } from './detail/QuickOverview';

export function DetailView({
  d,
  dark,
  saved,
  onBack,
  onSave,
  onOpen,
  onShare,
  lookup,
  entry,
  onEntry,
}) {
  const [depth, setDepth] = useState(entry.depth || 'deep');
  const scroll = useRef();

  useLayoutEffect(() => {
    scroll.current.scrollTop = entry.scroll || 0;
  }, [d.id]);

  function changeDepth(value) {
    setDepth(value);
    onEntry({ depth: value });
  }

  const depthOptions = [
    ['quick', 'Quick Overview', '~2 min read', 'lightbulb'],
    [
      'deep',
      'Deep Dive',
      `~${d.reading.reading_time_minutes || 6} min read`,
      'menu_book',
    ],
  ];

  return (
    <div className="detail-screen" style={moodStyle(d, dark)}>
      <header className="detail-bar">
        <IconButton name="arrow_back" label="Back" onClick={onBack} />
        <div>
          <IconButton
            name="share"
            label="Share"
            onClick={() => onShare(d)}
            size={20}
          />
          <IconButton
            name={saved ? 'bookmark' : 'bookmark_border'}
            label="Save"
            pressed={saved}
            onClick={() => onSave(d.id)}
            className={saved ? 'saved' : ''}
          />
        </div>
      </header>

      <main
        className="detail-scroll"
        ref={scroll}
        onScroll={() => onEntry({ scroll: scroll.current.scrollTop })}
      >
        <div className="detail-identity">
          <CatalogFold />
          <Eyebrow>{d.type}</Eyebrow>
          <h1>{d.hook}</h1>
          <h2>{d.title}</h2>
          {d.short && <p>{d.short}</p>}
        </div>

        <div
          className="depth-selector"
          role="group"
          aria-label="Reading depth"
        >
          {depthOptions.map(([id, title, subtitle, icon]) => (
            <button
              key={id}
              aria-pressed={depth === id}
              onClick={() => changeDepth(id)}
            >
              <Icon name={icon} size={18} />
              <span>
                <strong>{title}</strong>
                <small>{subtitle}</small>
              </span>
            </button>
          ))}
        </div>

        <blockquote className="quote">
          <Icon name="format_quote" size={28} />
          <p>&quot;{d.quote}&quot;</p>
        </blockquote>

        {depth === 'deep' ? (
          <DeepDive d={d} onOpen={onOpen} />
        ) : (
          <QuickOverview
            d={d}
            onOpen={onOpen}
            onDeep={() => changeDepth('deep')}
            lookup={lookup}
            dark={dark}
          />
        )}
      </main>
    </div>
  );
}
