import { useEffect, useMemo, useRef, useState } from 'react'
import { Tour, Icon, HEART, CLOSE, SPARK, ORANGE, INK, CREAM, FONT, understand, matches } from './LookApp.jsx'
import { learn, rank, pitch, featuresOf, nodeLabel, confidence, advise } from './assistant.js'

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

const FEMALE = /female|samantha|karen|moira|tessa|serena|victoria|fiona|anna|helena|petra|marlene|vicki|katja|hedda|google uk english female|google deutsch/i
function speak(lines, lang, onLine, onDone, female) {
  if (!voice) return
  voice.cancel()
  const tag = lang === 'de' ? 'de' : 'en'
  const own = voice.getVoices().filter((one) => one.lang.toLowerCase().startsWith(tag))
  const pick = (female && own.find((one) => FEMALE.test(one.name))) || own[0]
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

// Lena's own voice from the server: facts in, a short spoken comment in Russian out
async function lenaSays(item, items, graph) {
  const facts = [
    item.title,
    [item.priceLabel, item.roomsLabel, item.areaLabel, item.district].filter(Boolean).join(' · '),
    featuresOf(item).length ? `Features: ${featuresOf(item).join(', ')}` : '',
    ...pitch(item, items, graph, 'en'),
    ...advise(item, items, graph, 'en').cons,
  ].filter(Boolean)
  const response = await fetch('/api/lena', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: 'ru', facts }) })
  if (!response.ok) throw new Error('lena')
  const { text, audio } = await response.json()
  const bytes = Uint8Array.from(atob(audio), (c) => c.charCodeAt(0))
  return { sentences: text.match(/[^.!?]+[.!?]*/g)?.map((one) => one.trim()) || [text], url: URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' })) }
}

