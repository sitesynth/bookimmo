// The client's taste graph, in the spirit of Membria: every node is an assumption about
// the client (likes a balcony, wants Charlottenburg), with a weight and the evidence behind it.
// Outcomes (said, saved, opened, skipped) move the weight. Everything stays in the browser.

export const FEATURES = [
  ['balcony', /balcon|balkon/i, 'Balcony', 'Balkon'],
  ['furnished', /furnished|möbliert/i, 'Furnished', 'Möbliert'],
  ['kitchen', /fitted kitchen|einbauküche/i, 'Fitted kitchen', 'Einbauküche'],
  ['lift', /\blift\b|elevator|aufzug/i, 'Lift', 'Aufzug'],
  ['washer', /washing machine|waschmaschine/i, 'Washing machine', 'Waschmaschine'],
  ['new', /first occupancy|erstbezug|built in 20/i, 'New or first occupancy', 'Neu oder Erstbezug'],
  ['commercial', /commercial|gewerbe|office|büro|restaurant/i, 'Commercial space', 'Gewerbefläche'],
]

const DISTRICT_TEXT = {
  Charlottenburg: ['Charlottenburg is the classic west: old buildings, the Kurfürstendamm, the palace park and fast trains from Zoo station.', 'Charlottenburg ist der klassische Westen: Altbau, Kurfürstendamm, Schlosspark und schnelle Züge ab Zoo.'],
  Wilmersdorf: ['Wilmersdorf is calm and green, with tree-lined streets, the Volkspark and quick links to the western centre.', 'Wilmersdorf ist ruhig und grün, mit Alleen, dem Volkspark und kurzen Wegen in die City West.'],
  Reinickendorf: ['Reinickendorf is the green north near Lake Tegel and the forest, quieter and cheaper than the centre.', 'Reinickendorf ist der grüne Norden am Tegeler See und Wald, ruhiger und günstiger als die Mitte.'],
  'Prenzlauer Berg': ['Prenzlauer Berg has restored old buildings, cafés, the Mauerpark and many young families.', 'Prenzlauer Berg hat sanierten Altbau, Cafés, den Mauerpark und viele junge Familien.'],
  Schöneberg: ['Schöneberg is central and lively, with the Winterfeldtplatz market and good U-Bahn links.', 'Schöneberg ist zentral und lebendig, mit dem Markt am Winterfeldtplatz und guten U-Bahn-Verbindungen.'],
  Mitte: ['Mitte is the centre: museums, Alexanderplatz and more transport lines than anywhere else in the city.', 'Mitte ist das Zentrum: Museen, Alexanderplatz und mehr Linien als sonst irgendwo in der Stadt.'],
  Kreuzberg: ['Kreuzberg is the canal, the Bergmannkiez and the nightlife: busy and international.', 'Kreuzberg ist der Kanal, der Bergmannkiez und das Nachtleben: voll und international.'],
}

const text = (item) => [item.title, item.fields?.titleEn, item.fields?.descriptionEn, item.fields?.descriptionDe].join(' ')
export const featuresOf = (item) => FEATURES.filter(([, test]) => test.test(text(item))).map(([key]) => key)
const sqm = (item) => item.areaSqm || Number(String(item.areaLabel || '').replace(/[^\d,]/g, '').replace(',', '.')) || 0
const perSqm = (item) => (item.price && sqm(item) ? item.price / sqm(item) : 0)
const median = (list) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0 }

export const emptyGraph = () => ({ nodes: {}, budget: 0 })

export function nodeLabel(id, lang) {
  const [kind, value] = id.split(':')
  if (kind === 'feature') { const f = FEATURES.find(([key]) => key === value); return f ? f[lang === 'de' ? 3 : 2] : value }
  if (kind === 'rooms') return lang === 'de' ? `${value} Zimmer` : `${value} rooms`
  return value
}

