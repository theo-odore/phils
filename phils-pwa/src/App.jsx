import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BottomNav } from './components/layout/BottomNav';
import { WhySheet } from './components/modals/WhySheet';
import { initialDiscoveries, normalize } from './utils/discovery';
import { readStore, writeStore } from './utils/storage';
import { DetailView } from './views/DetailView';
import { DiscoverView } from './views/DiscoverView';
import { JourneyView } from './views/JourneyView';
import { SavedView } from './views/SavedView';
import { SearchView } from './views/SearchView';

export default function App() {
  const [all, setAll] = useState(initialDiscoveries);
  const [saved, setSaved] = useState(() => readStore('saved', []));
  const [history, setHistory] = useState(() => readStore('history', []));
  const [dark, setDark] = useState(() =>
    readStore('dark', matchMedia('(prefers-color-scheme: dark)').matches),
  );
  const [tab, setTab] = useState('discover');
  const [index, setIndex] = useState(0);
  const [why, setWhy] = useState(null);
  const [toast, setToast] = useState(null);
  const [stack, setStack] = useState([]);

  const stackRef = useRef(stack);
  stackRef.current = stack;

  const records = useRef({});
  const fetching = useRef(false);
  const initialized = useRef(false);
  const toastTimer = useRef();

  const lookup = useCallback(
    (id) =>
      all.find(
        (d) => d.id === id || d.title.toLowerCase() === id?.toLowerCase(),
      ),
    [all],
  );

  const notify = useCallback((message) => {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark
      ? '#0B1120'
      : '#FDF8F5';
    writeStore('dark', dark);
  }, [dark]);

  useEffect(() => {
    writeStore('saved', saved);
  }, [saved]);

  useEffect(() => {
    writeStore('history', history);
  }, [history]);

  const record = (id) =>
    setHistory((previous) =>
      [...previous.filter((item) => item !== id), id].slice(-100),
    );

  function open(id, title) {
    const d = lookup(id) || lookup(title);
    if (!d) {
      notify('This idea is not available offline yet');
      return;
    }
    record(d.id);
    const entry = { id: d.id, key: crypto.randomUUID() };
    const next = [...stackRef.current, entry];
    window.history.pushState(
      { phils: true, stack: next, tab },
      '',
      `?idea=${encodeURIComponent(d.id)}`,
    );
    setStack(next);
  }

  function back() {
    if (window.history.state?.phils && window.history.state?.stack?.length) {
      window.history.back();
    } else {
      setStack([]);
      window.history.replaceState({ phils: true, stack: [], tab }, '', '/');
    }
  }

  useEffect(() => {
    const listener = (e) => {
      setWhy(null);
      setStack(e.state?.stack || []);
      setTab(e.state?.tab || 'discover');
    };
    window.addEventListener('popstate', listener);
    return () => window.removeEventListener('popstate', listener);
  }, []);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const id = new URLSearchParams(location.search).get('idea');
    const d = lookup(id);
    const initial = d ? [{ id: d.id, key: crypto.randomUUID() }] : [];
    if (d) record(d.id);
    setStack(initial);
    window.history.replaceState(
      { phils: true, stack: [], tab: 'discover' },
      '',
      '/',
    );
    if (d) {
      window.history.pushState(
        { phils: true, stack: initial, tab: 'discover' },
        '',
        `?idea=${encodeURIComponent(d.id)}`,
      );
    }
  }, [lookup]);

  function switchTab(next) {
    setTab(next);
    window.history.replaceState({ phils: true, stack: [], tab: next }, '', '/');
  }

  function toggleSave(id) {
    const adding = !saved.includes(id);
    setSaved((previous) =>
      adding ? [...previous, id] : previous.filter((item) => item !== id),
    );
    notify(adding ? 'Saved to your shelf' : 'Removed from shelf');
  }

  async function share(d) {
    const url = new URL(`?idea=${encodeURIComponent(d.id)}`, location.origin).href;
    const text = `"${d.hook}"\n\nRead "${d.title}" on Phils:\n${url}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: d.title, text, url });
      } else {
        await navigator.clipboard.writeText(text);
        notify('Link copied');
      }
    } catch (error) {
      if (error.name !== 'AbortError') notify('Unable to share this idea');
    }
  }

  const loadMore = useCallback(async () => {
    const base = import.meta.env.VITE_API_BASE;
    if (!base || fetching.current) return;
    fetching.current = true;
    try {
      const response = await fetch(
        `${base.replace(/\/$/, '')}/api/v1/feed?limit=50`,
        { signal: AbortSignal.timeout(10000) },
      );
      if (!response.ok) throw new Error('Feed unavailable');
      const payload = await response.json();
      if (payload.success && Array.isArray(payload.data?.discoveries)) {
        const incoming = payload.data.discoveries.filter(
          (d) => d?.id && d.title,
        );
        const cache = readStore('discoveries', []);
        const merged = new Map(
          [...cache, ...incoming].map((d) => [d.id, d]),
        );
        writeStore('discoveries', [...merged.values()]);
        setAll((previous) => {
          const found = new Set(previous.map((d) => d.id));
          return [
            ...previous,
            ...incoming.filter((d) => !found.has(d.id)).map(normalize),
          ];
        });
      }
    } catch {
      // Bundled and previously cached discoveries remain available, like Android.
    } finally {
      fetching.current = false;
    }
  }, []);

  useEffect(() => {
    loadMore();
  }, [loadMore]);

  useEffect(() => {
    if (index >= all.length - 6) loadMore();
  }, [index, all.length, loadMore]);

  const active = stack.at(-1);
  const discovery = active && lookup(active.id);
  const shared = { all, dark, saved, onSave: toggleSave, onOpen: open };

  return (
    <div className="app-shell">
      <div className="tab-layer" hidden={!!discovery}>
        {tab === 'discover' ? (
          <DiscoverView
            {...shared}
            index={index}
            setIndex={setIndex}
            onWhy={setWhy}
            loadMore={loadMore}
          />
        ) : tab === 'search' ? (
          <SearchView {...shared} />
        ) : tab === 'saved' ? (
          <SavedView {...shared} />
        ) : (
          <JourneyView {...shared} history={history} onTheme={setDark} />
        )}
      </div>

      {!discovery && <BottomNav tab={tab} onTab={switchTab} />}

      {discovery && (
        <DetailView
          key={active.key}
          d={discovery}
          dark={dark}
          saved={saved.includes(discovery.id)}
          onSave={toggleSave}
          onBack={back}
          onOpen={open}
          onShare={share}
          lookup={lookup}
          entry={records.current[active.key] || {}}
          onEntry={(changes) => {
            records.current[active.key] = {
              ...records.current[active.key],
              ...changes,
            };
          }}
        />
      )}

      {why && <WhySheet d={why} dark={dark} onClose={() => setWhy(null)} />}

      <div
        role="status"
        aria-live="polite"
        className={`toast ${toast ? 'visible' : ''}`}
      >
        {toast}
      </div>
    </div>
  );
}
