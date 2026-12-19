// The cart and what the client typed, kept on their phone and nowhere else.
import { useSyncExternalStore } from 'react';
import { addLine, parseCart, parseClient, setQuantity, type CartLine, type Client } from './rules';

const CHANGED = 'sonaa-saved';
const ADDED = 'sonaa-added';

function box<T>(key: string, parse: (raw: string | null) => T) {
  let last: { raw: string | null; value: T } | undefined;
  // Some private windows refuse to save. The cart then lasts until the page is closed.
  let memory: string | null = null;
  let refused = false;

  function read(): string | null {
    try {
      return refused ? memory : localStorage.getItem(key);
    } catch {
      return memory;
    }
  }

  return {
    // React asks often and needs the same object back until something changes.
    get(): T {
      const raw = read();
      if (!last || last.raw !== raw) last = { raw, value: parse(raw) };
      return last.value;
    },
    set(value: T | null) {
      memory = value === null ? null : JSON.stringify(value);
      try {
        if (memory === null) localStorage.removeItem(key);
        else localStorage.setItem(key, memory);
      } catch {
        refused = true;
      }
      window.dispatchEvent(new Event(CHANGED));
    },
  };
}

const cart = box('sonaa-cart', parseCart);
const client = box('sonaa-client', parseClient);
/** The order button was pressed for this cart. Nobody knows if the message was sent, so the page only asks. */
const sent = box('sonaa-sent', (raw) => raw === 'true');

function subscribe(listener: () => void) {
  window.addEventListener('storage', listener); // the other tabs
  window.addEventListener(CHANGED, listener);
  return () => {
    window.removeEventListener('storage', listener);
    window.removeEventListener(CHANGED, listener);
  };
}

const onServer = () => undefined;
/** These are undefined on the server and while the page starts, because only the phone knows them. */
export const useCart = () => useSyncExternalStore(subscribe, cart.get, onServer);
export const useClient = () => useSyncExternalStore(subscribe, client.get, onServer);
export const useSent = () => useSyncExternalStore(subscribe, sent.get, onServer);

function change(lines: CartLine[]) {
  cart.set(lines);
  sent.set(null);
}

export const cartStore = {
  add(line: CartLine) {
    change(addLine(cart.get(), line));
    window.dispatchEvent(new CustomEvent(ADDED, { detail: line }));
  },
  setQuantity: (line: CartLine, quantity: number) => change(setQuantity(cart.get(), line, quantity)),
  saveClient: (changes: Partial<Client>) => client.set({ ...client.get(), ...changes }),
  markSent: () => sent.set(true),
  /** For the next order. The name and the address stay. */
  empty() {
    change([]);
    client.set({ ...client.get(), day: '', note: '' });
  },
  eraseAll() {
    cart.set(null);
    client.set(null);
    sent.set(null);
  },
  onAdded(listener: (line: CartLine) => void) {
    const handle = (event: Event) => listener((event as CustomEvent<CartLine>).detail);
    window.addEventListener(ADDED, handle);
    return () => window.removeEventListener(ADDED, handle);
  },
};
