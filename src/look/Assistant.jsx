import { useEffect, useMemo, useRef, useState } from 'react'
import { Tour, Icon, HEART, CLOSE, SPARK, ORANGE, INK, CREAM, FONT, understand, matches } from './LookApp.jsx'
import { learn, rank, pitch, featuresOf, nodeLabel, confidence } from './assistant.js'

const MIC = 'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4'
const SOUND = 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11'
const MUTE = 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5'
const OPEN = 'M14 5h5v5M19 5l-8 8M18 14v5H5V6h5'

const Recognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
const voice = typeof window !== 'undefined' ? window.speechSynthesis : null

const SAY = {
  en: {
    brand: 'assistant', forYou: 'Picked for you', listening: 'Listening…', type: 'Say or type what you need',
    nothing: 'I have nothing like that yet. Try fewer wishes.', why: 'Why I think so', noMic: 'Voice input is not available in this browser. Type instead.',
  },
  de: {
    brand: 'Assistent', forYou: 'Für dich ausgewählt', listening: 'Ich höre zu…', type: 'Sag oder tippe, was du suchst',
    nothing: 'So etwas habe ich noch nicht. Versuch es mit weniger Wünschen.', why: 'Warum ich das denke', noMic: 'Spracheingabe gibt es in diesem Browser nicht. Bitte tippen.',
  },
}

function speak(lines, lang, onLine, onDone) {
  if (!voice) return
  voice.cancel()
  const tag = lang === 'de' ? 'de' : 'en'
  const pick = voice.getVoices().find((one) => one.lang.toLowerCase().startsWith(tag))
  lines.forEach((line, i) => {
    const utterance = new SpeechSynthesisUtterance(line)
    utterance.lang = tag === 'de' ? 'de-DE' : 'en-GB'
    if (pick) utterance.voice = pick
    utterance.rate = 1.03
    utterance.onstart = () => onLine(i)
    if (i === lines.length - 1) utterance.onend = onDone
    voice.speak(utterance)
  })
}