// the assistant's own vertical: silent homes, one after another, explained out loud
export default function Assistant({ items, graph, setGraph, lang, t, saved, onSave, onOpen, onClose, onAdvise }) {
  const say = SAY[lang]
  const [question, setQuestion] = useState('')
  const [asked, setAsked] = useState('')
  const [listening, setListening] = useState(false)
  const [sound, setSound] = useState(true)
  const [lena, setLena] = useState(false)
  const [comment, setComment] = useState(null)
  const heard = useRef(new Map())
  const player = useRef(null)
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

  useEffect(() => () => { voice?.cancel(); player.current?.pause() }, [])
  useEffect(() => { feed.current?.scrollTo(0, 0); setActive(0) }, [picks])
  useEffect(() => {
    setLine(-1)
    if (lena) return
    if (!sound) { voice?.cancel(); return }
    if (!picks.length && asked) { speak([say.nothing], lang, () => {}, () => {}); return }
    if (lines.length) speak(lines, lang, setLine, () => setLine(lines.length - 1))
  }, [item?.slug, sound, lang, lena]) // eslint-disable-line react-hooks/exhaustive-deps

  // Lena mode: each home gets her comment once, replayed from memory when the client scrolls back
  useEffect(() => {
    player.current?.pause()
    setComment(null)
    if (!lena || !item) return undefined
    voice?.cancel()
    let gone = false
    const slug = item.slug
    if (!heard.current.has(slug)) heard.current.set(slug, lenaSays(item, items, graph))
    setComment({ waiting: true })
    heard.current.get(slug).then(({ sentences, url }) => {
      if (gone) return
      const audio = new Audio(url)
      player.current = audio
      const total = sentences.join(' ').length
      audio.ontimeupdate = () => {
        let reach = (audio.currentTime / (audio.duration || 1)) * total
        const at = sentences.findIndex((one) => (reach -= one.length + 1) < 0)
        setComment({ sentences, at: at < 0 ? sentences.length - 1 : at })
      }
      setComment({ sentences, at: 0 })
      audio.play().catch(() => {})
    }).catch(() => { heard.current.delete(slug); if (!gone) setComment({ failed: true }) })
    return () => { gone = true; player.current?.pause() }
  }, [item?.slug, lena]) // eslint-disable-line react-hooks/exhaustive-deps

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
    player.current?.pause()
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
        <button type="button" aria-label="close" onClick={() => { voice?.cancel(); player.current?.pause(); onClose() }} style={round}><Icon d={CLOSE} size={20} /></button>
      </div>
      <div style={{ position: 'absolute', top: 66, left: 14, right: 14, zIndex: 2, display: 'flex', gap: 8, alignItems: 'center' }}>
        <button type="button" aria-pressed={lena} onClick={() => setLena(!lena)} style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6, fontFamily: FONT, fontSize: 12, fontWeight: 600, padding: '3px 12px 3px 3px', borderRadius: 20, border: 'none', cursor: 'pointer', background: lena ? ORANGE : 'rgba(25,26,32,0.5)', backdropFilter: 'blur(10px)', color: '#fff' }}>
          <Lena size={24} />{lena ? 'Лена комментирует' : 'Включить Лену'}
        </button>
        <span style={{ minWidth: 0, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12, fontWeight: 500, padding: '6px 12px', borderRadius: 20, background: 'rgba(25,26,32,0.5)', backdropFilter: 'blur(10px)' }}>
          {asked ? `“${asked}” · ${t.found(picks.length)}` : say.forYou}
        </span>
      </div>

      {item ? (
        <>
          <div style={{ position: 'absolute', right: 12, bottom: 300, zIndex: 2, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button type="button" aria-label="save" onClick={() => { setGraph((g) => learn(g, saved.includes(item.slug) ? 'unsaved' : 'saved', item)); onSave(item.slug) }} style={{ ...round, color: saved.includes(item.slug) ? ORANGE : '#fff' }}><Icon d={HEART} fill={saved.includes(item.slug) ? ORANGE : 'none'} size={22} /></button>
            <button type="button" aria-label="sound" onClick={() => setSound(!sound)} style={round}><Icon d={sound ? SOUND : MUTE} size={22} /></button>
            <button type="button" aria-label={t.advise} onClick={() => { voice?.cancel(); player.current?.pause(); setSound(false); setLena(false); onAdvise(item) }} style={{ ...round, padding: 0 }}><Lena size={44} /></button>
            <button type="button" aria-label="open" onClick={() => { voice?.cancel(); player.current?.pause(); setGraph((g) => learn(g, 'opened', item)); onOpen(item) }} style={round}><Icon d={OPEN} size={20} /></button>
          </div>
          <div style={{ position: 'absolute', left: 12, right: 68, bottom: 104, zIndex: 2, pointerEvents: 'none' }}>
            {why.length ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {why.map(([id, node]) => <span key={id} style={{ fontSize: 11, fontWeight: 600, padding: '4px 9px', borderRadius: 12, background: ORANGE }}>{nodeLabel(id, lang)} · {node.evidence.length}×</span>)}
              </div>
            ) : null}
            <div style={{ background: 'rgba(25,26,32,0.62)', backdropFilter: 'blur(12px)', borderRadius: 16, padding: '12px 14px', minHeight: 64 }}>
              <p style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 600 }}>{item.priceLabel} · {item.district}</p>
              {lena ? (
                <p key={comment?.at ?? 'wait'} className="look-rise" style={{ margin: 0, fontSize: 14, lineHeight: 1.45 }}>
                  {comment?.sentences ? comment.sentences[comment.at] : comment?.failed ? 'Лена сейчас не может ответить. Попробуй позже.' : 'Лена смотрит объект…'}
                </p>
              ) : (
                <p key={line} className="look-rise" style={{ margin: 0, fontSize: 14, lineHeight: 1.45 }}>{lines[Math.max(line, 0)]}</p>
              )}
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

// Lena's face: a drawn avatar, not a photo of a real person
export function Lena({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
      <circle cx="24" cy="24" r="24" fill={ORANGE} />
      <path d="M11 30c0-12 5-19 13-19s13 7 13 19c0 5-3 8-3 8H14s-3-3-3-8z" fill={INK} />
      <circle cx="24" cy="25" r="9" fill="#f5d2b8" />
      <path d="M15 23c2-6 6-9 12-8 4 1 6 4 6 8-5-1-10-3-12-6-1 3-3 5-6 6z" fill={INK} />
      <path d="M12 48c1-8 6-12 12-12s11 4 12 12z" fill={CREAM} />
      <circle cx="20.5" cy="26" r="1" fill={INK} /><circle cx="27.5" cy="26" r="1" fill={INK} />
      <path d="M21.5 30c1.5 1.2 3.5 1.2 5 0" stroke={INK} strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

// "What do you think about this one?": Lena's honest take and, if she has it, something better
export function Advisor({ item, items, graph, lang, onOpen, onClose }) {
  const de = lang === 'de'
  const [sound, setSound] = useState(true)
  const take = useMemo(() => advise(item, items, graph, lang), [item, items, graph, lang])
  useEffect(() => {
    if (sound) speak([take.verdict, ...take.cons, take.tip], lang, () => {}, () => {}, true)
    else voice?.cancel()
    return () => voice?.cancel()
  }, [take, sound, lang])
  const list = (title, rows, color) => (rows.length ? (
    <div style={{ marginBottom: 12 }}>
      <p style={{ fontSize: 12, fontWeight: 600, color, margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{title}</p>
      {rows.map((row) => <p key={row} style={{ fontSize: 14, lineHeight: 1.45, margin: '0 0 4px' }}>{color === ORANGE ? '+ ' : '– '}{row}</p>)}
    </div>
  ) : null)
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 9, background: 'rgba(25,26,32,0.45)', display: 'flex', alignItems: 'flex-end', fontFamily: FONT }} onClick={onClose}>
      <div className="look-rise" onClick={(event) => event.stopPropagation()} style={{ width: '100%', maxHeight: '86%', overflowY: 'auto', background: CREAM, color: INK, borderRadius: '22px 22px 0 0', padding: '18px 18px 22px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <Lena size={48} />
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Lena</p>
            <p style={{ margin: 0, fontSize: 12, color: 'rgba(25,26,32,0.6)' }}>{de ? 'Virtuelle Maklerin · membria' : 'Virtual agent · membria'}</p>
          </div>
          <button type="button" aria-label="sound" onClick={() => setSound(!sound)} style={{ width: 38, height: 38, borderRadius: 19, border: '1px solid rgba(25,26,32,0.12)', background: '#fff', color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Icon d={sound ? SOUND : MUTE} size={20} /></button>
          <button type="button" aria-label="close" onClick={onClose} style={{ width: 38, height: 38, borderRadius: 19, border: '1px solid rgba(25,26,32,0.12)', background: '#fff', color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Icon d={CLOSE} size={18} /></button>
        </div>
        <p style={{ fontSize: 19, fontWeight: 600, lineHeight: 1.35, margin: '0 0 14px' }}>{take.verdict}</p>
        {list(de ? 'Gut' : 'Good', take.pros, ORANGE)}
        {list(de ? 'Zu prüfen' : 'Check', take.cons, 'rgba(25,26,32,0.6)')}
        <div style={{ background: '#fff', border: '1px solid rgba(25,26,32,0.1)', borderRadius: 16, padding: 12, marginTop: 6 }}>
          <p style={{ fontSize: 14, lineHeight: 1.45, margin: take.better ? '0 0 10px' : 0 }}>{take.tip}</p>
          {take.better ? (
            <button type="button" onClick={() => { voice?.cancel(); onOpen(take.better) }} style={{ display: 'flex', gap: 10, alignItems: 'center', width: '100%', textAlign: 'left', border: 'none', background: CREAM, borderRadius: 12, padding: 8, cursor: 'pointer', fontFamily: FONT, color: INK }}>
              <img src={take.better.photos[0]} alt="" style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{take.better.priceLabel}</span>
                <span style={{ display: 'block', fontSize: 12, color: 'rgba(25,26,32,0.65)' }}>{[take.better.rooms ? `${take.better.rooms} ${de ? 'Zi.' : 'rooms'}` : '', take.better.areaLabel, take.better.district].filter(Boolean).join(' · ')}</span>
              </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: ORANGE, flexShrink: 0 }}>{de ? 'Ansehen' : 'Show'}</span>
            </button>
          ) : null}
        </div>
        <p style={{ fontSize: 11, lineHeight: 1.5, margin: '12px 0 0', color: 'rgba(25,26,32,0.5)' }}>{de ? 'Prototyp: Lena liest die Beschreibung und vergleicht mit den Objekten bei uns. Keine Rechtsberatung.' : 'Prototype: Lena reads the listing and compares it with the homes on look.immo. Not legal advice.'}</p>
      </div>
    </div>
  )
}
