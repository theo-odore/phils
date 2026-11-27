import React, { useRef } from 'react';
import { DiscoveryCard } from '../components/cards/DiscoveryCard';

export function DiscoverView({
  all,
  index,
  setIndex,
  dark,
  saved,
  onSave,
  onWhy,
  onOpen,
  loadMore,
}) {
  const front = useRef();
  const drag = useRef(null);
  const busy = useRef(false);
  const suppress = useRef(false);

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function transform(x) {
    if (front.current) {
      front.current.style.transform = `translateX(${x}px) rotate(${-2.5 + x / 26}deg)`;
      front.current.style.opacity = String(1 - Math.min(Math.abs(x) / 460, 1) * 0.35);
    }
  }

  async function finish(x, cancel = false) {
    if (busy.current) return;
    busy.current = true;
    const advance = !cancel && Math.abs(x) > 95;
    const target = advance ? Math.sign(x) * 460 : 0;
    const element = front.current;

    if (element) {
      const animation = element.animate(
        [
          { transform: `translateX(${x}px) rotate(${-2.5 + x / 26}deg)` },
          { transform: `translateX(${target}px) rotate(${-2.5 + target / 26}deg)` },
        ],
        {
          duration: reduced() ? 0 : advance ? 240 : 340,
          easing: 'cubic-bezier(.2,.8,.2,1)',
        },
      );
      await animation.finished.catch(() => {});
    }

    if (advance) {
      if (index + 1 < all.length) setIndex(index + 1);
      else loadMore();
    }
    transform(0);
    busy.current = false;
  }

  function down(e) {
    if (e.button !== 0 || busy.current) return;
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      dx: 0,
      id: e.pointerId,
      moved: false,
    };
    suppress.current = false;
  }

  function move(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.x;
    if (Math.abs(d.dx) > 8 && Math.abs(d.dx) > Math.abs(e.clientY - d.y)) {
      d.moved = true;
      suppress.current = true;
      front.current.setPointerCapture(e.pointerId);
      transform(d.dx);
    }
  }

  function up(e) {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (d.moved) {
      finish(d.dx, e.type === 'pointercancel');
      setTimeout(() => {
        suppress.current = false;
      }, 0);
    }
  }

  return (
    <main className="discover-screen">
      <header className="discover-heading">
        <h1>Phils</h1>
        <p>Discover ideas worth thinking about.</p>
      </header>
      <div className="deck-area">
        <div
          className="deck"
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
              e.preventDefault();
              finish(e.key === 'ArrowLeft' ? -120 : 120);
            }
          }}
        >
          {[2, 1].map(
            (offset) =>
              all[index + offset] && (
                <div
                  key={offset}
                  className={`stack-card stack-${offset}`}
                  aria-hidden="true"
                  inert=""
                >
                  <DiscoveryCard d={all[index + offset]} dark={dark} interactive={false} />
                </div>
              ),
          )}
          {all[index] && (
            <div
              className="stack-card stack-front"
              ref={front}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onClickCapture={(e) => {
                if (suppress.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              <DiscoveryCard
                d={all[index]}
                dark={dark}
                saved={saved.includes(all[index].id)}
                onSave={onSave}
                onWhy={onWhy}
                onOpen={onOpen}
              />
            </div>
          )}
        </div>
      </div>
      <p className="swipe-hint">Swipe to discover next idea</p>
    </main>
  );
}