// the assistant's own vertical: silent homes, one after another, explained out loud
export default function Assistant({ items, graph, setGraph, lang, t, saved, onSave, onOpen, onClose }) {
  const say = SAY[lang]
  const [question, setQuestion] = useState('')
  const [asked, setAsked] = useState('')
  const [listening, setListening] = useState(false)
  const [sound, setSound] = useState(true)
  const [active, setActive] = useState(0)
  const [line, setLine] = useState(-1)
  const [hint, setHint] = useState('')
  const feed = useRef(null)
  const since = useRef(Date.now())
  const graphAtAsk = useRef(graph)

  const districts = useMemo(() => [...new Set(items.map((item) => item.district).filter(Boolean))], [items])
  const [parsed, setParsed] = useState(null)
  // ranked once per question, so the order does not jump while the client watches
  const picks = useMemo(() => {
    const homes = items.filter((item) => !featuresOf(item).includes('commercial') || (graphAtAsk.current.nodes['feature:commercial']?.weight || 0) > 0)
    const pool = parsed ? homes.filter((item) => matches(item, parsed) && (!parsed.districts.length || parsed.districts.includes(item.district))) : homes
    return rank(pool, graphAtAsk.current)
  }, [items, parsed])
  const item = picks[active]
  const lines = useMemo(() => (item ? pitch(item, items, graph, lang) : []), [item, items, graph, lang])

  useEffect(() => () => voice?.cancel(), [])
  useEffect(() => { feed.current?.scrollTo(0, 0); setActive(0) }, [picks])
  useEffect(() => {
    setLine(-1)
    if (!sound) { voice?.cancel(); return }
    if (!picks.length && asked) { speak([say.nothing], lang, () => {}, () => {}); return }
    if (lines.length) speak(lines, lang, setLine, () => setLine(lines.length - 1))
  }, [item?.slug, sound, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!feed.current) return undefined
    const watcher = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      const next = Number(entry.target.dataset.index)
      setActive((previous) => {
        if (previous !== next && Date.now() - since.current < 2500 && picks[previous]) setGraph((g) => learn(g, 'skipped', picks[previous]))
        since.current = Date.now()
        return next
      })
    }), { root: feed.current, threshold: 0.6 })
    feed.current.querySelectorAll('[data-index]').forEach((node) => watcher.observe(node))
    return () => watcher.disconnect()
  }, [picks, setGraph])

  const ask = (text) => {
    const clean = text.trim()
    if (!clean) return
    const p = understand(clean)
    const named = districts.filter((name) => clean.toLowerCase().includes(name.toLowerCase()))
    p.words = p.words.filter((word) => !named.some((name) => name.toLowerCase().includes(word)))
    setGraph((g) => { const next = learn(g, 'said', null, { rooms: p.rooms, price: p.price, districts: named, text: clean }); graphAtAsk.current = next; return next })
    setParsed({ ...p, districts: named })
    setAsked(clean)
  }

  const listen = () => {
    if (!Recognition) { setHint(say.noMic); return }
    voice?.cancel()
    const recognition = new Recognition()
    recognition.lang = lang === 'de' ? 'de-DE' : 'en-US'
    recognition.interimResults = true
    let heard = ''
    recognition.onresult = (event) => { heard = [...event.results].map((result) => result[0].transcript).join(' '); setQuestion(heard) }
    recognition.onend = () => { setListening(false); if (heard) ask(heard) }
    recognition.onerror = () => setListening(false)
    setListening(true)
    recognition.start()
  }

  const why = item ? Object.entries(graph.nodes).filter(([id, node]) => {
    const [kind, value] = id.split(':')
    return node.weight > 0.2 && ((kind === 'district' && item.district === value) || (kind === 'rooms' && Math.min(Number(item.rooms), 3) === Number(value)) || (kind === 'feature' && featuresOf(item).includes(value)))
  }) : []
  const round = { width: 44, height: 44, borderRadius: 22, border: 'none', background: 'rgba(25,26,32,0.45)', backdropFilter: 'blur(10px)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 7, background: INK, color: '#fff', fontFamily: FONT }}>
      <div ref={feed} className="look-feed" style={{ position: 'absolute', inset: 0 }}>
        {picks.map((one, i) => (
          <section key={one.slug} data-index={i} className="look-reel">
            <Tour item={one} t={t} active={i === active} barTop={104} fun />
          </section>
        ))}
        {!picks.length ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32, textAlign: 'center', fontSize: 18, lineHeight: 1.5 }}>{say.nothing}</div>
        ) : null}
      </div>

      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '16px 14px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 2 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 600, textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
          <span style={{ color: ORANGE, display: 'flex' }}><Icon d={SPARK} size={20} /></span><span>look<span style={{ color: ORANGE }}>.</span>immo</span>
          <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.85 }}>{say.brand} · membria</span>
        </span>
        <button type="button" aria-label="close" onClick={() => { voice?.cancel(); onClose() }} style={round}><Icon d={CLOSE} size={20} /></button>
      </div>
      <div style={{ position: 'absolute', top: 66, left: 14, right: 14, zIndex: 2, display: 'flex' }}>
        <span style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12, fontWeight: 500, padding: '6px 12px', borderRadius: 20, background: 'rgba(25,26,32,0.5)', backdropFilter: 'blur(10px)' }}>
          {asked ? `“${asked}” · ${t.found(picks.length)}` : say.forYou}
        </span>
      </div>

      {item ? (
        <>
          <div style={{ position: 'absolute', right: 12, bottom: 300, zIndex: 2, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button type="button" aria-label="save" onClick={() => { setGraph((g) => learn(g, saved.includes(item.slug) ? 'unsaved' : 'saved', item)); onSave(item.slug) }} style={{ ...round, color: saved.includes(item.slug) ? ORANGE : '#fff' }}><Icon d={HEART} fill={saved.includes(item.slug) ? ORANGE : 'none'} size={22} /></button>
            <button type="button" aria-label="sound" onClick={() => setSound(!sound)} style={round}><Icon d={sound ? SOUND : MUTE} size={22} /></button>
            <button type="button" aria-label="open" onClick={() => { voice?.cancel(); setGraph((g) => learn(g, 'opened', item)); onOpen(item) }} style={round}><Icon d={OPEN} size={20} /></button>
          </div>
          <div style={{ position: 'absolute', left: 12, right: 68, bottom: 104, zIndex: 2, pointerEvents: 'none' }}>
            {why.length ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {why.map(([id, node]) => <span key={id} style={{ fontSize: 11, fontWeight: 600, padding: '4px 9px', borderRadius: 12, background: ORANGE }}>{nodeLabel(id, lang)} · {node.evidence.length}×</span>)}
              </div>
            ) : null}
            <div style={{ background: 'rgba(25,26,32,0.62)', backdropFilter: 'blur(12px)', borderRadius: 16, padding: '12px 14px', minHeight: 64 }}>
              <p style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 600 }}>{item.priceLabel} · {item.district}</p>
              <p key={line} className="look-rise" style={{ margin: 0, fontSize: 14, lineHeight: 1.45 }}>{lines[Math.max(line, 0)]}</p>
            </div>
          </div>
        </>
      ) : null}

      <div style={{ position: 'absolute', left: 12, right: 12, bottom: 18, zIndex: 3, display: 'flex', gap: 10, alignItems: 'center' }}>
        <form onSubmit={(event) => { event.preventDefault(); ask(question) }} style={{ flex: 1, minWidth: 0 }}>
          <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={listening ? say.listening : say.type} style={{ fontFamily: FONT, fontSize: 15, width: '100%', boxSizing: 'border-box', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 30, padding: '15px 18px', background: 'rgba(25,26,32,0.6)', backdropFilter: 'blur(12px)', color: '#fff', outline: 'none' }} />
        </form>
        <button type="button" aria-label="speak" onClick={listen} className={listening ? 'look-pulse' : ''} style={{ width: 60, height: 60, borderRadius: 30, flexShrink: 0, border: 'none', background: listening ? '#fff' : `linear-gradient(135deg, rgb(255,140,60), ${ORANGE})`, color: listening ? ORANGE : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Icon d={MIC} size={28} /></button>
      </div>
      {hint ? <p style={{ position: 'absolute', left: 14, right: 14, bottom: 84, zIndex: 3, margin: 0, fontSize: 12, background: CREAM, color: INK, borderRadius: 10, padding: '8px 10px' }}>{hint}</p> : null}
    </div>
  )
}

