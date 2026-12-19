import { useEffect, useMemo, useRef, useState } from 'react'
import { Tour, Icon, HEART, CLOSE, SPARK, ORANGE, INK, CREAM, FONT, understand, matches } from './LookApp.jsx'
import { learn, rank, pitch, featuresOf, nodeLabel, confidence, advise } from './assistant.js'

const MIC = 'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4'
const SOUND = 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11'
const MUTE = 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5'
const OPEN = 'M14 5h5v5M19 5l-8 8M18 14v5H5V6h5'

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

// Lena's own voice from the server: facts in, a short spoken comment in Russian with a mood per sentence out
// { facts } about one home, or { ask } about the whole base
async function lenaSpeaks(body) {
  const response = await fetch('/api/lena', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body.facts ? { facts: body.facts.filter(Boolean), slug: body.slug } : body) })
  if (!response.ok) throw new Error('lena')
  const { lines, audio, listings } = await response.json()
  if (!audio) return { lines, listings: listings || [] }
  const bytes = Uint8Array.from(atob(audio), (c) => c.charCodeAt(0))
  return { lines, listings: listings || [], url: URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' })) }
}

const factsOfHome = (item, items, graph) => [
  item.title,
  [item.priceLabel, item.roomsLabel, item.areaLabel, item.district].filter(Boolean).join(' · '),
  featuresOf(item).length ? `Features: ${featuresOf(item).join(', ')}` : '',
  ...pitch(item, items, graph, 'en'),
  ...advise(item, items, graph, 'en').cons,
]

// what Lena says at once while the server thinks, recorded in her own voice
const FILLERS = {
  ask: [['ask-2', 'Хм, дай-ка гляну по всей базе…'], ['ask-3', 'Ага, поняла. Ищу…'], ['ask-4', 'Сейчас подберу…'], ['ask-5', 'Поняла, минутку…'],
    ['ask-6', 'Хороший вопрос, сейчас поищу…'], ['ask-7', 'Угу, перебираю варианты…']],
  home: [['home-2', 'Ммм, сейчас гляну…'], ['home-3', 'Ну-ка, посмотрим на эту…'], ['home-4', 'Интересная, сейчас расскажу…'], ['home-5', 'Ага, эту я уже смотрела…'],
    ['home-6', 'Секунду, гляну детали…'], ['home-7', 'Ох, любопытный вариант…'], ['home-8', 'Давай посмотрим поближе…']],
  // once per question, when the next part of the answer is not ready yet
  wait: [['wait-1', 'Секундочку, сверяю детали…'], ['wait-2', 'Ещё чуть-чуть, почти готово…'], ['wait-3', 'Сейчас, собираю всё вместе…'], ['wait-4', 'Почти нашла…'], ['wait-5', 'Ещё мгновение…']],
}
// never one of the last few she said, also across visits
const pick = (kind) => {
  const recent = JSON.parse(localStorage.getItem('look-lena-said') || '[]')
  const fresh = FILLERS[kind].filter(([file]) => !recent.includes(file))
  const one = (fresh.length ? fresh : FILLERS[kind])[Math.floor(Math.random() * (fresh.length || FILLERS[kind].length))]
  localStorage.setItem('look-lena-said', JSON.stringify([one[0], ...recent].slice(0, 8)))
  return one
}
// a quiet room under her voice (stereo recordings from Pixabay, free licence): the city through a window for homes,
// an office for questions, a different one each time; looped through Web Audio so the seam is silent,
// filtered noise if a recording cannot load
const room = (() => {
  let ctx = null
  let level = null
  let playing = null
  const loops = {}
  const setup = () => {
    const Context = window.AudioContext || window.webkitAudioContext
    if (!Context) return false
    ctx = new Context()
    level = ctx.createGain()
    level.gain.value = 0
    level.connect(ctx.destination)
    return true
  }
  const noise = () => {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let a = 0
    for (let i = 0; i < data.length; i++) { a = 0.997 * a + 0.03 * (Math.random() * 2 - 1); data[i] = a * 0.6 }
    return buffer
  }
  const ROOMS = { home: 5, office: 5 }
  let last = ''
  const choose = (kind) => {
    const all = Array.from({ length: ROOMS[kind] }, (_, i) => `${kind}-${i + 1}`).filter((one) => one !== last)
    last = all[Math.floor(Math.random() * all.length)]
    return last
  }
  const load = (kind) => {
    loops[kind] = loops[kind] || fetch(`/look/lena/room-${kind}.m4a`).then((r) => r.arrayBuffer()).then((bytes) => new Promise((done, fail) => ctx.decodeAudioData(bytes, done, fail))).catch(noise)
    return loops[kind]
  }
  const to = (value, seconds) => {
    const now = ctx.currentTime
    level.gain.cancelScheduledValues(now)
    level.gain.setValueAtTime(level.gain.value, now)
    level.gain.linearRampToValueAtTime(value, now + seconds)
  }
  return {
    on: (kind = 'home') => {
      if (!ctx && !setup()) return
      ctx.resume?.()
      // one room per answer: a new one only when the last has gone quiet or the kind changed
      const quiet = level.gain.value < 0.01
      if (playing?.kind !== kind || (quiet && playing?.source)) {
        const was = playing
        const one = choose(kind)
        playing = { kind, one }
        load(one).then((buffer) => {
          if (playing?.one !== one || playing.source) return
          const source = ctx.createBufferSource()
          source.buffer = buffer
          source.loop = true
          source.connect(level)
          source.start()
          playing.source = source
          was?.source?.stop(ctx.currentTime + (quiet ? 0 : 0.8))
        })
      }
      to(0.5, 0.8)
    },
    off: () => { if (ctx) to(0, 1.6) },
  }
})()

