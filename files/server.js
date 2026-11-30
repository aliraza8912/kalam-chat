import express from 'express';
import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.MODEL || 'claude-sonnet-5-5';
const PORT = process.env.PORT || 3000;
const SYSTEM =
  'You are Kalam, a thoughtful assistant. Answer plainly and warmly. ' +
  'When you write code, use fenced code blocks with a language tag, keep it clean, and explain the key decisions briefly.';

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('Missing ANTHROPIC_API_KEY. Copy .env.example to .env and add your key.');
  process.exit(1);
}

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
const app = express();

app.use(express.json({ limit: '30mb' })); // images arrive as base64
app.use(express.static('public'));

app.post('/api/chat', async (req, res) => {
  const { messages } = req.body ?? {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages is required' });
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no', // stops proxies from holding back streamed text
  });
  const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);

  try {
    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: 4096,
      system: SYSTEM,
      messages,
    });
    res.on('close', () => stream.abort()); // stop generating if the user leaves
    stream.on('text', (text) => send({ t: 'text', v: text }));
    await stream.finalMessage();
    send({ t: 'done' });
  } catch (err) {
    send({ t: 'error', v: err.message || 'Something went wrong' });
  }
  res.end();
});

app.listen(PORT, () => console.log(`Kalam is running at http://localhost:${PORT}`));
