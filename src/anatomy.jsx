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
  ringRadius: 100, cardScale: 100, glassOpacity: 100, glassTint: '#e9e4ff',
  tintStrength: 0, refraction: 100, depthBlur: 100, rimBright: 100,
  loadIn: 1.6, revealDur: 0.8, revealDist: 30, dropdownDur: 0.2,
  faqDur: 0.4, morphSpeed: 100, morphPaused: false, tooltipOn: true,
  tiltAmt: 1, fanLift: 16, hoverDur: 0.18, crossfade: 24, snapDur: 0.18,
  parallax: 100, sinkAmt: 100, stepRotate: 100, flyDist: 100,
  logoSize: 44, dropdownRadius: 24, dropdownBg: '#fbfafe',
  filterRadius: 24, filterActive: '#ffffff', cardRadius: 24,
  kpiBg: '#f1effa', kpiRadius: 16, tileRadius: 16, campRadius: 16,
  runRadius: 28, sideRadius: 28, fanCardW: 200, rateAccent: '#5b2ee5',
  headSize: 64, finalSize: 84, railSize: 14, saveSize: 40,
};

const range = (key, label, min, max, step, unit, group) =>
  ({ key, label, min, max, step, unit, type: 'range', group });
const colour = (key, label, group) => ({ key, label, type: 'colour', group });
const toggle = (key, label, group) => ({ key, label, type: 'toggle', group });
const action = (id, label, group) => ({ key: id, label, type: 'action', group });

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
    meaning: 'Glass cards circle the face in real 3D. Front cards bend the face behind them. That bend is called refraction. Every part of the glass is settable below.',
    chips: ['orbit', 'refraction', 'glassmorphism', 'rim light', 'depth blur'],
    say: 'Slow the orbit speed to 1.5 degrees a second, widen the ring radius, and soften the refraction.',
    controls: [
      range('orbitSpeed', 'Orbit speed', 0, 10, 0.1, 'deg/s', 'Motion'),
      range('ringRadius', 'Ring radius, wider or tighter', 60, 140, 1, '%', 'Ring shape'),
      range('cardScale', 'Glass card size', 60, 140, 1, '%', 'Ring shape'),
      range('glassOpacity', 'Glass opacity', 20, 100, 1, '%', 'Glass material'),
      colour('glassTint', 'Glass tint colour', 'Glass material'),
      range('tintStrength', 'Tint strength', 0, 100, 1, '%', 'Glass material'),
      range('refraction', 'Refraction, the bend strength', 0, 250, 5, '%', 'Glass material'),
      range('depthBlur', 'Depth blur on back cards', 0, 300, 5, '%', 'Glass material'),
      range('rimBright', 'Rim brightness, edge light', 0, 250, 5, '%', 'Glass material'),
      range('sceneOpacity', 'Whole scene opacity', 30, 100, 1, '%', 'Glass material'),
    ] },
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
    controls: [range('stepsHead', 'Step headline size', 34, 84, 1, 'px', 'Step copy'),
      range('stepsRadius', 'Card corner radius', 0, 44, 1, 'px', 'Step copy'), colour('stepsCard', 'Card colour', 'Step copy'),
      range('crossfade', 'Step crossfade width', 4, 60, 1, '%', 'Scroll animation')] },
  { id: 'voices', name: 'Creator grid', sel: '.voices', colour: '#78e6a0', side: 'left', point: [0.5, 0.12],
    meaning: 'Cards in rows and columns, called a grid. Filters above it change which creators show.',
    chips: ['grid', 'card', 'filter'],
    say: 'Make the creator grid cards shorter with rounder corners and a bigger gap.',
    controls: [range('voicesRadius', 'Card corner radius', 0, 48, 1, 'px', 'Grid'),
      range('voicesGap', 'Grid gap', 4, 48, 1, 'px', 'Grid'), range('voicesHeight', 'Card height', 360, 680, 10, 'px', 'Grid'),
      range('tiltAmt', 'Card tilt amount', 0, 4, 0.1, 'deg', 'Card animation')] },
  { id: 'dash', name: 'Dashboard', sel: '.dash', colour: '#ff7878', side: 'right', point: [0.5, 0.08],
    meaning: 'Numbers in panels: chart, totals, lists. Hovering the chart snaps a tooltip to each day.',
    chips: ['dashboard', 'KPI', 'tooltip'],
    say: 'Make the dashboard panel rounder and change its background colour.',
    controls: [range('dashRadius', 'Panel corner radius', 0, 52, 1, 'px', 'Panel'),
      range('dashPad', 'Panel padding', 8, 56, 1, 'px', 'Panel'), colour('dashBg', 'Panel colour', 'Panel'),
      range('morphSpeed', 'Dot morph speed', 0, 300, 5, '%', 'Dashboard animation'),
      toggle('morphPaused', 'Pause dot morph', 'Dashboard animation'),
      toggle('tooltipOn', 'Chart tooltip on', 'Dashboard animation'),
      range('snapDur', 'Tooltip snap time', 0, 0.8, 0.02, 's', 'Dashboard animation')] },
  { id: 'faq', name: 'FAQ accordion', sel: '.faq', colour: '#c8aaff', side: 'left', point: [0.62, 0.3],
    meaning: 'Questions that open and close one at a time. That open and close pattern is called an accordion.',
    chips: ['accordion', 'expand', 'collapse'],
    say: 'Make the FAQ accordion rows rounder with more space between them.',
    controls: [range('faqRadius', 'Row corner radius', 0, 40, 1, 'px', 'Rows'),
      range('faqGap', 'Space between rows', 2, 32, 1, 'px', 'Rows'), colour('faqColour', 'Row colour', 'Rows'),
      range('faqDur', 'Accordion open time', 0, 1.2, 0.05, 's', 'FAQ animation')] },

  { id: 'logo', name: 'Logo', sel: '.logo', colour: '#ffffff', side: 'left', point: [0.5, 0.5], labelBelow: true,
    meaning: 'The wordmark. 8x in a serif, BUSINESS in display caps beside it.',
    chips: ['wordmark', 'logo lockup'], say: 'Make the logo mark bigger.',
    controls: [range('logoSize', 'Logo mark size', 24, 72, 1, 'px')] },
  { id: 'dropdown', name: 'Dropdown menu', sel: '.main-nav', colour: '#b18fd6', side: 'right', point: [0.5, 0.5], labelBelow: true,
    meaning: 'Platform and Resources open a menu panel. It fades and rises in, the chevron flips.',
    chips: ['dropdown', 'mega menu', 'chevron'], say: 'Slow the dropdown open time and round its corners more.',
    controls: [range('dropdownDur', 'Open time', 0, 0.8, 0.02, 's', 'Menu animation'),
      range('dropdownRadius', 'Corner radius', 0, 44, 1, 'px', 'Panel'), colour('dropdownBg', 'Panel colour', 'Panel')] },
  { id: 'login', name: 'Log in and header buttons', sel: '.h-right', colour: '#ffd23c', side: 'right', point: [0.5, 0.5], labelBelow: true,
    meaning: 'The right side of the nav: Log in text link plus the white and dark header buttons.',
    chips: ['header CTA', 'text link'], say: 'Make the header buttons less round.',
    controls: [range('ctaRadius', 'Button corner radius', 0, 40, 1, 'px'), range('hoverDur', 'Hover time', 0, 0.8, 0.02, 's')] },
  { id: 'rail', name: 'Steps rail', sel: '.scene-rail', colour: '#ffcf87', side: 'left', point: [0.5, 0.5], showAfterScroll: 0.8,
    meaning: 'The 01 to 05 progress list in the steps scene. The line fills as steps advance.',
    chips: ['progress rail', 'step indicator'], say: 'Make the steps rail text bigger.',
    controls: [range('railSize', 'Rail text size', 10, 22, 0.5, 'px')] },
  { id: 'stepcard', name: 'Step cards', sel: '.step-card', colour: '#ffb066', side: 'right', point: [0.5, 0.3], showAfterScroll: 0.8,
    meaning: 'The white card inside each step: brief, creator rows, draft, live post, stats.',
    chips: ['step card', 'person row', 'pill'], say: 'Round the step card corners and change its colour.',
    controls: [range('stepsRadius', 'Card corner radius', 0, 44, 1, 'px'), colour('stepsCard', 'Card colour')] },
  { id: 'filters', name: 'Creator filters', sel: '.filters', colour: '#7fe0c3', side: 'left', point: [0.5, 0.5],
    meaning: 'Filter pills above the grid. Clicking one reflows the grid instantly, no fade.',
    chips: ['filter pills', 'active state', 'reflow'], say: 'Make the filter pills less round and change the active colour.',
    controls: [range('filterRadius', 'Pill corner radius', 0, 40, 1, 'px'), colour('filterActive', 'Active pill colour')] },
  { id: 'creatorcard', name: 'Creator cards', sel: '.voice-card', colour: '#5fd68f', side: 'right', point: [0.5, 0.25],
    meaning: 'Each creator or brand card: photo, reach badge, save button, followers, price, Book button. Cards tilt and straighten on hover.',
    chips: ['creator card', 'save button', 'book button', 'tilt'], say: 'Reduce the creator card tilt and make the save button bigger.',
    controls: [range('cardRadius', 'Card corner radius', 0, 48, 1, 'px', 'Card'),
      range('saveSize', 'Save button size', 28, 64, 1, 'px', 'Card'),
      range('tiltAmt', 'Tilt amount', 0, 4, 0.1, 'deg', 'Card animation'),
      range('voicesHeight', 'Card height', 360, 680, 10, 'px', 'Card')] },
  { id: 'kpi', name: 'Dashboard KPI tiles', sel: '.kpis', colour: '#ff9d9d', side: 'right', point: [0.5, 0.5],
    meaning: 'The four number tiles: clicks, reach, demo requests, posts live. KPI means key number.',
    chips: ['KPI tile', 'delta', 'stat'], say: 'Change the KPI tile colour and corner radius.',
    controls: [colour('kpiBg', 'Tile colour'), range('kpiRadius', 'Tile corner radius', 0, 36, 1, 'px')] },
  { id: 'chart', name: 'Chart and tooltip', sel: '.chart-card', colour: '#c39bff', side: 'left', point: [0.5, 0.2],
    meaning: 'The dotted area chart. Hovering snaps the tooltip, guide line and ring marker to each day.',
    chips: ['area chart', 'tooltip snap', 'day snap'], say: 'Slow the tooltip snap, or turn the tooltip off.',
    controls: [toggle('tooltipOn', 'Tooltip on', 'Chart animation'),
      range('snapDur', 'Tooltip snap time', 0, 0.8, 0.02, 's', 'Chart animation')] },
  { id: 'clicks', name: 'Clicks by creator tiles', sel: '.clicks-card, .clicks-post', colour: '#ffb3d9', side: 'right', point: [0.5, 0.2],
    meaning: 'Photo tiles and bar rows showing who or which post brought the clicks.',
    chips: ['tile', 'bar list'], say: 'Round the clicks tiles more.',
    controls: [range('tileRadius', 'Tile corner radius', 0, 36, 1, 'px')] },
  { id: 'dotwidgets', name: 'Dot morph widgets', sel: '.reached', colour: '#8be9fd', side: 'left', point: [0.5, 0.3],
    meaning: 'Who it reached and Demo requests. Dots morph between shapes on a timer, avatars travel with them.',
    chips: ['dot morph', 'canvas widget', 'legend'], say: 'Pause the dot morph on the map shape.',
    controls: [range('morphSpeed', 'Morph speed', 0, 300, 5, '%'), toggle('morphPaused', 'Pause morph')] },
  { id: 'campaigns', name: 'Campaigns list', sel: '.camps-card, .latest-card', colour: '#f9e08a', side: 'right', point: [0.5, 0.2],
    meaning: 'Campaign and latest post tiles with status pills: Live, Approved, Briefed.',
    chips: ['campaign tile', 'status pill'], say: 'Round the campaign tiles more.',
    controls: [range('campRadius', 'Tile corner radius', 0, 36, 1, 'px')] },
  { id: 'runcards', name: 'Run it cards', sel: '.run-card', colour: '#a5d6a7', side: 'left', point: [0.5, 0.2],
    meaning: 'Self serve and Managed cards. They lean opposite ways and straighten on hover.',
    chips: ['tilt card', 'checklist'], say: 'Reduce the run-it card tilt.',
    controls: [range('runRadius', 'Card corner radius', 0, 52, 1, 'px'), range('tiltAmt', 'Tilt amount', 0, 4, 0.1, 'deg')] },
  { id: 'faqvisual', name: 'FAQ visual panel', sel: '.faq-card', colour: '#ce93d8', side: 'left', point: [0.5, 0.2],
    meaning: 'The tall panel beside the FAQ. It crossfades to match the open question.',
    chips: ['visual crossfade', 'synced panel'], say: 'Slow the FAQ visual crossfade.',
    controls: [range('faqDur', 'Crossfade and accordion time', 0, 1.2, 0.05, 's'), range('runRadius', 'Panel corner radius', 0, 52, 1, 'px')] },
  { id: 'sides', name: 'Two sides cards', sel: '.sides-grid', colour: '#90caf9', side: 'right', point: [0.5, 0.2],
    meaning: 'For brands and For creators cards with the centre post overlapping both.',
    chips: ['split cards', 'overlap', 'centre post'], say: 'Round the two sides cards more.',
    controls: [range('sideRadius', 'Card corner radius', 0, 52, 1, 'px'), range('tiltAmt', 'Tilt amount', 0, 4, 0.1, 'deg')] },
  { id: 'fan', name: 'Final fan portraits', sel: '.fan', colour: '#ffcc80', side: 'left', point: [0.5, 0.4],
    meaning: 'Eight portraits fanned like cards. Hover lifts one straight while neighbours stay.',
    chips: ['fan', 'hover lift', 'stagger reveal'], say: 'Make the fan hover lift bigger.',
    controls: [range('fanLift', 'Hover lift', 0, 48, 1, 'px'), range('fanCardW', 'Portrait card width', 120, 300, 5, 'px')] },
  { id: 'rate', name: 'Rate sliders and dot matrix', sel: '.rate-card', colour: '#80cbc4', side: 'right', point: [0.5, 0.2],
    meaning: 'Creators page only. Rate and posts sliders fill a dot matrix, one dot is 100 dollars.',
    chips: ['range slider', 'dot matrix', 'live total'], say: 'Change the rate slider accent colour.',
    controls: [colour('rateAccent', 'Slider accent colour'), range('hoverDur', 'Dot fill time', 0, 0.8, 0.02, 's')] },
  { id: 'sectionhead', name: 'Section headlines', sel: '.section-head', colour: '#e6ee9c', side: 'left', point: [0.3, 0.5],
    meaning: 'Each section title and intro pair. They reveal with a fade and rise, staggered.',
    chips: ['section head', 'reveal', 'stagger'], say: 'Make section headlines smaller and the reveal slower.',
    controls: [range('headSize', 'Headline size', 36, 96, 1, 'px'), range('revealDur', 'Reveal time', 0, 2, 0.05, 's')] },
  { id: 'final', name: 'Final call to action', sel: '.final', colour: '#f48fb1', side: 'right', point: [0.5, 0.15],
    meaning: 'The closing headline, intro and buttons above the fan.',
    chips: ['final CTA', 'closing section'], say: 'Make the final headline bigger.',
    controls: [range('finalSize', 'Final headline size', 44, 120, 1, 'px')] },
  { id: 'animations', name: 'Animations', sel: '.scene', colour: '#00d2ff', side: 'right', point: [0.5, 0.5], noLabel: true,
    meaning: 'Every motion on the page, named. Idle orbit is the ring turning on its own. Scroll scrub ties motion to your scroll. Pin holds the scene still while the camera dollies in. Crossfade trades one step for the next. Reveal is sections fading and rising in, stagger is them arriving one after another. Morph is the dashboard dots changing shape. Tooltip snap jumps to the nearest day. Accordion opens FAQ rows. Tilt is cards leaning and straightening on hover.',
    chips: ['idle orbit', 'scroll scrub', 'pin', 'camera dolly', 'crossfade', 'reveal', 'stagger', 'morph', 'tooltip snap', 'accordion', 'tilt'],
    say: 'Slow the reveal to 1.2 seconds, pause the dot morph, and make the step crossfade wider.',
    keywords: [
      ['Idle orbit', 'Ring turns on its own in the hero.', 'Slow the idle orbit to 1.5 degrees a second.'],
      ['Scroll scrub', 'Your scroll position drives the scene.', 'Make the scroll scrub reach the steps sooner.'],
      ['Pin', 'Scene stays fixed while you scroll through it.', 'Keep the hero pinned until the camera is inside the ring.'],
      ['Camera dolly', 'Camera moves into the ring on scroll.', 'Make the camera dolly slower and smoother.'],
      ['Crossfade', 'One step fades out as the next fades in.', 'Widen the step crossfade so both steps share the screen longer.'],
      ['Reveal', 'Section fades in and rises as it enters.', 'Make the reveal rise 50px over 1.2 seconds.'],
      ['Stagger', 'Items reveal one after another, delayed.', 'Stagger the creator cards by 80ms each.'],
      ['Morph', 'Dashboard dots change shape smoothly.', 'Speed up the dot morph, or pause it on the map shape.'],
      ['Tooltip snap', 'Chart tooltip jumps to the nearest day.', 'Turn the chart tooltip off, or slow its snap.'],
      ['Accordion', 'FAQ row opens while the last one closes.', 'Make the accordion open in 0.7 seconds.'],
      ['Tilt', 'Card leans, then straightens on hover.', 'Reduce the creator card tilt to half a degree.'],
      ['Parallax', 'Layers move at different speeds on scroll. Here the copy fades, portrait sinks and camera dollies while the scene is pinned.', 'Increase the parallax strength so the dolly lands sooner.'],
      ['Portrait sink', 'The face slides down and grows slightly as you scroll.', 'Reduce the portrait sink so her face stays longer.'],
      ['Copy fade', 'Hero text fades out in place, no movement.', 'Fade the hero copy out earlier in the scroll.'],
      ['Ring rotation per step', 'The ring turns 45 degrees for each step, cards fly down past the camera.', 'Make each step rotate the ring less, and fly the cards down further.'],
      ['Cards fly down', 'Next glass card rises from below, previous exits at the top, edge on.', 'Increase the fly distance so cards travel further.'],
      ['Filter reflow', 'Grid rearranges instantly when a filter is clicked.', 'Keep filter reflow instant, no fade.'],
      ['Save toggle', 'Bookmark button fills when a creator is saved.', 'Make the save button bigger.'],
      ['Rate dot fill', 'Dots fill column by column as rate sliders move.', 'Slow the dot fill transition.'],
      ['Footer hover', 'Footer links brighten on hover.', 'Slow the footer link hover.'],
      ['Hero load-in', 'Headline rises and settles when the page opens, ring fades in after the portrait.', 'Replay the load-in, or stretch it to 3 seconds.'],
      ['Dropdown fade-rise', 'Menu panel fades in while rising 8px, chevron flips.', 'Slow the dropdown fade-rise.'],
      ['Fan hover lift', 'Fan portrait lifts and straightens, neighbours stay put.', 'Make the fan hover lift 28px.'],
      ['Button hover', 'Buttons lighten on hover, no magnetic pull, no shine.', 'Slow the button hover to 0.4 seconds.'],
      ['Marker glide', 'Chart ring marker glides between days instead of teleporting.', 'Slow the tooltip snap so the marker glides longer.'],
      ['Rail progress fill', 'Steps rail line fills 20 percent per step.', 'Keep the rail progress synced to the step.'],
      ['Chevron flip', 'Menu chevron rotates 180 degrees when open.', 'Match the chevron flip time to the dropdown.'],
      ['Avatar travel', 'Small avatars ride the dot morph on an arc.', 'Pause the morph to see avatars mid travel.'],
    ],
    controls: [
      action('replayLoadIn', 'Replay hero load-in', 'Hero motion'),
      range('loadIn', 'Load-in time', 0.4, 4, 0.1, 's', 'Hero motion'),
      range('crossfade', 'Step crossfade width', 4, 60, 1, '%', 'Scroll motion'),
      range('parallax', 'Parallax strength, pin and dolly', 40, 180, 5, '%', 'Scroll motion'),
      range('sinkAmt', 'Portrait sink amount', 0, 180, 5, '%', 'Scroll motion'),
      range('stepRotate', 'Ring rotation per step', 40, 140, 5, '%', 'Scroll motion'),
      range('flyDist', 'Cards fly down distance', 40, 160, 5, '%', 'Scroll motion'),
      range('revealDur', 'Reveal fade-rise time', 0, 2, 0.05, 's', 'Section motion'),
      range('revealDist', 'Reveal rise distance', 0, 90, 1, 'px', 'Section motion'),
      range('dropdownDur', 'Dropdown open time', 0, 0.8, 0.02, 's', 'Menu motion'),
      range('morphSpeed', 'Dot morph speed', 0, 300, 5, '%', 'Dashboard motion'),
      toggle('morphPaused', 'Pause dot morph', 'Dashboard motion'),
      toggle('tooltipOn', 'Chart tooltip on', 'Dashboard motion'),
      range('snapDur', 'Tooltip snap time', 0, 0.8, 0.02, 's', 'Dashboard motion'),
      range('faqDur', 'FAQ accordion time', 0, 1.2, 0.05, 's', 'FAQ motion'),
      range('tiltAmt', 'Card tilt amount', 0, 4, 0.1, 'deg', 'Hover motion'),
      range('fanLift', 'Fan card hover lift', 0, 48, 1, 'px', 'Hover motion'),
      range('hoverDur', 'Button hover time', 0, 0.8, 0.02, 's', 'Hover motion'),
    ] },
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
  .section{padding-top:${v.sectionPad}px!important}
  :root{--anim-loadin:${v.loadIn}s;--anim-reveal:${v.revealDur}s;--anim-reveal-dist:${v.revealDist}px;
    --anim-dropdown:${v.dropdownDur}s;--anim-faq:${v.faqDur}s;--anim-faq-face:${v.faqDur}s;
    --anim-tilt:${v.tiltAmt}deg;--anim-fan-lift:${v.fanLift}px;--anim-hover:${v.hoverDur}s;
    --anim-snap:${v.snapDur}s}
  ${v.tooltipOn ? '' : '.snap-tip,.morph-tip{display:none!important}'}
  .logo-8{font-size:${v.logoSize}px!important}
  .dropdown{border-radius:${v.dropdownRadius}px!important;background:${v.dropdownBg}!important}
  .filters{border-radius:${v.filterRadius}px!important}
  .filters button{border-radius:${v.filterRadius}px!important}
  .filters button.on{background:${v.filterActive}!important}
  .voice-card{border-radius:${v.cardRadius}px!important}
  .save{width:${v.saveSize}px!important;height:${v.saveSize}px!important}
  .kpis>div{background:${v.kpiBg}!important;border-radius:${v.kpiRadius}px!important}
  .tile,.bar-row{border-radius:${v.tileRadius}px!important}
  .camp-tile,.post-tile{border-radius:${v.campRadius}px!important}
  .run-card,.faq-card{border-radius:${v.runRadius}px!important}
  .side,.centre-post{border-radius:${v.sideRadius}px!important}
  .fan-card{width:${v.fanCardW}px!important}
  .rate-card input[type=range]{accent-color:${v.rateAccent}!important}
  .section-head .h2{font-size:${v.headSize}px!important}
  .final-h{font-size:${v.finalSize}px!important}
  .scene-rail ol{font-size:${v.railSize}px!important}`;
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
  const [scrubSection, setScrubSection] = useState('Hero');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [page, setPage] = useState(
    window.location.pathname.replace(/\/+$/, '') === '/creator' ? 'creator' : 'brands');
  const [frameSrc, setFrameSrc] = useState(
    (window.location.pathname.replace(/\/+$/, '') === '/creator' ? '/creator' : '/') + '?anatomy=frame');
  const [win, setWin] = useState({ w: window.innerWidth, h: window.innerHeight });
  const frameRef = useRef(null);
  const raf = useRef(0);
  const stateRef = useRef({});
  const measureRef = useRef(null);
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
    if (fw) {
      fw.__anatomyOrbit = { speed: v.orbitSpeed, paused: v.orbitPaused };
      fw.__anatomyGL = { ringRadius: v.ringRadius, cardScale: v.cardScale,
        glassOpacity: v.glassOpacity, glassTint: v.glassTint, tintStrength: v.tintStrength,
        refraction: v.refraction, depthBlur: v.depthBlur, rim: v.rimBright };
      fw.__anatomyAnim = { morphSpeed: v.morphSpeed, morphPaused: v.morphPaused,
        crossfade: v.crossfade, parallax: v.parallax, sinkAmt: v.sinkAmt,
        stepRotate: v.stepRotate, flyDist: v.flyDist };
    }
    if (!doc?.head) return;
    let tag = doc.getElementById('anatomy-overrides');
    if (JSON.stringify(v) === JSON.stringify(DEFAULTS)) { tag?.remove(); return; }
    if (!tag) { tag = doc.createElement('style'); tag.id = 'anatomy-overrides'; doc.head.appendChild(tag); }
    tag.textContent = cssFor(v);
  };

  useEffect(() => { if (open) applyValues(values); }, [values, open]);

  useEffect(() => {
    document.querySelector(`.anatomy-layer[data-layer="${selected}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [selected, open]);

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
    cursor.textContent = '.scene{cursor:pointer}.scene a,.scene button{cursor:pointer}' +
      '.header{transition:background .25s,backdrop-filter .25s}' +
      '.header.anatomy-scrolled{background:rgba(30,22,66,.78)!important;backdrop-filter:blur(16px);' +
      '-webkit-backdrop-filter:blur(16px);box-shadow:0 10px 34px rgba(20,10,60,.35)}';
    doc.head.appendChild(cursor);
    const onScroll = () => {
      doc.querySelector('.header')?.classList.toggle('anatomy-scrolled', fw.scrollY > 40);
      measureRef.current?.();
    };
    fw.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    doc.addEventListener('click', (e) => {
      const t = e.target;
      const a = t.closest?.('a[href]');
      if (a) {
        const href = a.getAttribute('href') || '';
        const path = href.split(/[?#]/)[0];
        if (path === '/' || path === '/creator') {
          e.preventDefault();
          setSelected(t.closest('.h-logo,.logo') ? 'logo' : 'toggle'); setCopied(false);
          goPage(path === '/creator' ? 'creator' : 'brands');
          return;
        }
        if (t.closest('.hero-ctas-wrap')) {
          e.preventDefault(); setSelected('cta'); setCopied(false); return;
        }
        if (t.closest('.dropdown')) { e.preventDefault(); setSelected('steps'); setCopied(false); return; }
        if (t.closest('.book,.centre-btn')) { e.preventDefault(); setSelected('creatorcard'); setCopied(false); return; }
        if (t.closest('.header')) { setSelected('nav'); setCopied(false); return; }
        if (t.closest('footer')) { e.preventDefault(); setSelected('footer'); setCopied(false); return; }
        return; /* other anchor jumps inside the frame keep working */
      }
      const pickId = (id) => { setSelected(id); setCopied(false); };
      const MAP = [
        ['.switch', 'toggle'], ['.dropdown', 'dropdown'], ['.main-nav', 'dropdown'],
        ['.h-logo,.logo', 'logo'], ['.h-right', 'login'], ['.header', 'nav'],
        ['.brands-bar', 'brands'], ['.scene-h1', 'type'], ['.scene .badge', 'eyebrow'],
        ['.scene-portrait', 'portrait'], ['.scene-rail', 'rail'],
        ['.step-card,.stat-card', 'stepcard'], ['.scene-copies', 'steps'],
        ['.hero-ctas-wrap', 'cta'], ['.scene', 'orbit'],
        ['.filters', 'filters'], ['.voice-card', 'creatorcard'], ['.voices', 'voices'],
        ['.kpis', 'kpi'], ['.chart-card', 'chart'], ['.clicks-card,.clicks-post', 'clicks'],
        ['.reached,.demo', 'dotwidgets'], ['.camps-card,.latest-card', 'campaigns'],
        ['.dash', 'dash'], ['.run-card', 'runcards'], ['.faq-card', 'faqvisual'],
        ['.acc,.accordion', 'faq'], ['.faq', 'faq'], ['.sides-grid,.side,.centre-post', 'sides'],
        ['.fan', 'fan'], ['.rate-card,.rate', 'rate'], ['.final', 'final'],
        ['.section-head', 'sectionhead'], ['footer', 'footer'], ['.section', 'sectionhead'],
      ];
      for (const [sel, id] of MAP) if (t.closest(sel)) return pickId(id);
      return pickId('gradient');
    }, true);
  };

  /* Track element positions inside the frame for labels and highlight,
     converted into editor window coordinates. */
  useEffect(() => {
    if (!open) return undefined;
    const elCache = new Map();
    const measure = () => {
      const doc = frameDoc(), fw = frameWin();
      const g = frameGeometry(window.innerWidth, window.innerHeight);
      if (!doc || !fw) return;
      const next = {};
      for (const l of LAYERS) {
        let el = elCache.get(l.id);
        if (!el || !el.isConnected) { el = doc.querySelector(l.sel); elCache.set(l.id, el); }
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.bottom > -200 && r.top < fw.innerHeight + 200) {
          next[l.id] = { x: g.x + r.x * g.scale, y: g.y + r.y * g.scale,
            w: r.width * g.scale, h: r.height * g.scale };
        }
      }
      setRects(prev => {
        const keys = Object.keys(next);
        if (keys.length === Object.keys(prev).length && keys.every(k => {
          const a = prev[k], b = next[k];
          return a && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1
            && Math.abs(a.w - b.w) < 1 && Math.abs(a.h - b.h) < 1;
        })) return prev;
        return next;
      });
      setDropdownOpen(!!doc.querySelector('.dropdown'));
      const max = Math.max(1, (doc.documentElement?.scrollHeight || fw.innerHeight) - fw.innerHeight);
      const pct = Math.min(100, Math.max(0, (fw.scrollY / max) * 100));
      setScrub(prev => (Math.abs(prev - pct) < 0.4 ? prev : pct));
      const marks = [['Hero', '.scene'], ['Steps', '#steps'], ['Creators', '#voices'],
        ['Dashboard', '#counted'], ['FAQ', '#faq'], ['Final', '.final'], ['Footer', 'footer']];
      let name = 'Hero';
      for (const [n, sel] of marks) {
        const el = doc.querySelector(sel);
        if (el && el.getBoundingClientRect().top < fw.innerHeight * 0.55
          && !(n === 'Steps' && fw.scrollY < fw.innerHeight * 0.5)) name = n;
      }
      setScrubSection(prev => (prev === name ? prev : name));
    };
    measureRef.current = measure;
    measure();
    const timer = setInterval(measure, 700);
    return () => { clearInterval(timer); measureRef.current = null; };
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
    const heroIds = ['nav', 'toggle', 'logo', 'dropdown', 'login', 'eyebrow', 'type',
      'portrait', 'orbit', 'gradient', 'cta', 'brands', 'animations'];
    if (heroIds.includes(l.id)) {
      if (fw.scrollY > 10) fw.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const r = el.getBoundingClientRect();
    const target = fw.scrollY + r.top - 116; /* clear the fixed header */
    if (Math.abs(target - fw.scrollY) > 40) {
      fw.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
    }
  };

  const set = (key, val) => setValues(v => key === 'glassTint' && v.tintStrength === 0
    ? { ...v, [key]: val, tintStrength: 60 } : { ...v, [key]: val });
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
    if (!doc || !fw) return;
    const max = doc.documentElement.scrollHeight - fw.innerHeight;
    fw.scrollTo({ top: (val / 100) * max, behavior: 'instant' });
  };

  const replayLoadIn = () => {
    const doc = frameDoc(), fw = frameWin();
    if (!doc || !fw) return;
    fw.scrollTo({ top: 0, behavior: 'instant' });
    const els = doc.querySelectorAll('.scene-h1, .scene .badge, .hero-ctas-wrap .ctas');
    els.forEach(el => { el.style.animation = 'none'; });
    void doc.body.offsetWidth;
    els.forEach(el => { el.style.animation = ''; });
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
  const frameScroll = frameWin()?.scrollY ?? 0;
  const heroLabelIds = ['nav', 'toggle', 'logo', 'dropdown', 'login', 'eyebrow', 'type',
    'portrait', 'orbit', 'cta', 'brands'];
  const visible = LAYERS.filter(l => {
    if (mobile && l.id !== selected) return false;
    const r = rects[l.id];
    if (!r || l.noLabel || !inFrameRect(r)) return false;
    if (heroLabelIds.includes(l.id) && frameScroll > geo.innerH * 0.6) return false;
    if (r.h > geo.h * 0.92 && l.id !== selected) return false;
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
    y = Math.min(Math.max(y, geo.y + 66), geo.canvas.bottom - 48);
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
          <button key={l.id} type="button" data-layer={l.id}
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
        {[...new Set(layer.controls.map(c => c.group || ''))].map(group => (
          <div key={group || 'main'}>
            {group && <p className="anatomy-group">{group}</p>}
            {layer.controls.filter(c => (c.group || '') === group).map(c => (
              c.type === 'range' ? (
                <label key={c.key + c.label} className="anatomy-control">
                  <span>{c.label}<b>{values[c.key]}{c.unit}</b></span>
                  <input type="range" min={c.min} max={c.max} step={c.step}
                    value={values[c.key]} onChange={e => set(c.key, Number(e.target.value))}
                    aria-label={c.label} />
                </label>
              ) : c.type === 'colour' ? (
                <label key={c.key + c.label} className="anatomy-control colour">
                  <span>{c.label}<b>{values[c.key]}</b></span>
                  <input type="color" value={values[c.key]}
                    onChange={e => set(c.key, e.target.value)} aria-label={c.label} />
                </label>
              ) : c.type === 'toggle' ? (
                <button key={c.key + c.label} type="button"
                  className={values[c.key] ? 'anatomy-wide on' : 'anatomy-wide ghost'}
                  aria-pressed={!!values[c.key]}
                  onClick={() => set(c.key, !values[c.key])}>
                  {c.label}: {values[c.key] ? 'on' : 'off'}
                </button>
              ) : (
                <button key={c.key + c.label} type="button" className="anatomy-wide"
                  onClick={() => { if (c.key === 'replayLoadIn') replayLoadIn(); }}>
                  {c.label}
                </button>
              )
            ))}
          </div>
        ))}
        {layer.keywords && (
          <>
            <p className="anatomy-section">Every animation, named</p>
            {layer.keywords.map(([name, simple, say]) => (
              <div key={name} className="anatomy-keyword">
                <strong>{name}</strong>
                <p>{simple}</p>
                <small>Say: {say}</small>
              </div>
            ))}
          </>
        )}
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
          aria-label="Scroll through the full page" />
        <small>Full page: {scrubSection}</small>
      </div>
    </div>
  );
}
