// Whether the search is open lives in the address (?search), so the phone's back button closes it,
// and coming back from a dish finds the results still there.

const CHANGED = 'home-search';
const changed = () => window.dispatchEvent(new Event(CHANGED));
let opened = false; // this visit added the address itself, so closing can go back instead of adding another step

export const searchState = {
  subscribe(listener: () => void) {
    window.addEventListener('popstate', listener);
    window.addEventListener(CHANGED, listener);
    return () => {
      window.removeEventListener('popstate', listener);
      window.removeEventListener(CHANGED, listener);
    };
  },
  isOpen: () => new URLSearchParams(window.location.search).has('search'),
  onServer: () => false,
  open() {
    if (searchState.isOpen()) return;
    window.history.pushState(null, '', '?search');
    opened = true;
    changed();
  },
  close() {
    if (opened) {
      opened = false;
      window.history.back(); // fires popstate
    } else {
      window.history.replaceState(null, '', window.location.pathname);
      changed();
    }
  },
};
