// Deterministic, offline-friendly avatar & banner generators built from SVG data URIs.

const palettes: [string, string][] = [
  ['#1d9bf0', '#7856ff'],
  ['#ff7a00', '#f91880'],
  ['#00ba7c', '#1d9bf0'],
  ['#f91880', '#7856ff'],
  ['#ffd400', '#ff7a00'],
  ['#00ba7c', '#ffd400'],
  ['#7856ff', '#1d9bf0'],
  ['#f4212e', '#ff7a00'],
  ['#536471', '#0f1419'],
  ['#1d9bf0', '#00ba7c'],
]

function hash(str: string): number {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h << 5) - h + str.charCodeAt(i) | 0
  return Math.abs(h)
}

export function makeAvatar(seed: string, name: string): string {
  const n = hash(seed)
  const [a, b] = palettes[n % palettes.length]
  const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  const angle = n % 360
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs><linearGradient id="g" gradientTransform="rotate(${angle} 0.5 0.5)">
      <stop offset="0%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/>
    </linearGradient></defs>
    <rect width="160" height="160" fill="url(#g)"/>
    <circle cx="${25 + n % 40}" cy="${20 + n % 30}" r="${30 + n % 25}" fill="#fff" opacity="0.12"/>
    <circle cx="${110 - n % 30}" cy="${130 - n % 25}" r="${40 + n % 20}" fill="#000" opacity="0.08"/>
    <text x="80" y="80" dy="0.35em" text-anchor="middle" font-family="-apple-system,Segoe UI,Roboto,sans-serif" font-size="62" font-weight="700" fill="#fff" opacity="0.95">${initials}</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function makeBanner(seed: string): string {
  const n = hash(seed)
  const [a, b] = palettes[(n + 3) % palettes.length]
  const angle = n % 180
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="300" viewBox="0 0 800 300">
    <defs><linearGradient id="g" gradientTransform="rotate(${angle} 0.5 0.5)">
      <stop offset="0%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/>
    </linearGradient></defs>
    <rect width="800" height="300" fill="url(#g)"/>
    <circle cx="640" cy="60" r="180" fill="#fff" opacity="0.08"/>
    <circle cx="120" cy="260" r="140" fill="#000" opacity="0.07"/>
    <path d="M0 220 Q200 140 400 220 T800 200 V300 H0Z" fill="#fff" opacity="0.06"/>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function makeImage(seed: string, label = ''): string {
  const n = hash(seed)
  const [a, b] = palettes[n % palettes.length]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <defs><linearGradient id="g" x2="1" y2="1">
      <stop offset="0%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/>
    </linearGradient></defs>
    <rect width="600" height="400" fill="url(#g)"/>
    <circle cx="${80 + n % 200}" cy="${80 + n % 120}" r="120" fill="#fff" opacity="0.10"/>
    <circle cx="${400 + n % 150}" cy="${280 - n % 100}" r="160" fill="#000" opacity="0.08"/>
    <text x="300" y="210" dy="0.35em" text-anchor="middle" font-family="-apple-system,Segoe UI,Roboto,sans-serif" font-size="34" font-weight="700" fill="#fff" opacity="0.92">${label}</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}
