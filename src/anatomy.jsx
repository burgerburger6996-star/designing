import { useEffect, useMemo, useRef, useState } from 'react';
import './anatomy.css';

/* Anatomy Mode: a friendly built-in editor for learning design keywords.
   It sits on top of the replica and changes nothing until opened.
   Controls write one override style tag plus one window global that the
   scene reads for orbit speed, so Reset is simply removing both. */

const DEFAULTS = {
  orbitSpeed: 2.5, orbitPaused: false, sceneOpacity: 100,
  gradStart: '#7f83e8', gradEnd: '#2a1a6e', gradAngle: 172,
  navHeight: 88, navBlur: 14, navTint: 0,
  toggleRadius: 40, toggleSize: 14.5, toggleActive: '#8b7fe8',
  eyebrowSize: 15, eyebrowSpacing: 0, eyebrowColour: '#ffffff',
  typeSize: 100, typeSpacing: -1, typeEnd: '#f3c6e3',
  portraitOpacity: 100, portraitBright: 100, portraitSat: 100,
  ctaColour: '#111111', ctaRadius: 29, ctaHeight: 58,
  brandsHeight: 54, brandsGap: 64, brandsColour: '#6b56cd',
  stepsHead: 60, stepsRadius: 20, stepsCard: '#f6f4fc',
  voicesRadius: 24, voicesGap: 20, voicesHeight: 560,
  dashRadius: 28, dashPad: 24, dashBg: '#e7e3fb',
  faqRadius: 18, faqGap: 12, faqColour: '#5b2ee5',
  footerPad: 96, footerSize: 15, sectionPad: 130,
};

const range = (key, label, min, max, step, unit) => ({ key, label, min, max, step, unit, type: 'range' });
const colour = (key, label) => ({ key, label, type: 'colour' });

