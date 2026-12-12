// Tokens first, then the parts of a conversation. Shared by the messages page and the chat inside an application.
export const MESSAGE_CSS = `
.msg {
  --msg-ink: rgb(25,26,32); --msg-muted: rgba(25,26,32,0.56); --msg-line: rgba(25,26,32,0.09);
  --msg-accent: rgb(255,102,37); --msg-accent-soft: rgba(255,102,37,0.09); --msg-canvas: rgb(250,248,244); --msg-surface: #fff;
  --msg-radius-window: 24px; --msg-radius-item: 14px; --msg-radius-control: 4px;
  font-family: "Lexend", sans-serif; color: var(--msg-ink);
}
.msg p { margin: 0; }
.msg button { font-family: inherit; color: inherit; cursor: pointer; }
.msg button:focus-visible, .msg a:focus-visible { outline: 2px solid var(--msg-accent); outline-offset: 2px; }

.msg.inbox { display: grid; grid-template-columns: 300px minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); height: max(460px, calc(100vh - 190px)); background: var(--msg-surface); border: 1px solid var(--msg-line); border-radius: var(--msg-radius-window); overflow: hidden; }
.inbox-side { display: flex; flex-direction: column; gap: 10px; min-height: 0; overflow-y: auto; padding: 16px 12px; border-right: 1px solid var(--msg-line); }
.msg .inbox-label { padding: 0 8px; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--msg-muted); }
.inbox-threads { display: flex; flex-direction: column; gap: 4px; }
.inbox-thread { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px; border: 0; border-radius: var(--msg-radius-item); background: transparent; text-align: left; }
.inbox-thread:hover { background: var(--msg-canvas); }
.inbox-thread[aria-pressed="true"] { background: var(--msg-accent-soft); }
.msg-avatar { flex: none; width: 40px; height: 40px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: var(--msg-ink); color: #fff; font-size: 15px; font-weight: 600; }
.inbox-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.inbox-text b { font-size: 14px; font-weight: 600; }
.inbox-text span { font-size: 12px; color: var(--msg-muted); }
.inbox-text b, .inbox-text span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.inbox-unread { flex: none; min-width: 20px; height: 20px; padding: 0 6px; box-sizing: border-box; border-radius: 999px; background: var(--msg-accent); color: #fff; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
.inbox-viewings { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
.inbox-viewings button { display: flex; flex-direction: column; gap: 2px; text-align: left; padding: 10px; border: 1px solid var(--msg-line); border-radius: var(--msg-radius-item); background: var(--msg-surface); }
.inbox-viewings b { font-size: 13px; font-weight: 600; }
.inbox-viewings span { font-size: 12px; color: var(--msg-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.inbox-note { margin-top: auto; padding: 14px; border-radius: var(--msg-radius-item); background: var(--msg-canvas); display: flex; flex-direction: column; gap: 12px; align-items: flex-start; }
.inbox-note p { font-size: 12px; line-height: 1.6; color: var(--msg-muted); }
.inbox-note a { padding: 9px 16px; border-radius: var(--msg-radius-control); background: var(--msg-ink); color: #fff; font-size: 13px; font-weight: 600; text-decoration: none; }
.inbox-main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.inbox-main > header { display: flex; align-items: center; gap: 12px; padding: 14px 20px; border-bottom: 1px solid var(--msg-line); }

.msg.conv { display: flex; flex-direction: column; gap: 10px; min-width: 0; min-height: 0; }
.conv-list { display: flex; flex-direction: column; gap: 6px; overflow-y: auto; padding: 16px; border-radius: var(--msg-radius-item); background: var(--msg-canvas); }
.msg .conv-state { margin: auto; font-size: 13px; color: var(--msg-muted); }
.conv-empty { margin: auto; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
.conv-empty p { margin-bottom: 8px; font-size: 16px; font-weight: 600; }
.conv-empty button { padding: 10px 16px; border: 1px solid var(--msg-line); border-radius: var(--msg-radius-control); background: var(--msg-surface); font-size: 13px; }
.conv-empty button:hover { border-color: var(--msg-accent); }
.msg .conv-day { align-self: center; margin: 8px 0 4px; font-size: 11px; color: var(--msg-muted); }
.conv-bubble { align-self: flex-start; max-width: min(72%, 560px); display: flex; flex-direction: column; gap: 3px; padding: 10px 14px; border-radius: var(--msg-radius-item) var(--msg-radius-item) var(--msg-radius-item) 4px; background: var(--msg-surface); border: 1px solid var(--msg-line); }
.conv-bubble.is-mine { align-self: flex-end; border-color: var(--msg-ink); border-radius: var(--msg-radius-item) var(--msg-radius-item) 4px var(--msg-radius-item); background: var(--msg-ink); color: #fff; }
.conv-bubble b { font-size: 12px; font-weight: 600; color: rgb(178,62,10); }
.conv-bubble span { font-size: 14px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
.conv-bubble time { align-self: flex-end; font-size: 10px; opacity: 0.55; }
.msg .conv-error { font-size: 13px; color: #b23d37; }
.conv-compose { display: flex; align-items: flex-end; gap: 8px; padding: 6px; border: 1px solid rgba(25,26,32,0.16); border-radius: var(--msg-radius-control); background: var(--msg-surface); }
.conv-compose:focus-within { border-color: var(--msg-ink); }
.conv-compose textarea { flex: 1; min-width: 0; resize: none; border: 0; outline: none; padding: 9px 0; background: transparent; font: 400 14px/1.5 "Lexend", sans-serif; color: var(--msg-ink); }
.msg .conv-compose button { flex: none; width: 40px; height: 40px; border: 0; border-radius: var(--msg-radius-control); background: var(--msg-accent); color: #fff; display: inline-flex; align-items: center; justify-content: center; }
.msg .conv-compose .conv-clip { background: transparent; color: var(--msg-muted); }
.msg .conv-compose .conv-clip:hover:not(:disabled) { background: var(--msg-canvas); color: var(--msg-ink); }
.conv-pending { display: flex; flex-wrap: wrap; gap: 8px; }
.conv-pending span { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; padding: 6px 6px 6px 12px; border: 1px solid var(--msg-line); border-radius: var(--msg-radius-control); background: var(--msg-surface); font-size: 12px; color: var(--msg-muted); }
.conv-pending b { max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; color: var(--msg-ink); }
.msg .conv-pending button { width: 24px; height: 24px; border: 0; background: transparent; font-size: 16px; line-height: 1; }
.msg .conv-pending p { width: 100%; font-size: 11px; color: var(--msg-muted); }
.msg .conv-file { display: flex; align-items: center; gap: 10px; min-width: 0; padding: 8px 10px; border: 1px solid var(--msg-line); border-radius: var(--msg-radius-control); background: var(--msg-canvas); color: var(--msg-ink); text-align: left; }
.conv-bubble .conv-file span { display: flex; flex-direction: column; min-width: 0; }
.conv-file strong { font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }
.conv-file em { font-size: 11px; font-style: normal; color: var(--msg-muted); }
.msg .conv-compose button:disabled { background: rgba(25,26,32,0.07); color: rgba(25,26,32,0.35); cursor: default; }

.inbox-main .conv { gap: 0; }
.inbox-main .conv-list { flex: 1; min-height: 0; border-radius: 0; padding: 20px; }
.inbox-main .conv-compose { margin: 12px 16px 16px; }
.inbox-main .conv-error, .inbox-main .conv-pending { margin: 10px 16px 0; }

@media (max-width: 900px) {
  .msg.inbox { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); height: max(520px, calc(100dvh - 120px)); }
  .msg.inbox:not(.has-many) { grid-template-rows: minmax(0, 1fr); }
  .inbox:not(.has-many) .inbox-side { display: none; }
  .inbox-side { border-right: 0; border-bottom: 1px solid var(--msg-line); padding: 10px; overflow: visible; }
  .inbox-side .inbox-label, .inbox-viewings, .inbox-note { display: none; }
  .inbox-threads { flex-direction: row; overflow-x: auto; }
  .inbox-thread { width: auto; max-width: 230px; flex: none; }
  .conv-bubble { max-width: 86%; }
}
`
