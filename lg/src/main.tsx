// Дизайн «Liquid Glass» для сайту класу.
//
// Сайт написаний без React: сторінки малюються через innerHTML. Тут — тонкий адаптер, який
// бере справжній шар скла з Liquid Glass UI (src/kit — файли кіта без змін, MIT,
// https://github.com/bilalgursen/liquid-glass) і вішає його на звичайні DOM-елементи сайту
// за CSS-селекторами. Сам рушій (WebGL2, заломлення, пружини) — кітовий, тут лише «куди» і «яке».
//
// GlassLayer вимагає бути першою дитиною хоста (data-glass-host) і знаходить хост через
// canvas.parentElement у своєму useEffect. Тому React малює шар в окремий контейнер, а
// useLayoutEffect обгортки (він виконується до будь-якого useEffect) переносить <canvas> у хост.
//
// Навігація, крім скла панелі, несе GlassLens кіта — лінзу, що їздить між вкладками. Її canvas
// має бути вже не першою дитиною (там canvas панелі), тому його додаємо в кінець nav (append).
//
// API: window.LG.on() / LG.off() / LG.refresh().

import { useLayoutEffect, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'

import { GLASS_CSS, GlassLayer, type GlassLayerProps, type GlassOptics } from './kit/glass-layer'
import { GlassLens } from './kit/glass-lens'

type Preset = (host: HTMLElement) => GlassLayerProps | null

// Оптика картки — та сама, що в GlassCard кіта (CARD_OPTICS): рамка тягне фон до центру,
// поверх — легкий мороз. Колір тонування береться з теми через --glass-tint (див. CSS сайту).
const CARD: GlassOptics = {
  bendMode: 'radial',
  borderColor: '#000000',
  borderAlpha: 0,
  borderWidth: 0.95,
  outlineColor: '#000000',
  outlineAlpha: 0,
  outlineWidth: 0.1,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.5,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
  dark: { borderColor: '#ffffff', borderAlpha: 0.32, outlineColor: '#000000', outlineAlpha: 0.17 },
}

const rm = () => document.documentElement.hasAttribute('data-rm')
const isOn = (h: HTMLElement) => h.classList.contains('on') || h.getAttribute('aria-pressed') === 'true'

/** Прозора скляна кнопка; обрана («on») — тонована власним фоном кнопки з CSS. */
const button: Preset = (h) => (isOn(h) ? { material: 'tinted', swell: !rm(), pull: false } : { material: 'clear', tint: 0.35, swell: !rm(), pull: !rm() })
/** Панель, що лежить над сторінкою (шапка, нижня навігація): прозоре скло, не реагує на дотик. */
const bar: Preset = () => ({ material: 'clear', tint: 0.5, blur: 2, swell: false, pull: false })
/** Невелика картка з вмістом: матове скло, як GlassCard. */
const card: Preset = () => ({ material: 'clear', tint: 0.62, blur: 4, swell: false, pull: false, optics: CARD })
/** Кольорова картка (віджет «Зараз», оголошення, тривога): тоноване скло власного кольору. */
const tinted: Preset = () => ({ material: 'tinted', swell: false, pull: false })

// Порядок має значення: перше правило, що підійшло, перемагає.
const RULES: [string, Preset][] = [
  ['header', bar],
  ['nav', bar],
  ['.wd', tinted],
  ['.an', tinted],
  ['.alr.r,.alr.y', tinted],
  ['.toast', tinted],
  // Поточний урок / дзвінок — тонована картка кольору маркера (фон .cur з CSS).
  ['.lst>.tt.cur', tinted],
  // Рядки списків і опції налаштувань — кожен окремою скляною карткою (панель .lst знята в CSS).
  ['.card,.exc,.opt,.mc,.ibm,.rc,.wgs,.lst>.tt,.hwi,.tt.lk,.so', card],
  [
    '.ibt,.pill,.seg button,.jn,.ib2,button.save,button.add,.mbtn,.mc button,.nud button,.mtl button,.pk,.chip,.sq',
    button,
  ],
]
const SELECTOR = RULES.map(([s]) => s).join(',')
/** Куди скло не ставимо: в адмінці й мініатюрах тем та віджета — там свої превʼю. */
const SKIP = '.sheet,.skp,.wgt,.wgp,[data-lg-off]'

function Mover({ host, container, children }: { host: HTMLElement; container: HTMLElement; children: ReactNode }) {
  useLayoutEffect(() => {
    const canvas = container.querySelector('canvas')
    if (canvas && canvas.parentElement !== host) host.insertBefore(canvas, host.firstChild)
  }, [host, container])
  return <>{children}</>
}

/** Як Mover, але canvas лінзи йде в кінець хоста: перша дитина nav — canvas скла панелі. */
function LensMover({ host, container, children }: { host: HTMLElement; container: HTMLElement; children: ReactNode }) {
  useLayoutEffect(() => {
    const canvas = container.querySelector('canvas')
    if (canvas && canvas.parentElement !== host) host.append(canvas)
  }, [host, container])
  return <>{children}</>
}

type Mount = { root: Root; container: HTMLElement; canvas: HTMLCanvasElement | null; key: string }
const mounts = new Map<HTMLElement, Mount>()
/** Лінзи навігацій: один корінь React на nav, при зміні вкладки перемальовується той самий корінь. */
type Lens = { root: Root; container: HTMLElement; canvas: HTMLCanvasElement | null; value: number; off: boolean }
const lenses = new Map<HTMLElement, Lens>()
const LENS_HOST = 'nav'
const tabsOf = (nav: HTMLElement) => [...nav.querySelectorAll<HTMLElement>('[role="tab"]')]
const lensValue = (nav: HTMLElement) => tabsOf(nav).findIndex((b) => b.classList.contains('on'))

let enabled = false
let observer: MutationObserver | null = null
let queued = false

/**
 * Скло всередині шару поверх сторінки (налаштування, нижній лист, модалка) заломлює лише цей
 * шар: інакше крізь напівпрозору панель у склі проступала б сторінка під нею.
 */
const LAYERS = ['.spn', '.insc', '.pkr', '.mc']

/**
 * Панелі, закріплені над сторінкою (шапка — sticky, нижня навігація — fixed). dom-snapshot малює
 * fixed/sticky поверх усього, тож без цього картка, що заїхала під панель, брала б у свій фон саму
 * панель (а панель — canvas цієї картки): скло малювало б скло по колу, і з кожним кадром у петлі
 * накопичувався темний тон панелі — картка під nav ставала чорною. До того ж закріплена панель
 * у кадрі змушує картку переснімати фон на кожному кадрі скролу (kit не вважає такий кадр «тим
 * самим»), і на телефоні все скло під панелями оновлювалося рідко. Панелі лежать ВИЩЕ за все
 * інше скло сторінки, тож у його фоні їх і не має бути; скло всередині панелі їх, звісно, бачить.
 */
const PINNED = 'header,nav'

function presetOf(el: HTMLElement): GlassLayerProps | null {
  for (const [sel, p] of RULES) {
    if (!el.matches(sel)) continue
    const props = p(el)
    if (!props || props.material === 'tinted') return props
    const layer = LAYERS.find((l) => el.parentElement?.closest(l))
    if (layer) return { ...props, backdrop: layer }
    return el.closest(PINNED) ? props : { ...props, except: PINNED }
  }
  return null
}

function mount(host: HTMLElement, props: GlassLayerProps) {
  const container = document.createElement('div')
  const root = createRoot(container)
  host.setAttribute('data-glass-host', '')
  flushSync(() =>
    root.render(
      <Mover host={host} container={container}>
        <GlassLayer {...props} />
      </Mover>,
    ),
  )
  const canvas = host.firstElementChild instanceof HTMLCanvasElement ? host.firstElementChild : null
  mounts.set(host, { root, container, canvas, key: JSON.stringify(props) })
}

function unmount(host: HTMLElement) {
  const m = mounts.get(host)
  if (!m) return
  mounts.delete(host)
  // Повертаємо canvas у контейнер React, інакше React не зможе його прибрати.
  if (m.canvas) m.container.append(m.canvas)
  m.root.unmount()
  host.removeAttribute('data-glass-host')
}

function renderLens(nav: HTMLElement, l: Lens) {
  flushSync(() =>
    l.root.render(
      <LensMover host={nav} container={l.container}>
        <GlassLens value={l.value} disabled={l.off} />
      </LensMover>,
    ),
  )
}

function mountLens(nav: HTMLElement) {
  const container = document.createElement('div')
  const l: Lens = { root: createRoot(container), container, canvas: null, value: lensValue(nav), off: rm() }
  renderLens(nav, l)
  const last = nav.lastElementChild
  l.canvas = last instanceof HTMLCanvasElement ? last : null
  lenses.set(nav, l)
}

function unmountLens(nav: HTMLElement) {
  const l = lenses.get(nav)
  if (!l) return
  lenses.delete(nav)
  if (l.canvas) l.container.append(l.canvas)
  l.root.unmount()
}

/** Лінза на кожній видимій навігації з вкладками; змінилась вкладка — той самий корінь з новим value. */
function scanLenses() {
  for (const [nav, l] of lenses) {
    if (!nav.isConnected || nav.closest(SKIP) || l.canvas?.parentElement !== nav) unmountLens(nav)
  }
  for (const nav of document.querySelectorAll<HTMLElement>(LENS_HOST)) {
    if (nav.closest(SKIP) || !nav.getClientRects().length || !tabsOf(nav).length) continue
    const l = lenses.get(nav)
    if (!l) {
      mountLens(nav)
      continue
    }
    const value = lensValue(nav)
    if (value !== l.value) {
      l.value = value
      renderLens(nav, l)
    }
  }
}

function scan() {
  queued = false
  if (!enabled) return
  scanLenses()
  // Прибрати скло з хостів, що зникли зі сторінки, втратили свій canvas (innerHTML переписали)
  // або змінили стан (кнопка стала «on»).
  for (const [host, m] of mounts) {
    if (!host.isConnected || m.canvas?.parentElement !== host) {
      unmount(host)
      continue
    }
    const props = host.matches(SELECTOR) && !host.closest(SKIP) ? presetOf(host) : null
    if (!props || JSON.stringify(props) !== m.key) unmount(host)
  }
  for (const el of document.querySelectorAll<HTMLElement>(SELECTOR)) {
    if (mounts.has(el) || el.closest(SKIP) || !el.getClientRects().length) continue
    const props = presetOf(el)
    if (props) mount(el, props)
  }
}

function schedule() {
  if (queued) return
  queued = true
  queueMicrotask(scan)
}

/** CSS кіта. <GlassStyles /> сам його не вставить: корені React тут не в документі. */
function styles() {
  if (document.getElementById('liquid-glass-css')) return
  const st = document.createElement('style')
  st.id = 'liquid-glass-css'
  st.textContent = GLASS_CSS
  document.head.append(st)
}

function on() {
  if (enabled) return
  enabled = true
  styles()
  observer = new MutationObserver((list) => {
    // Свої ж вставки canvas і атрибути скла не рахуються.
    for (const r of list) {
      if (r.type === 'attributes') {
        if (r.attributeName === 'class' || r.attributeName === 'aria-pressed') return schedule()
        continue
      }
      // Свої canvas і чистий текст (годинник, статус, відлік — tick() щосекунди) скла не змінюють:
      // нових хостів не додають і старих не прибирають, тож повний scan() на них не потрібен.
      const idle = [...r.addedNodes, ...r.removedNodes].every((n) => n instanceof HTMLCanvasElement || n.nodeType === Node.TEXT_NODE)
      if (!idle) return schedule()
    }
  })
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-pressed'] })
  scan()
}

function off() {
  enabled = false
  observer?.disconnect()
  observer = null
  for (const host of [...mounts.keys()]) unmount(host)
  for (const nav of [...lenses.keys()]) unmountLens(nav)
}

/** Тема (скін, маркер, анімації) змінилась — перечитати кольори й налаштування скла. */
function refresh() {
  if (!enabled) return
  for (const host of [...mounts.keys()]) unmount(host)
  for (const nav of [...lenses.keys()]) unmountLens(nav)
  scan()
}

declare global {
  interface Window {
    LG?: { on: () => void; off: () => void; refresh: () => void }
  }
}
window.LG = { on, off, refresh }
if (document.documentElement.dataset.ui === 'glass') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', on, { once: true })
  else on()
}