const LAYERS = [
  { id: 'nav', name: 'Navigation bar', sel: '.header', colour: '#ff5078', side: 'left', point: [0.5, 0.95], labelBelow: true,
    meaning: 'The top menu. It stays fixed while you scroll, so links are always one tap away.',
    chips: ['fixed header', 'transparent', 'z-index'],
    say: 'Make the navigation bar shorter and add more glass blur behind it.',
    controls: [range('navHeight', 'Bar height', 56, 130, 1, 'px'), range('navBlur', 'Glass blur', 0, 40, 1, 'px'), range('navTint', 'Purple tint', 0, 80, 1, '%')] },
  { id: 'toggle', name: 'Segmented toggle', sel: '.switch', colour: '#00beff', side: 'left', point: [0.5, 0.5], labelBelow: true,
    meaning: 'Two choices in one pill. The lit side shows which page you are on, brands or creators.',
    chips: ['segmented control', 'active state', 'pill'],
    say: 'Make the segmented toggle less round and change the active side colour.',
    controls: [range('toggleRadius', 'Corner radius', 0, 40, 1, 'px'), range('toggleSize', 'Text size', 11, 20, 0.5, 'px'), colour('toggleActive', 'Active side colour')] },
  { id: 'eyebrow', name: 'Eyebrow text', sel: '.scene .badge', colour: '#ffd23c', side: 'right', point: [0.62, 0.5],
    meaning: 'The small line above the big headline. It tells you who the page is for, before the headline sells it.',
    chips: ['eyebrow', 'kicker', 'letter spacing'],
    say: 'Make the eyebrow text bigger and add letter spacing.',
    controls: [range('eyebrowSize', 'Text size', 10, 24, 0.5, 'px'), range('eyebrowSpacing', 'Letter spacing', 0, 6, 0.5, 'px'), colour('eyebrowColour', 'Text colour')] },
  { id: 'type', name: 'Display typography', sel: '.scene-h1', colour: '#ffaa00', side: 'left', point: [0.16, 0.5], labelBelow: true,
    meaning: 'The huge headline font, Anton. Tall, narrow, all caps. White fading into pink is a gradient text fill.',
    chips: ['display type', 'Anton', 'gradient text'],
    say: 'Make the display typography smaller and tighten the letter spacing.',
    controls: [range('typeSize', 'Headline size', 56, 140, 1, 'px'), range('typeSpacing', 'Letter spacing', -4, 6, 0.5, 'px'), colour('typeEnd', 'Gradient end colour')] },
  { id: 'portrait', name: 'Hero portrait', sel: '.scene-portrait', colour: '#00dc96', side: 'left', point: [0.5, 0.38],
    meaning: 'The face the whole hero is built around. The ring is centred on her face, not on the page.',
    chips: ['hero image', 'focal point', 'cut-out'],
    say: 'Make the hero portrait brighter and keep the ring centred on the face.',
    controls: [range('portraitOpacity', 'Opacity', 20, 100, 1, '%'), range('portraitBright', 'Brightness', 60, 140, 1, '%'), range('portraitSat', 'Colour strength', 0, 180, 1, '%')] },
  { id: 'orbit', name: 'WebGL glass orbit', sel: '.scene-stage', colour: '#aa96ff', side: 'right', point: [0.72, 0.55],
    meaning: 'Glass cards circle the face in real 3D. Front cards bend the face behind them. That bend is called refraction.',
    chips: ['orbit', 'refraction', 'glassmorphism'],
    say: 'Slow the orbit speed to 1.5 degrees a second. Keep the ring centred on the face.',
    controls: [range('orbitSpeed', 'Orbit speed', 0, 10, 0.1, 'deg/s'), range('sceneOpacity', 'Scene opacity', 30, 100, 1, '%')] },
  { id: 'gradient', name: 'Page gradient', sel: '.scene-pin', colour: '#7c83e8', side: 'right', point: [0.16, 0.3], noLabel: true,
    meaning: 'The purple background. It is not one flat colour, it fades from light at the top to dark at the bottom.',
    chips: ['gradient', 'background', 'colour stop'],
    say: 'Change the page gradient start colour and make the angle steeper.',
    controls: [colour('gradStart', 'Top colour'), colour('gradEnd', 'Bottom colour'), range('gradAngle', 'Gradient angle', 90, 260, 1, 'deg')] },
  { id: 'cta', name: 'CTA buttons', sel: '.hero-ctas-wrap .ctas', colour: '#bef264', side: 'left', point: [0.08, 0.5],
    meaning: 'CTA means call to action. The dark button is the main action, the glass one is the second choice.',
    chips: ['CTA', 'primary button', 'border radius'],
    say: 'Make the primary CTA taller, less round, and change its colour.',
    controls: [colour('ctaColour', 'Dark button colour'), range('ctaRadius', 'Corner radius', 0, 40, 1, 'px'), range('ctaHeight', 'Button height', 40, 80, 1, 'px')] },
  { id: 'brands', name: 'Brands strip', sel: '.brands-bar', colour: '#ff82c8', side: 'right', point: [0.78, 0.5], labelAbove: true,
    meaning: 'A thin bar of company logos. It builds trust fast, so it sits right under the hero.',
    chips: ['logo strip', 'social proof', 'wordmark'],
    say: 'Make the brands strip taller and spread the logos wider apart.',
    controls: [range('brandsHeight', 'Strip height', 36, 100, 1, 'px'), range('brandsGap', 'Logo gap', 16, 130, 2, 'px'), colour('brandsColour', 'Strip colour')] },
  { id: 'steps', name: 'Steps scene', sel: '.scene-copies', colour: '#ffaa50', side: 'right', point: [0.5, 0.4], scrollFrac: 0.42, showAfterScroll: 0.8,
    meaning: 'Scrolling pins the scene and dollies the camera into the ring. Each step rotates the ring 45 degrees while text crossfades.',
    chips: ['scroll pin', 'camera dolly', 'crossfade'],
    say: 'Make the step headline smaller and the step card corners rounder.',
    controls: [range('stepsHead', 'Step headline size', 34, 84, 1, 'px'), range('stepsRadius', 'Card corner radius', 0, 44, 1, 'px'), colour('stepsCard', 'Card colour')] },
  { id: 'voices', name: 'Creator grid', sel: '.voices', colour: '#78e6a0', side: 'left', point: [0.5, 0.12],
    meaning: 'Cards in rows and columns, called a grid. Filters above it change which creators show.',
    chips: ['grid', 'card', 'filter'],
    say: 'Make the creator grid cards shorter with rounder corners and a bigger gap.',
    controls: [range('voicesRadius', 'Card corner radius', 0, 48, 1, 'px'), range('voicesGap', 'Grid gap', 4, 48, 1, 'px'), range('voicesHeight', 'Card height', 360, 680, 10, 'px')] },
  { id: 'dash', name: 'Dashboard', sel: '.dash', colour: '#ff7878', side: 'right', point: [0.5, 0.08],
    meaning: 'Numbers in panels: chart, totals, lists. Hovering the chart snaps a tooltip to each day.',
    chips: ['dashboard', 'KPI', 'tooltip'],
    say: 'Make the dashboard panel rounder and change its background colour.',
    controls: [range('dashRadius', 'Panel corner radius', 0, 52, 1, 'px'), range('dashPad', 'Panel padding', 8, 56, 1, 'px'), colour('dashBg', 'Panel colour')] },
  { id: 'faq', name: 'FAQ accordion', sel: '.faq', colour: '#c8aaff', side: 'left', point: [0.62, 0.3],
    meaning: 'Questions that open and close one at a time. That open and close pattern is called an accordion.',
    chips: ['accordion', 'expand', 'collapse'],
    say: 'Make the FAQ accordion rows rounder with more space between them.',
    controls: [range('faqRadius', 'Row corner radius', 0, 40, 1, 'px'), range('faqGap', 'Space between rows', 2, 32, 1, 'px'), colour('faqColour', 'Row colour')] },
  { id: 'footer', name: 'Footer', sel: 'footer', colour: '#aaaaBE', side: 'left', point: [0.3, 0.2],
    meaning: 'The bottom of the page. Links grouped in columns, plus the small legal line.',
    chips: ['footer', 'link columns', 'section spacing'],
    say: 'Give the footer more top padding and make section spacing bigger.',
    controls: [range('footerPad', 'Footer top padding', 32, 180, 2, 'px'), range('footerSize', 'Link text size', 11, 20, 0.5, 'px'), range('sectionPad', 'Section top spacing', 56, 200, 2, 'px')] },
];