// one outcome → weights move; every node keeps its evidence
export function learn(graph, event, item, extra = {}) {
  const g = { nodes: { ...graph.nodes }, budget: graph.budget }
  const at = Date.now()
  const bump = (id, delta) => {
    const node = g.nodes[id] || { weight: 0, evidence: [] }
    g.nodes[id] = { weight: Math.max(-1, Math.min(1, node.weight + delta)), evidence: [...node.evidence, { event, at, slug: item?.slug }].slice(-12) }
  }
  if (event === 'said') {
    if (extra.rooms) bump(`rooms:${extra.rooms}`, 0.6)
    if (extra.price) g.budget = extra.price
    ;(extra.districts || []).forEach((name) => bump(`district:${name}`, 0.6))
    FEATURES.forEach(([key, test]) => { if (test.test(extra.text || '')) bump(`feature:${key}`, 0.6) })
    return g
  }
  if (!item) return g
  const step = { saved: 0.35, opened: 0.12, applied: 0.6, unsaved: -0.3, skipped: -0.08 }[event] || 0
  if (item.district) bump(`district:${item.district}`, step)
  if (item.rooms && event !== 'skipped') bump(`rooms:${Math.min(Number(item.rooms), 3)}`, step * 0.8)
  featuresOf(item).forEach((key) => bump(`feature:${key}`, step * 0.6))
  return g
}

export const confidence = (node) => 1 - Math.exp(-node.evidence.length / 3)

export function score(item, graph) {
  const feats = featuresOf(item)
  let total = 0
  Object.entries(graph.nodes).forEach(([id, node]) => {
    const [kind, value] = id.split(':')
    const hit = (kind === 'district' && item.district === value) || (kind === 'rooms' && Math.min(Number(item.rooms), 3) === Number(value)) || (kind === 'feature' && feats.includes(value))
    if (hit) total += node.weight * confidence(node)
  })
  if (graph.budget && item.price) total += item.price <= graph.budget ? 0.4 : -0.8
  return total
}

export const rank = (items, graph) => [...items].sort((a, b) => score(b, graph) - score(a, graph))

// what the assistant says over a silent tour: numbers from our base, fit to the client, the district
export function pitch(item, all, graph, lang) {
  const de = lang === 'de'
  const out = []
  const ppm = perSqm(item)
  const money = (value) => `${Math.round(value).toLocaleString('de-DE')} €`
  if (ppm) {
    out.push(de ? `${money(item.price)} für ${sqm(item).toLocaleString('de-DE')} m², also ${ppm.toFixed(1).replace('.', ',')} € pro Quadratmeter.` : `${money(item.price)} for ${sqm(item).toLocaleString('en')} m², that is ${ppm.toFixed(1)} € per square metre.`)
    const near = all.filter((other) => other.slug !== item.slug && other.district === item.district && perSqm(other) && !featuresOf(other).includes('commercial')).map(perSqm)
    const pool = near.length ? near : all.filter((other) => other.slug !== item.slug && perSqm(other) && !featuresOf(other).includes('commercial')).map(perSqm)
    const mid = median(pool)
    if (mid) {
      const diff = Math.round(((ppm - mid) / mid) * 100)
      const where = near.length ? (de ? `als die anderen Objekte in ${item.district} bei uns` : `than the other homes in ${item.district} on look.immo`) : (de ? 'als der Durchschnitt bei uns' : 'than the middle of all homes on look.immo')
      out.push(Math.abs(diff) < 4 ? (de ? `Das ist etwa so viel ${where.replace('als ', 'wie ')}.` : `That is about the same ${where.replace('than ', 'as ')}.`) : (de ? `Das sind ${Math.abs(diff)} % ${diff < 0 ? 'weniger' : 'mehr'} pro m² ${where}.` : `That is ${Math.abs(diff)}% ${diff < 0 ? 'less' : 'more'} per square metre ${where}.`))
    }
  }
  const liked = featuresOf(item).filter((key) => (graph.nodes[`feature:${key}`]?.weight || 0) > 0.2).map((key) => nodeLabel(`feature:${key}`, lang).toLowerCase())
  if ((graph.nodes[`district:${item.district}`]?.weight || 0) > 0.2) liked.unshift(item.district)
  if (liked.length) out.push(de ? `Es hat, was du immer wieder wählst: ${liked.join(', ')}.` : `It has what you keep choosing: ${liked.join(', ')}.`)
  if (graph.budget && item.price) out.push(item.price <= graph.budget ? (de ? `Es liegt in deinem Budget bis ${money(graph.budget)}.` : `It fits your budget of up to ${money(graph.budget)}.`) : (de ? `Es liegt ${money(item.price - graph.budget)} über deinem Budget.` : `It is ${money(item.price - graph.budget)} over your budget.`))
  if (item.exclusive) out.push(de ? 'Die Agentur zeigt es nur hier.' : 'The agency shows it only here.')
  if (item.fields?.availableFrom) out.push(de ? `Frei ab ${item.fields.availableFrom}.` : `Available from ${item.fields.availableFrom}.`)
  const area = DISTRICT_TEXT[item.district]
  if (area) out.push(area[de ? 1 : 0])
  return out
}
