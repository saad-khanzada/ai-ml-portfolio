// Browsers soften small text when they shrink a picture that is only a little
// larger than its place on the page. On ordinary screens (most Windows laptops)
// the best result comes from a picture 1.5 to 1.9 times as wide as its place.
// High-density screens (phones, Retina) already ask for twice the pixels or more.
const LOW_DENSITY = '(max-resolution: 1.9dppx)'
const FACTOR = 1.6

/** Splits on the commas between entries, not on those inside brackets. */
function splitEntries(sizes: string): string[] {
  const entries: string[] = []
  let depth = 0
  let current = ''
  for (const char of sizes) {
    if (char === '(') depth++
    if (char === ')') depth--
    if (char === ',' && depth === 0) {
      entries.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  return [...entries, current.trim()].filter(Boolean)
}

/** Adds larger choices for ordinary screens in front of a normal `sizes` value. */
export function sharpSizes(sizes: string): string {
  const entries = splitEntries(sizes)
  const larger = entries.map((entry) => {
    // An entry is "(condition) length" or only "length"; calc() is a length.
    const match = entry.match(/^(\([^()]*\))\s+(.+)$/)
    const condition = match ? ' and ' + match[1] : ''
    const length = match ? match[2] : entry
    return `${LOW_DENSITY}${condition} calc(${FACTOR} * (${length}))`
  })
  return [...larger, ...entries].join(', ')
}