function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function cssFor(v) {
  return `
  body{background:radial-gradient(1100px 720px at 50% 260px,rgba(255,255,255,.34),transparent 62%),linear-gradient(${v.gradAngle}deg,${v.gradStart} 0,#8677e9 900px,#8a6fe8 26%,#7e62de 58%,#5c40bc 82%,${v.gradEnd} 94%,#1d1250 100%)!important}
  .header{height:${v.navHeight}px!important;background:${rgba('#7c5cfc', v.navTint / 100)}!important}
  .header .glass{backdrop-filter:blur(${v.navBlur}px)!important;-webkit-backdrop-filter:blur(${v.navBlur}px)!important}
  .switch{border-radius:${v.toggleRadius}px!important}
  .switch a{border-radius:${v.toggleRadius}px!important;font-size:${v.toggleSize}px!important}
  .switch a.on{background:${v.toggleActive}!important}
  .scene .badge{font-size:${v.eyebrowSize}px!important;letter-spacing:${v.eyebrowSpacing}px!important;color:${v.eyebrowColour}!important}
  .scene-h1{font-size:${v.typeSize}px!important;letter-spacing:${v.typeSpacing}px!important}
  :root{--pink:${v.typeEnd}}
  .scene-portrait{opacity:${v.portraitOpacity / 100}!important;filter:brightness(${v.portraitBright}%) saturate(${v.portraitSat}%) drop-shadow(0 26px 60px rgba(43,32,110,.32))!important}
  .scene-gl{opacity:${v.sceneOpacity / 100}!important}
  .btn.dark{background:${v.ctaColour}!important}
  .hero-ctas-wrap .btn{border-radius:${v.ctaRadius}px!important;height:${v.ctaHeight}px!important}
  .brands-bar{height:${v.brandsHeight}px!important;gap:${v.brandsGap}px!important;background:${v.brandsColour}!important}
  .step-h{font-size:${v.stepsHead}px!important}
  .step-card{border-radius:${v.stepsRadius}px!important;background:${v.stepsCard}!important}
  .voice-card{border-radius:${v.voicesRadius}px!important;height:${v.voicesHeight}px!important}
  .voices-grid{gap:${v.voicesGap}px!important}
  .dash{border-radius:${v.dashRadius}px!important;padding:${v.dashPad}px!important;background:${v.dashBg}!important}
  .acc{border-radius:${v.faqRadius}px!important;background:${rgba(v.faqColour, 0.3)}!important}
  .accordion{gap:${v.faqGap}px!important}
  footer{padding-top:${v.footerPad}px!important}
  footer nav a{font-size:${v.footerSize}px!important}
  .section{padding-top:${v.sectionPad}px!important}`;
}

