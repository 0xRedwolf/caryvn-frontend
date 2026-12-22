'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  ReactNode,
} from 'react';

const STORAGE_KEY = 'caryvn-motion';
const CHANGE_EVENT = 'caryvn-motion-change';

function isStaticPreview(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('static') === '1';
  } catch {
    return false;
  }
}

function readPaused(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'paused';
  } catch {
    return false;
  }
}

function subscribe(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  window.addEventListener('storage', cb);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => {
    mq.removeEventListener('change', cb);
    window.removeEventListener('storage', cb);
    window.removeEventListener(CHANGE_EVENT, cb);
  };
}

function getSnapshot(): string {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches || isStaticPreview();
  return `${readPaused() ? '1' : '0'}:${reduced ? '1' : '0'}`;
}

function getServerSnapshot(): string {
  return '0:0';
}

interface MotionContextValue {
  paused: boolean;
  reducedMotion: boolean;
  /** True when motion may play: neither user-paused nor OS-reduced. */
  active: boolean;
  toggle: () => void;
}

const MotionContext = createContext<MotionContextValue>({
  paused: false,
  reducedMotion: false,
  active: true,
  toggle: () => {},
});

export function MotionProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [pausedFlag, reducedFlag] = snapshot.split(':');
  const paused = pausedFlag === '1';
  const reducedMotion = reducedFlag === '1';

  const toggle = useCallback(() => {
    const next = !readPaused();
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? 'paused' : 'running');
    } catch {
      /* storage unavailable */
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion ? 'reduced' : paused ? 'paused' : 'running';
  }, [paused, reducedMotion]);

  const value = useMemo(
    () => ({
      paused,
      reducedMotion,
      active: !paused && !reducedMotion,
      toggle,
    }),
    [paused, reducedMotion, toggle]
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotionPreference() {
  return useContext(MotionContext);
}

/** True only when motion is allowed and the element is on screen. */
export function useElementActive<T extends HTMLElement>(threshold = 0.1) {
  const ref = useRef<T | null>(null);
  const { active } = useMotionPreference();
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, inView, active, running: inView && active };
}