// resolves when a clip has finished or was stopped
const over = (clip) => new Promise((done) => {
  if (!clip || clip.ended || clip.paused) return done()
  clip.addEventListener('ended', done, { once: true })
  clip.addEventListener('pause', done, { once: true })
})
// a question is answered in two parts asked at once: what she knows about the place (quick), then the homes

// each thing Lena talks about is fetched once, replayed from memory when the client comes back to it
const spoken = new Map()
// voice off: she still answers, in text only, and the server skips the voice
function useLenaVoice(name, facts, on, filler, voice) {
  // each comment remembers what it is about, so a new question never shows the last home's words for a frame
  const [said, setSaid] = useState({ key: null, comment: null })
  const player = useRef(null)
  const key = name && `${name}|${voice ? 'voice' : 'text'}`
  useEffect(() => {
    const setComment = (next) => setSaid((now) => ({ key, comment: typeof next === 'function' ? next(now.key === key ? now.comment : null) : next }))
    setComment(null)
    if (!on || !key) return undefined
    let gone = false
    const fresh = !spoken.has(key)
    if (fresh) {
      const body = voice ? facts() : { ...facts(), quiet: true }
      const parts = (body.ask ? [{ ...body, part: 'place' }, { ...body, part: 'homes' }] : [body]).map((one) => {
        const asked = lenaSpeaks(one)
        const part = { got: asked.catch(() => null), ready: false }
        part.got.then(() => { part.ready = true })
        return part
      })
      spoken.set(key, parts)
    }
    const parts = spoken.get(key)
    let said = []
    let listings = []
    const show = (got) => {
      if (got?.listings?.length) listings = got.listings
      said = [...said, ...(got?.lines || [])]
    }
    const finish = () => {
      if (gone) return
      if (said.length) setComment({ said, listings, at: said.length - 1, done: true, silent: !voice })
      else { spoken.delete(key); setComment({ failed: true }) }
    }
    if (!voice) {
      setComment({ waiting: true })
      ;(async () => {
        for (const part of parts) {
          const got = await part.got
          if (gone) return
          show(got)
          if (said.length) setComment({ said, listings, at: said.length - 1, silent: true })
        }
        finish()
      })()
      return () => { gone = true }
    }
    let intro = null
    let waited = !fresh || filler !== 'ask'
    if (fresh && FILLERS[filler]) {
      const [file, text] = pick(filler)
      intro = new Audio(`/look/lena/${file}.wav`)
      player.current = intro
      intro.onended = () => setComment((now) => (now?.intro === text ? { waiting: true } : now))
      intro.play().catch(() => {})
      room.on(filler === 'ask' ? 'office' : 'home')
      setComment({ waiting: true, intro: text })
    } else {
      setComment({ waiting: true })
    }
    const speak = (got) => new Promise((done) => {
      const from = said.length
      show(got)
      const lines = got.lines
      const audio = new Audio(got.url)
      player.current = audio
      const total = lines.reduce((sum, one) => sum + one.text.length + 1, 0)
      audio.ontimeupdate = () => {
        let reach = (audio.currentTime / (audio.duration || 1)) * total
        const at = lines.findIndex((one) => (reach -= one.text.length + 1) < 0)
        setComment({ said, listings, at: from + (at < 0 ? lines.length - 1 : at) })
      }
      audio.onended = done
      audio.onerror = done
      audio.onpause = done
      setComment({ said, listings, at: from })
      room.on(filler === 'ask' ? 'office' : 'home')
      audio.play().catch(done)
    })
    ;(async () => {
      // she finishes her "hmm" before she answers
      await over(intro)
      for (const part of parts) {
        if (gone) return
        if (!part.ready && !waited) {
          waited = true
          const [file, text] = pick('wait')
          const clip = new Audio(`/look/lena/${file}.wav`)
          player.current = clip
          setComment(said.length ? { said, listings, at: said.length - 1 } : { waiting: true, intro: text })
          clip.play().catch(() => {})
          await over(clip)
        }
        const got = await part.got
        if (gone) return
        if (got?.url && got.lines?.length) await speak(got)
        else show(got)
      }
      room.off()
      finish()
    })()
    return () => { gone = true; room.off(); intro?.pause(); player.current?.pause() }
  }, [key, on]) // eslint-disable-line react-hooks/exhaustive-deps
  return { comment: said.key === key ? said.comment : null, stop: () => player.current?.pause() }
}