// what look.immo has learned: the client at the centre, assumptions around, size = how sure
export function TasteGraph({ graph, setGraph, lang }) {
  const de = lang === 'de'
  const nodes = Object.entries(graph.nodes).filter(([, node]) => Math.abs(node.weight) > 0.05).sort((a, b) => Math.abs(b[1].weight) - Math.abs(a[1].weight)).slice(0, 10)
  const size = 300
  const c = size / 2
  return (
    <div style={{ background: '#fff', border: '1px solid rgba(25,26,32,0.1)', borderRadius: 16, padding: 14, marginBottom: 26 }}>
      <p style={{ fontSize: 18, fontWeight: 600, margin: '0 0 4px', color: INK }}>{de ? 'Was look.immo über dich gelernt hat' : 'What look.immo learned about you'}</p>
      <p style={{ fontSize: 13, lineHeight: 1.5, margin: '0 0 8px', color: 'rgba(25,26,32,0.6)' }}>{de ? 'Aus dem, was du sagst, merkst, öffnest und überspringst. Tippe auf einen Punkt, um ihn zu vergessen.' : 'From what you say, save, open and skip. Tap a point to forget it.'}</p>
      {nodes.length ? (
        <svg viewBox={`0 0 ${size} ${size}`} style={{ width: '100%', display: 'block' }}>
          {nodes.map(([id, node], i) => {
            const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2
            const reach = 70 + (1 - confidence(node)) * 50
            const x = c + Math.cos(angle) * reach
            const y = c + Math.sin(angle) * reach
            const r = 8 + confidence(node) * 14
            const like = node.weight > 0
            return (
              <g key={id} style={{ cursor: 'pointer' }} onClick={() => setGraph((g) => { const next = { ...g, nodes: { ...g.nodes } }; delete next.nodes[id]; return next })}>
                <line x1={c} y1={c} x2={x} y2={y} stroke={like ? ORANGE : 'rgba(25,26,32,0.3)'} strokeWidth={1 + Math.abs(node.weight) * 3} strokeDasharray={like ? '' : '4 4'} />
                <circle cx={x} cy={y} r={r} fill={like ? ORANGE : '#fff'} stroke={like ? ORANGE : 'rgba(25,26,32,0.4)'} />
                <text x={x} y={y + r + 13} textAnchor="middle" fontSize="11" fontFamily={FONT} fontWeight="500" fill={INK}>{like ? '' : '✕ '}{nodeLabel(id, lang)}</text>
              </g>
            )
          })}
          <circle cx={c} cy={c} r={24} fill={INK} />
          <text x={c} y={c + 4} textAnchor="middle" fontSize="12" fontFamily={FONT} fontWeight="600" fill="#fff">{de ? 'Du' : 'You'}</text>
        </svg>
      ) : (
        <p style={{ fontSize: 13, margin: '8px 0', color: 'rgba(25,26,32,0.6)' }}>{de ? 'Noch nichts. Merke ein Objekt oder frag den Assistenten.' : 'Nothing yet. Save a home or ask the assistant.'}</p>
      )}
      {graph.budget ? <p style={{ fontSize: 13, margin: '4px 0 0', color: INK }}>{de ? 'Budget' : 'Budget'}: {graph.budget.toLocaleString('de-DE')} €</p> : null}
    </div>
  )
}
