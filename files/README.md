# Kalam

A chat app with streaming replies, Markdown and code blocks, image input, voice dictation, read-aloud, and light/dark themes.

## Run it

Requires Node 20.6 or newer.

```bash
npm install
cp .env.example .env     # then put your Anthropic API key in .env
npm run dev
```

Open http://localhost:3000. On a hosting service, set `ANTHROPIC_API_KEY` as an environment variable and use `npm start`.

## How it fits together

- `server.js` receives the chat, calls the model with your API key (kept on the server), and streams the reply back.
- `public/index.html` is the whole front end: chat list, message rendering, image attach, voice.
- Chats are saved in the browser (`localStorage`) for now. Images are not saved after a reload.

## Next steps

1. MySQL: add users and `chats` / `messages` tables, and replace `load()` / `save()` in `index.html` with API calls.
2. Login: bcrypt for passwords, JWT or sessions.
3. Video: pull frames in the browser with a `<canvas>`, send them as images, and transcribe the audio separately.
4. Deploy to Render or Railway and set `ANTHROPIC_API_KEY` there.