/* The site runs inside a scaled frame between the panels, like a Figma
   frame, at a fixed desktop size (1440x900). That is what keeps the full
   nav and headline visible and clickable at any window size. The editor
   reaches into the frame (same origin) to measure elements for labels,
   apply live controls, and hear clicks on the glass cards. */
const FRAME_W = 1440, FRAME_H = 900;
const PANEL_L = 208, PANEL_R = 292, TOP_H = 56, SCRUB_H = 76;

function frameGeometry(vw, vh) {
  if (vw <= 760) {
    const top = TOP_H + 64, h = Math.max(240, vh - top - Math.round(vh * 0.46));
    return { x: 0, y: top, w: vw, h, scale: 1, innerW: vw, innerH: h,
      canvas: { left: 0, right: vw, top, bottom: top + h } };
  }
  const canvas = { left: PANEL_L, right: vw - PANEL_R, top: TOP_H, bottom: vh - SCRUB_H };
  const scale = Math.min((canvas.right - canvas.left - 24) / FRAME_W,
    (canvas.bottom - canvas.top - 24) / FRAME_H);
  const w = FRAME_W * scale, h = FRAME_H * scale;
  return { x: canvas.left + (canvas.right - canvas.left - w) / 2,
    y: canvas.top + (canvas.bottom - canvas.top - h) / 2,
    w, h, scale, innerW: FRAME_W, innerH: FRAME_H, canvas };
}

