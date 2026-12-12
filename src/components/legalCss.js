// The Framer layout of the legal pages left screen-high gaps and centred the date over a left aligned title.
export const LEGAL_CSS = `
  section[name="Hero"] { padding-top: 104px !important; gap: 0 !important; }
  section[name="Hero"] > div[name="Hero Texts"] { gap: 0 !important; width: 100% !important; max-width: 720px; padding: 0 24px !important; box-sizing: border-box; }
  section[name="Hero"] > div[name="Hero Texts"] > div:empty { display: none; }
  section[name="Hero"] > div[name="Hero Texts"] > div { width: 100% !important; padding: 0 !important; display: flex !important; flex-direction: column-reverse; align-items: flex-start !important; gap: 8px !important; }
  section[name="Hero"] > div[name="Hero Texts"] p { --framer-text-alignment: left !important; margin: 0 !important; }
  section[name="Hero"] h2.framer-styles-preset-utqn72 { margin: 0 !important; --framer-text-alignment: left !important; white-space: pre-wrap !important; overflow-wrap: break-word; }
  section[name="Hero"] > div[name="Body"] { padding: 32px 24px 64px !important; margin-top: 24px; }
  @media (min-width: 810px) { section[name="Hero"] { padding-top: 136px !important; } }
`

