import React, { useEffect, useRef } from 'react';
import { Eyebrow } from '../common/Eyebrow';
import { moodStyle, whyReasons } from '../../utils/discovery';

export function WhySheet({ d, dark, onClose }) {
  const ref = useRef();

  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="why-sheet"
      style={moodStyle(d, dark)}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) {
          const r = ref.current.getBoundingClientRect();
          if (
            event.clientY < r.top ||
            event.clientY > r.bottom ||
            event.clientX < r.left ||
            event.clientX > r.right
          ) {
            onClose();
          }
        }
      }}
    >
      <Eyebrow>Recommendation</Eyebrow>
      <h2>Why this idea?</h2>
      <p>
        {whyReasons[d.type] ||
          'Curated for your feed as a provocative idea worth contemplating.'}
      </p>
      <div className="chips">
        {d.tags.map((tag) => (
          <span className="tag" key={tag}>
            #{tag}
          </span>
        ))}
      </div>
      <button className="solid-button" onClick={onClose} autoFocus>
        Got it
      </button>
    </dialog>
  );
}