export default function Anatomy() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const inFrame = params.get('anatomy') === 'frame';
  const [open, setOpen] = useState(params.get('anatomy') === '1');
  const [labels, setLabels] = useState(true);
  const [selected, setSelected] = useState(
    LAYERS.some(l => l.id === params.get('layer')) ? params.get('layer') : 'orbit');
  const [values, setValues] = useState(DEFAULTS);
  const [rects, setRects] = useState({});
  const [copied, setCopied] = useState(false);
  const [scrub, setScrub] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [page, setPage] = useState(
    window.location.pathname.replace(/\/+$/, '') === '/creator' ? 'creator' : 'brands');
  const [frameSrc, setFrameSrc] = useState(
    (window.location.pathname.replace(/\/+$/, '') === '/creator' ? '/creator' : '/') + '?anatomy=frame');
  const [win, setWin] = useState({ w: window.innerWidth, h: window.innerHeight });
  const frameRef = useRef(null);
  const raf = useRef(0);
  const stateRef = useRef({});
  stateRef.current = { values, page };

  const layer = LAYERS.find(l => l.id === selected) || LAYERS[0];
  const dirty = JSON.stringify(values) !== JSON.stringify(DEFAULTS);
  const geo = frameGeometry(win.w, win.h);
  const mobile = win.w <= 760;

  useEffect(() => {
    const onResize = () => setWin({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  /* Hide the parent copy of the site while the editor is open. The frame
     holds the live copy. Closing restores the clean site exactly. */
  useEffect(() => {
    document.documentElement.classList.toggle('anatomy-on', open && !inFrame);
    return () => document.documentElement.classList.remove('anatomy-on');
  }, [open, inFrame]);

  const frameDoc = () => {
    try { return frameRef.current?.contentDocument || null; } catch { return null; }
  };
  const frameWin = () => {
    try { return frameRef.current?.contentWindow || null; } catch { return null; }
  };

  const applyValues = (v) => {
    const fw = frameWin(), doc = frameDoc();
    if (fw) fw.__anatomyOrbit = { speed: v.orbitSpeed, paused: v.orbitPaused };
    if (!doc?.head) return;
    let tag = doc.getElementById('anatomy-overrides');
    if (JSON.stringify(v) === JSON.stringify(DEFAULTS)) { tag?.remove(); return; }
    if (!tag) { tag = doc.createElement('style'); tag.id = 'anatomy-overrides'; doc.head.appendChild(tag); }
    tag.textContent = cssFor(v);
  };

  useEffect(() => { if (open) applyValues(values); }, [values, open]);

  const goPage = (next) => {
    setPage(next);
    setFrameSrc((next === 'creator' ? '/creator' : '/') + '?anatomy=frame');
  };

  /* Clicks inside the frame: page tabs switch the frame page, glass cards
     and the hero scene select the orbit, other parts select themselves.
     Dropdown buttons and menu links keep working natively. */
  const attachFrame = () => {
    const doc = frameDoc(), fw = frameWin();
    if (!doc || !fw) return;
    applyValues(stateRef.current.values);
    if (doc.documentElement.dataset.anatomyWired) return;
    doc.documentElement.dataset.anatomyWired = '1';
    const cursor = doc.createElement('style');
    cursor.textContent = '.scene{cursor:pointer}.scene a,.scene button{cursor:pointer}';
    doc.head.appendChild(cursor);
    doc.addEventListener('click', (e) => {
      const t = e.target;
      const a = t.closest?.('a[href]');
      if (a) {
        const href = a.getAttribute('href') || '';
        const path = href.split(/[?#]/)[0];
        if (path === '/' || path === '/creator') {
          e.preventDefault();
          setSelected('toggle'); setCopied(false);
          goPage(path === '/creator' ? 'creator' : 'brands');
          return;
        }
        if (t.closest('.hero-ctas-wrap')) {
          e.preventDefault(); setSelected('cta'); setCopied(false); return;
        }
        if (t.closest('.header')) { setSelected('nav'); setCopied(false); return; }
        return; /* anchor jumps inside the frame keep working */
      }
      const pickId = (id) => { setSelected(id); setCopied(false); };
      if (t.closest('.switch')) return pickId('toggle');
      if (t.closest('.header')) return pickId('nav');
      if (t.closest('.brands-bar')) return pickId('brands');
      if (t.closest('.scene-h1')) return pickId('type');
      if (t.closest('.scene .badge')) return pickId('eyebrow');
      if (t.closest('.scene-portrait')) return pickId('portrait');
      if (t.closest('.scene-copies')) return pickId('steps');
      if (t.closest('.scene')) return pickId('orbit');
      if (t.closest('.voices')) return pickId('voices');
      if (t.closest('.dash')) return pickId('dash');
      if (t.closest('.faq')) return pickId('faq');
      if (t.closest('footer')) return pickId('footer');
    }, true);
  };

  /* Track element positions inside the frame for labels and highlight,
     converted into editor window coordinates. */
  useEffect(() => {
    if (!open) return undefined;
    const measure = () => {
      const doc = frameDoc(), fw = frameWin();
      const g = frameGeometry(window.innerWidth, window.innerHeight);
      if (doc && fw) {
        const next = {};
        for (const l of LAYERS) {
          const el = doc.querySelector(l.sel);
          if (!el) continue;
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            next[l.id] = { x: g.x + r.x * g.scale, y: g.y + r.y * g.scale,
              w: r.width * g.scale, h: r.height * g.scale };
          }
        }
        setRects(prev => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
        setDropdownOpen(!!doc.querySelector('.dropdown'));
        const scene = doc.querySelector('.scene');
        if (scene) {
          const max = Math.max(1, scene.offsetHeight - fw.innerHeight);
          setScrub(Math.min(100, Math.max(0, (fw.scrollY / max) * 100)));
        }
      }
    };
    const loop = () => { measure(); raf.current = requestAnimationFrame(loop); };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [open, frameSrc]);

  const pick = (l, scroll = true) => {
    setSelected(l.id); setCopied(false);
    if (!scroll) return;
    const doc = frameDoc(), fw = frameWin();
    if (!doc || !fw) return;
    if (l.scrollFrac !== undefined) {
      const scene = doc.querySelector('.scene');
      if (scene) fw.scrollTo({ top: scene.offsetHeight * l.scrollFrac, behavior: 'smooth' });
      return;
    }
    const el = doc.querySelector(l.sel);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const inView = r.top > 70 && r.top < fw.innerHeight * 0.75;
    if (!inView) {
      fw.scrollTo({ top: fw.scrollY + r.top - fw.innerHeight * 0.3, behavior: 'smooth' });
    }
  };

  const set = (key, val) => setValues(v => ({ ...v, [key]: val }));
  const reset = () => {
    setValues(DEFAULTS);
    applyValues(DEFAULTS);
    const fw = frameWin();
    if (fw) fw.scrollTo({ top: 0, behavior: 'smooth' });
    setScrub(0);
  };

  const copySay = async () => {
    try { await navigator.clipboard.writeText(layer.say); }
    catch {
      const ta = document.createElement('textarea');
      ta.value = layer.say; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
    }
    setCopied(true);
  };

  const onScrub = (val) => {
    setScrub(val);
    const doc = frameDoc(), fw = frameWin();
    const scene = doc?.querySelector('.scene');
    if (!scene || !fw) return;
    const max = scene.offsetHeight - fw.innerHeight;
    fw.scrollTo({ top: (val / 100) * max, behavior: 'instant' });
  };

  if (inFrame) return null;

  if (!open) {
    return (
      <button type="button" className="anatomy-open" onClick={() => setOpen(true)}
        aria-label="Open Anatomy Mode, the design learning editor">
        <span className="anatomy-open-dot" /> Anatomy
      </button>
    );
  }

  const selRect = rects[layer.id];
  const inFrameRect = (r) => r && r.y + r.h > geo.y && r.y < geo.y + geo.h &&
    r.x + r.w > geo.x && r.x < geo.x + geo.w;
  const showLabels = labels && !dropdownOpen;
  const visible = LAYERS.filter(l => {
    if (mobile && l.id !== selected) return false;
    const r = rects[l.id];
    if (!r || l.noLabel || !inFrameRect(r)) return false;
    if (l.showAfterScroll) {
      const fw = frameWin();
      if (!fw || fw.scrollY < fw.innerHeight * l.showAfterScroll) return false;
    }
    return true;
  });

  const labelPos = (l) => {
    const r = rects[l.id];
    const tx = r.x + r.w * l.point[0], ty = r.y + r.h * l.point[1];
    const w = Math.min(mobile ? 150 : 190, 34 + l.name.length * 8.2);
    let x = l.side === 'left' ? tx - w - 56 : tx + 56;
    /* Nav area labels sit below the header, never on top of it. */
    let y = l.labelBelow ? ty + 22 : l.labelAbove ? ty - 66 : ty - 19;
    x = Math.min(Math.max(x, geo.canvas.left + 8), Math.max(geo.canvas.left + 8, geo.canvas.right - w - 8));
    y = Math.min(Math.max(y, geo.canvas.top + 8), geo.canvas.bottom - 48);
    return { x, y, w, tx, ty };
  };

  return (
    <div className="anatomy" role="dialog" aria-label="Anatomy Mode editor">
      <header className="anatomy-top">
        <strong>designing <span>/ Anatomy Mode</span></strong>
        <div className="anatomy-page-tabs" role="tablist" aria-label="Site page">
          <button type="button" role="tab" aria-selected={page === 'brands'}
            className={page === 'brands' ? 'on' : ''} onClick={() => goPage('brands')}>Brands</button>
          <button type="button" role="tab" aria-selected={page === 'creator'}
            className={page === 'creator' ? 'on' : ''} onClick={() => goPage('creator')}>Creators</button>
        </div>
        <div className="anatomy-top-actions">
          <button type="button" className={labels ? 'on' : ''} onClick={() => setLabels(!labels)}>
            Labels {labels ? 'on' : 'off'}
          </button>
          <button type="button" className={values.orbitPaused ? 'on' : ''}
            onClick={() => set('orbitPaused', !values.orbitPaused)}>
            {values.orbitPaused ? 'Play orbit' : 'Pause orbit'}
          </button>
          <button type="button" className="reset-top" onClick={reset}>Reset</button>
          <button type="button" className="close" onClick={() => setOpen(false)}>Close</button>
        </div>
      </header>

      <nav className="anatomy-layers" aria-label="Design layers">
        <p className="anatomy-panel-title">Layers</p>
        <p className="anatomy-hint">Tap a name, a label, or the glass cards on the site.</p>
        {LAYERS.map(l => (
          <button key={l.id} type="button"
            className={l.id === selected ? 'anatomy-layer on' : 'anatomy-layer'}
            onClick={() => pick(l)}>
            <i style={{ background: l.colour }} />{l.name}
          </button>
        ))}
      </nav>

      <div className="anatomy-frame-wrap"
        style={{ left: geo.x, top: geo.y, width: geo.w, height: geo.h }}>
        <iframe ref={frameRef} className="anatomy-frame" title="Site preview frame"
          src={frameSrc} onLoad={attachFrame}
          style={{ width: geo.innerW, height: geo.innerH,
            transform: `scale(${geo.scale})` }} />
      </div>

      {showLabels && (
        <svg className="anatomy-lines" width={win.w} height={win.h} aria-hidden="true">
          {visible.map(l => {
            const p = labelPos(l);
            const sx = l.side === 'left' ? p.x + p.w : p.x;
            return (
              <g key={l.id}>
                <line x1={sx} y1={p.y + 19} x2={p.tx} y2={p.ty} stroke={l.colour} strokeWidth="2.5" />
                <circle cx={p.tx} cy={p.ty} r="6" fill={l.colour} stroke="#fff" strokeWidth="2" />
              </g>
            );
          })}
        </svg>
      )}
      {showLabels && visible.map(l => {
        const p = labelPos(l);
        return (
          <button key={l.id} type="button" className="anatomy-label"
            style={{ left: p.x, top: p.y, width: p.w, background: l.colour }}
            onClick={() => pick(l, false)}>
            {l.name}
          </button>
        );
      })}

      {selRect && inFrameRect(selRect) && (
        <div className="anatomy-highlight" aria-hidden="true"
          style={{
            left: Math.max(selRect.x, geo.x), top: Math.max(selRect.y, geo.y),
            width: Math.min(selRect.w, geo.x + geo.w - Math.max(selRect.x, geo.x)),
            height: Math.min(selRect.h, geo.y + geo.h - Math.max(selRect.y, geo.y)),
            borderColor: layer.colour,
          }} />
      )}

      <aside className="anatomy-inspector" aria-label="Inspector">
        <p className="anatomy-panel-title">Inspector</p>
        <h2>{layer.name}</h2>
        <p className="anatomy-meaning">{layer.meaning}</p>
        <div className="anatomy-chips">
          {layer.chips.map(c => <span key={c}>{c}</span>)}
        </div>

        <p className="anatomy-section">Change it live</p>
        {layer.controls.map(c => c.type === 'range' ? (
          <label key={c.key} className="anatomy-control">
            <span>{c.label}<b>{values[c.key]}{c.unit}</b></span>
            <input type="range" min={c.min} max={c.max} step={c.step}
              value={values[c.key]} onChange={e => set(c.key, Number(e.target.value))}
              aria-label={c.label} />
          </label>
        ) : (
          <label key={c.key} className="anatomy-control colour">
            <span>{c.label}<b>{values[c.key]}</b></span>
            <input type="color" value={values[c.key]}
              onChange={e => set(c.key, e.target.value)} aria-label={c.label} />
          </label>
        ))}
        {layer.id === 'orbit' && (
          <button type="button" className="anatomy-wide"
            onClick={() => set('orbitPaused', !values.orbitPaused)}>
            {values.orbitPaused ? 'Play the orbit' : 'Pause the orbit'}
          </button>
        )}

        <div className="anatomy-say">
          <p>Say it like this</p>
          <strong>{layer.say}</strong>
          <button type="button" onClick={copySay}>{copied ? 'Copied' : 'Copy sentence'}</button>
        </div>
        <button type="button" className="anatomy-wide reset-inspector" onClick={reset}>
          Reset everything
        </button>
      </aside>

      <div className="anatomy-scrub">
        <span>Scroll scrub</span>
        <input type="range" min="0" max="100" step="0.1" value={scrub}
          onChange={e => onScrub(Number(e.target.value))}
          aria-label="Scroll through the hero and steps scene" />
        <small>Hero to steps</small>
      </div>
    </div>
  );
}
