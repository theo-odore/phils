import React from 'react';
import { MiniCard } from '../../components/cards/MiniCard';
import { Icon } from '../../components/common/Icon';

export function QuickOverview({ d, onOpen, onDeep, dark, lookup }) {
  const thinkers = d.key_people?.length ? d.key_people : d.thinkers;
  const related = (d.related_discoveries || [])
    .map((r) => lookup(r.id || r.title))
    .filter(Boolean);

  const principleItems = d.core_principles?.length
    ? d.core_principles
    : d.principles.map((p) => `${p.name}: ${p.explanation}`);

  return (
    <div className="quick-content">
      <section>
        <h3>What is this?</h3>
        {(d.detailed_description || d.what.summary) && (
          <p>{d.detailed_description || d.what.summary}</p>
        )}
      </section>

      {(d.origin_context || d.origin.summary) && (
        <section>
          <h3>Origin context</h3>
          <p>{d.origin_context || d.origin.summary}</p>
        </section>
      )}

      <section>
        <h3>Core principles</h3>
        {principleItems.length > 0 && (
          <ul>
            {principleItems.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        )}
      </section>

      {!!thinkers.length && (
        <section>
          <h3>Key thinkers</h3>
          <div className="chips">
            {thinkers.map((p, i) =>
              p.link_id ? (
                <button
                  className="chip linked"
                  key={i}
                  onClick={() => onOpen(p.link_id)}
                >
                  {p.name} →
                </button>
              ) : (
                <span className="chip" key={i}>
                  {p.name}
                </span>
              ),
            )}
          </div>
        </section>
      )}

      <section>
        <h3>In everyday life</h3>
        {(d.everyday_example || d.life.summary) && (
          <p>{d.everyday_example || d.life.summary}</p>
        )}
      </section>

      {!!related.length && (
        <section>
          <h3>Connected ideas</h3>
          <div className="article-cards">
            {related.map((item) => (
              <MiniCard
                d={item}
                dark={dark}
                key={item.id}
                onOpen={onOpen}
                showSave={false}
              />
            ))}
          </div>
        </section>
      )}

      <button className="deep-cta" onClick={onDeep}>
        <span>
          <strong>Continue to Full Deep Dive</strong>
          <small>
            Explore complete principles, criticisms, thinkers, and historical genesis.
          </small>
        </span>
        <Icon name="arrow_forward" size={20} />
      </button>
    </div>
  );
}
