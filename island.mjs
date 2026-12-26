// The Dynamic Island of an iPhone, when it lies on its side: a black cat that sits with its back to you. The island itself
// is the back; we only draw two ears above it and a tail below it. It stays inside the edge where nothing else may stand.
const probe = document.createElement('i');
probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)';
const cat = document.createElement('div');
cat.className = 'island-cat';
cat.setAttribute('aria-hidden', 'true');
cat.hidden = true;
cat.innerHTML = '<svg viewBox="0 0 62 190"><path class="tail" d="M31 146q1 25 14 27 13 1 10-13-3-9-10-5"/><g class="ears"><path d="M13 42 14.500 14q.5-4 4-1.500L29 22.500h5L43.500 12.500q3.500-2.500 4 1.500L49 42Z"/></g><rect x="12.500" y="32" width="37" height="126" rx="18.500"/></svg>';

// An island and not the older notch: its edge is wider. The island itself lies 48 points from the end of that edge.
function place() {
  const style = getComputedStyle(probe), room = Math.min(parseFloat(style.paddingLeft), parseFloat(style.paddingRight));
  const turned = window.orientation ?? (globalThis.screen?.orientation?.type === 'landscape-primary' ? 90 : -90);
  cat.hidden = !(/iPhone/.test(navigator.userAgent) && innerWidth > innerHeight && room >= 56);
  if (cat.hidden) return;
  // With the bar of Safari in view the page starts lower than the screen.
  const short = Math.min(screen.width, screen.height), middle = short / 2 - Math.max(0, short - innerHeight);
  cat.classList.toggle('on-right', turned === -90);
  cat.style.setProperty('--edge', room - 48 - 12.5 + 'px');
  cat.style.setProperty('--middle', middle + 'px');
}
document.body.append(probe, cat);
place();
addEventListener('resize', place);
addEventListener('orientationchange', () => setTimeout(place, 250));