const moodNow = (comment) => (comment?.said ? (comment.done ? 'calm' : comment.said[comment.at].mood) : 'calm')

// the client's question, recorded and sent as 16 kHz mono WAV, which every model on the server reads
async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const recorder = new MediaRecorder(stream)
  const parts = []
  recorder.ondataavailable = (event) => parts.push(event.data)
  recorder.start()
  return async () => {
    await new Promise((done) => { recorder.onstop = done; recorder.stop() })
    stream.getTracks().forEach((track) => track.stop())
    const decoded = await new AudioContext().decodeAudioData(await new Blob(parts).arrayBuffer())
    const offline = new OfflineAudioContext(1, Math.ceil(decoded.duration * 16000), 16000)
    const source = offline.createBufferSource()
    source.buffer = decoded
    source.connect(offline.destination)
    source.start()
    const samples = (await offline.startRendering()).getChannelData(0)
    const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
    const text = (at, value) => [...value].forEach((char, i) => view.setUint8(at + i, char.charCodeAt(0)))
    text(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); text(8, 'WAVEfmt ')
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
    view.setUint32(24, 16000, true); view.setUint32(28, 32000, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true)
    text(36, 'data'); view.setUint32(40, samples.length * 2, true)
    samples.forEach((sample, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 0x7fff, true))
    const bytes = new Uint8Array(view.buffer)
    let binary = ''
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
    const response = await fetch('/api/lena', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hear: btoa(binary) }) })
    if (!response.ok) throw new Error('hear')
    return (await response.json()).text || ''
  }
}

// the assistant's own vertical: silent homes, one after another, explained out loud
export default function Assistant({ items, graph, setGraph, lang, t, saved, onSave, onOpen, onClose, onAdvise }) {
  const say = SAY[lang]
  const [question, setQuestion] = useState('')
  const [asked, setAsked] = useState('')
  const [listening, setListening] = useState(false)
  const [hearing, setHearing] = useState(false)
  const stopRecording = useRef(null)
  const [sound, setSound] = useState(() => localStorage.getItem('look-lena-sound') === 'on')
  const [byVoice, setByVoice] = useState(false)
  const [active, setActive] = useState(0)
  const [line, setLine] = useState(0)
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

  // a question to Lena wins over her comment on the home on screen, until the client scrolls on
  const [answering, setAnswering] = useState('')
  // she always answers a question, out loud if it was spoken or the sound is on; homes she comments on only with the sound on
  const { comment, stop } = useLenaVoice(answering ? `ask:${answering}` : item?.slug, () => (answering ? { ask: answering } : { facts: factsOfHome(item, items, graph), slug: item.slug }), Boolean(answering) || sound, answering ? 'ask' : 'home', !answering || sound || byVoice)
  const player = { current: { pause: stop } }
  const toggleSound = () => { localStorage.setItem('look-lena-sound', sound ? 'off' : 'on'); setSound(!sound) }
  useEffect(() => { feed.current?.scrollTo(0, 0); setActive(0) }, [picks])
  // without Lena's voice the notes still turn, quietly
  useEffect(() => {
    setLine(0)
    if (sound || lines.length < 2) return undefined
    const timer = setInterval(() => setLine((n) => Math.min(n + 1, lines.length - 1)), 3500)
    return () => clearInterval(timer)
  }, [item?.slug, sound]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!feed.current) return undefined
    const watcher = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      const next = Number(entry.target.dataset.index)
      setActive((previous) => {
        if (previous !== next) setAnswering('')
        if (previous !== next && Date.now() - since.current < 2500 && picks[previous]) setGraph((g) => learn(g, 'skipped', picks[previous]))
        since.current = Date.now()
        return next
      })
    }), { root: feed.current, threshold: 0.6 })
    feed.current.querySelectorAll('[data-index]').forEach((node) => watcher.observe(node))
    return () => watcher.disconnect()
  }, [picks, setGraph])

  const ask = (text, spoken = false) => {
    const clean = text.trim()
    if (!clean) return
    const p = understand(clean)
    const named = districts.filter((name) => clean.toLowerCase().includes(name.toLowerCase()))
    p.words = p.words.filter((word) => !named.some((name) => name.toLowerCase().includes(word)))
    setGraph((g) => { const next = learn(g, 'said', null, { rooms: p.rooms, price: p.price, districts: named, text: clean }); graphAtAsk.current = next; return next })
    setParsed({ ...p, districts: named })
    setAsked(clean)
    setByVoice(spoken)
    setAnswering(clean)
  }

  const listen = async () => {
    if (stopRecording.current) {
      const stop = stopRecording.current
      stopRecording.current = null
      setListening(false)
      setHearing(true)
      try {
        const text = await stop()
        setQuestion(text)
        if (text) ask(text, true)
      } catch {
        setHint('Не получилось разобрать. Попробуй ещё раз или напиши.')
      }
      setHearing(false)
      return
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { setHint(say.noMic); return }
    player.current?.pause()
    setHint('')
    try {
      stopRecording.current = await startRecording()
      setListening(true)
    } catch {
      setHint('Нет доступа к микрофону. Разреши его в браузере или напиши.')
    }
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
        {!picks.length && !answering ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32, textAlign: 'center', fontSize: 18, lineHeight: 1.5 }}>{say.nothing}</div>
        ) : null}
      </div>

      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '16px 14px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 2 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, fontSize: 16, fontWeight: 600, textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
          <span style={{ color: ORANGE, display: 'flex' }}><Icon d={SPARK} size={20} /></span><span>look<span style={{ color: ORANGE }}>.</span>immo</span>
          <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.85, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{say.brand} · membria</span>
        </span>
        <span style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <button type="button" aria-label={sound ? 'Выключить голос Лены' : 'Включить голос Лены'} aria-pressed={sound} title={sound ? 'Лена говорит вслух' : 'Лена отвечает текстом'} onClick={toggleSound} style={{ ...round, background: sound ? ORANGE : round.background }}><Icon d={sound ? SOUND : MUTE} size={20} /></button>
          <button type="button" aria-label="close" onClick={() => { player.current?.pause(); onClose() }} style={round}><Icon d={CLOSE} size={20} /></button>
        </span>
      </div>
      <div style={{ position: 'absolute', top: 66, left: 14, right: 14, zIndex: 2, display: 'flex', gap: 8, alignItems: 'center' }}>
        <span style={{ minWidth: 0, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12, fontWeight: 500, padding: '6px 12px', borderRadius: 20, background: 'rgba(25,26,32,0.5)', backdropFilter: 'blur(10px)' }}>
          {asked ? `“${asked}” · ${t.found(picks.length)}` : say.forYou}
        </span>
      </div>

      {answering ? (
        <div style={{ position: 'absolute', left: 12, right: 68, bottom: 104, zIndex: 2 }}>
          {comment?.listings?.length ? (
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 8 }}>
              {comment.listings.slice(0, 4).map((one) => (
                <button key={one.id} type="button" onClick={() => { const local = items.find((x) => x.slug === one.slug); stop(); if (local) onOpen(local); else window.open(one.url, '_blank', 'noopener') }} style={{ flexShrink: 0, display: 'flex', gap: 8, alignItems: 'center', width: 210, textAlign: 'left', border: 'none', borderRadius: 12, padding: 6, background: 'rgba(255,255,255,0.94)', color: INK, fontFamily: FONT, cursor: 'pointer' }}>
                  {one.image_url ? <img src={one.image_url} alt="" style={{ width: 52, height: 52, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} /> : null}
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 13, fontWeight: 600 }}>{one.price ? `${Math.round(one.price).toLocaleString('de-DE')} €` : ''}</span>
                    <span style={{ display: 'block', fontSize: 11, opacity: 0.7, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{[one.rooms ? `${one.rooms} Zi.` : '', one.area_sqm ? `${one.area_sqm} m²` : '', one.district].filter(Boolean).join(' · ')}</span>
                  </span>
                </button>
              ))}
            </div>
          ) : null}
          <div style={{ background: 'rgba(25,26,32,0.62)', backdropFilter: 'blur(12px)', borderRadius: 16, padding: '12px 14px', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span key={comment?.said ? `aface${comment.at}${comment.done ? 'd' : ''}` : 'aface'} className="look-pop" style={{ flexShrink: 0 }}>
              <Lena size={40} mood={comment?.said ? moodNow(comment) : 'doubt'} talking={Boolean((comment?.said && !comment.done) || comment?.intro)} />
            </span>
            <p key={`aline${comment?.at ?? ''}`} className="look-rise" style={{ margin: 0, fontSize: 14, lineHeight: 1.45, maxHeight: 190, overflowY: 'auto' }}>
              {comment?.silent ? comment.said.map((one) => one.text).join(' ') : comment?.said ? comment.said[comment.at].text : comment?.intro ? comment.intro : comment?.failed ? 'Лена сейчас не может ответить. Попробуй позже.' : 'Лена ищет по всей базе…'}
            </p>
          </div>
        </div>
      ) : null}

      {item && !answering ? (
        <>
          <div style={{ position: 'absolute', right: 12, bottom: 300, zIndex: 2, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button type="button" aria-label="save" onClick={() => { setGraph((g) => learn(g, saved.includes(item.slug) ? 'unsaved' : 'saved', item)); onSave(item.slug) }} style={{ ...round, color: saved.includes(item.slug) ? ORANGE : '#fff' }}><Icon d={HEART} fill={saved.includes(item.slug) ? ORANGE : 'none'} size={22} /></button>
            <button type="button" aria-label={t.advise} onClick={() => { player.current?.pause(); onAdvise(item) }} style={{ ...round, padding: 0 }}><Lena size={44} /></button>
            <button type="button" aria-label="open" onClick={() => { player.current?.pause(); setGraph((g) => learn(g, 'opened', item)); onOpen(item) }} style={round}><Icon d={OPEN} size={20} /></button>
          </div>
          <div style={{ position: 'absolute', left: 12, right: 68, bottom: 104, zIndex: 2, pointerEvents: 'none' }}>
            {why.length ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {why.map(([id, node]) => <span key={id} style={{ fontSize: 11, fontWeight: 600, padding: '4px 9px', borderRadius: 12, background: ORANGE }}>{nodeLabel(id, lang)} · {node.evidence.length}×</span>)}
              </div>
            ) : null}
            <div style={{ background: 'rgba(25,26,32,0.62)', backdropFilter: 'blur(12px)', borderRadius: 16, padding: '12px 14px', minHeight: 64 }}>
              <p style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 600 }}>{item.priceLabel} · {item.district}</p>
              {sound ? (
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span key={comment?.said ? `face${comment.at}${comment.done ? 'd' : ''}` : 'face'} className="look-pop" style={{ flexShrink: 0 }}>
                    <Lena size={40} mood={comment?.said ? moodNow(comment) : 'doubt'} talking={Boolean((comment?.said && !comment.done) || comment?.intro)} />
                  </span>
                  <p key={`line${comment?.at ?? ''}`} className="look-rise" style={{ margin: 0, fontSize: 14, lineHeight: 1.45 }}>
                    {comment?.said ? comment.said[comment.at].text : comment?.intro ? comment.intro : comment?.failed ? 'Лена сейчас не может ответить. Попробуй позже.' : 'Лена смотрит объект…'}
                  </p>
                </div>
              ) : (
                <p key={line} className="look-rise" style={{ margin: 0, fontSize: 14, lineHeight: 1.45 }}>{lines[line]}</p>
              )}
            </div>
          </div>
        </>
      ) : null}

      <div style={{ position: 'absolute', left: 12, right: 12, bottom: 18, zIndex: 3, display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        <form onSubmit={(event) => { event.preventDefault(); ask(question) }} style={{ flex: 1, minWidth: 0, position: 'relative' }}>
          <textarea
            value={question}
            onChange={(event) => { setQuestion(event.target.value); event.target.style.height = 'auto'; event.target.style.height = Math.min(event.target.scrollHeight, 120) + 'px' }}
            onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); ask(question) } }}
            placeholder={listening ? 'Слушаю… нажми ещё раз, чтобы отправить' : hearing ? 'Разбираю, что ты сказал…' : say.type}
            rows={1}
            style={{ fontFamily: FONT, fontSize: 15, width: '100%', boxSizing: 'border-box', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 25, padding: '13px 48px 13px 18px', minHeight: 50, background: 'rgba(25,26,32,0.6)', backdropFilter: 'blur(12px)', color: '#fff', outline: 'none', resize: 'none', overflow: 'hidden', lineHeight: 1.45, display: 'block', whiteSpace: question ? 'pre-wrap' : 'nowrap', textOverflow: 'ellipsis' }}
          />
          {question.trim() ? (
            <button type="button" aria-label="send" onClick={() => ask(question)} style={{ position: 'absolute', right: 8, bottom: 8, width: 34, height: 34, margin: 0, padding: 0, borderRadius: 17, border: 'none', background: ORANGE, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
            </button>
          ) : null}
        </form>
        <button type="button" aria-label="speak" onClick={listen} disabled={hearing} className={listening || hearing ? 'look-pulse' : ''} style={{ width: 50, height: 50, borderRadius: 25, flexShrink: 0, border: 'none', background: listening ? '#fff' : `linear-gradient(135deg, rgb(255,140,60), ${ORANGE})`, color: listening ? ORANGE : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Icon d={MIC} size={24} /></button>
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
const FACES = {
  calm: { brows: 'M18.5 23.2l3.6-.4M25.9 22.8l3.6.4', mouth: 'M21.5 30c1.5 1.2 3.5 1.2 5 0' },
  joy: { brows: 'M18.4 22.6c1-1 2.6-1.1 3.7-.6M25.9 22c1.1-.5 2.7-.4 3.7.6', mouth: 'M20.6 29.4c1.8 2.6 5 2.6 6.8 0z' },
  doubt: { brows: 'M18.5 23.4l3.6-.1M25.9 22.2c1.2-.7 2.6-.7 3.6 0', mouth: 'M21.6 30.6c1.4-.5 3.4-.8 4.9-.3' },
  warn: { brows: 'M18.6 22.6l3.6 1M25.8 23.6l3.6-1', mouth: 'M22 30.8h4' },
}
export function Lena({ size = 44, mood = 'calm', talking = false }) {
  const face = FACES[mood] || FACES.calm
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
      <circle cx="24" cy="24" r="24" fill={ORANGE} />
      <path d="M11 30c0-12 5-19 13-19s13 7 13 19c0 5-3 8-3 8H14s-3-3-3-8z" fill={INK} />
      <circle cx="24" cy="25" r="9" fill="#f5d2b8" />
      <path d="M15 23c2-6 6-9 12-8 4 1 6 4 6 8-5-1-10-3-12-6-1 3-3 5-6 6z" fill={INK} />
      <path d="M12 48c1-8 6-12 12-12s11 4 12 12z" fill={CREAM} />
      <circle cx="20.5" cy="26" r="1" fill={INK} /><circle cx="27.5" cy="26" r="1" fill={INK} />
      {mood !== 'calm' ? <path d={face.brows} stroke={INK} strokeWidth="0.9" fill="none" strokeLinecap="round" /> : null}
      {mood === 'joy' ? <><circle cx="18.8" cy="28.6" r="1.3" fill="#f2a58a" /><circle cx="29.2" cy="28.6" r="1.3" fill="#f2a58a" /></> : null}
      <path className={talking ? 'look-talk' : undefined} d={face.mouth} stroke={INK} strokeWidth="1.2" fill={mood === 'joy' ? INK : 'none'} strokeLinecap="round" strokeLinejoin="round" style={{ transformOrigin: '24px 30px', transformBox: 'view-box' }} />
    </svg>
  )
}

// "What do you think about this one?": Lena's honest take and, if she has it, something better
export function Advisor({ item, items, graph, lang, onOpen, onClose }) {
  const de = lang === 'de'
  const [sound, setSound] = useState(true)
  const take = useMemo(() => advise(item, items, graph, lang), [item, items, graph, lang])
  const enTake = useMemo(() => advise(item, items, graph, 'en'), [item, items, graph])
  const { comment, stop } = useLenaVoice(`advise:${item.slug}`, () => ({ facts: [
    `Home: ${item.title}, ${[item.priceLabel, item.roomsLabel, item.areaLabel, item.district].filter(Boolean).join(' · ')}`,
    `Verdict: ${enTake.verdict}`,
    ...enTake.pros.map((one) => `Good: ${one}`),
    ...enTake.cons.map((one) => `Check: ${one}`),
    enTake.better ? `Better option on look.immo: ${enTake.tip}` : `Tip: ${enTake.tip}`,
  ] }), sound, 'home')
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
          <span key={comment?.said ? `${comment.at}${comment.done ? 'd' : ''}` : 'idle'} className="look-pop"><Lena size={48} mood={moodNow(comment)} talking={Boolean((comment?.said && !comment.done) || comment?.intro)} /></span>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Lena</p>
            <p style={{ margin: 0, fontSize: 12, color: 'rgba(25,26,32,0.6)' }}>{comment?.said && !comment.done ? comment.said[comment.at].text : comment?.intro ? comment.intro : comment?.waiting ? 'Лена думает…' : de ? 'Virtuelle Maklerin · membria' : 'Virtual agent · membria'}</p>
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
            <button type="button" onClick={() => { stop(); onOpen(take.better) }} style={{ display: 'flex', gap: 10, alignItems: 'center', width: '100%', textAlign: 'left', border: 'none', background: CREAM, borderRadius: 12, padding: 8, cursor: 'pointer', fontFamily: FONT, color: INK }}>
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
