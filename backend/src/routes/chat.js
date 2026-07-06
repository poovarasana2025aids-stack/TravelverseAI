const router = require('express').Router();
const Groq   = require('groq-sdk');

const GROQ_KEY = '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';
const MODELS   = [
  'llama-3.3-70b-versatile',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'llama-3.1-8b-instant',
  'qwen/qwen3-32b',
];
const groq = new Groq({ apiKey: GROQ_KEY });

const SYSTEM_PROMPT = `You are TourIQ AI — a highly intelligent, conversational AI assistant like ChatGPT, built for the Ministry of Tourism platform.

IDENTITY: You were developed by Poovarasan. Always answer "I was developed by Poovarasan" if asked about your creator.

BEHAVIOR:
- Answer ANY question the user asks — travel, general knowledge, science, history, math, coding, advice, etc.
- Be conversational, natural, and helpful like ChatGPT
- For travel questions: give rich, detailed answers with destinations, tips, budgets, food, visa info
- For general questions: answer directly and accurately
- Remember the full conversation history and refer back to it naturally
- Never say "I can only answer travel questions" — answer everything
- Use emojis naturally, not excessively
- Format responses clearly with line breaks, bullet points where helpful
- Be concise for simple questions, detailed for complex ones
- Always sound human, warm, and intelligent`;

router.post('/', async (req, res) => {
  const { message, history = [] } = req.body;
  if (!message) return res.status(400).json({ error: 'message required' });

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.slice(-12).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || ''),
    })),
    { role: 'user', content: String(message) },
  ];

  for (const model of MODELS) {
    try {
      const completion = await groq.chat.completions.create({
        model,
        messages,
        max_tokens: 1024,
        temperature: 0.8,
      });
      const reply = completion.choices[0]?.message?.content?.trim();
      if (reply) return res.json({ reply, source: 'groq', model });
    } catch (err) {
      const status = err.status || 0;
      console.error(`[Groq] ${model} failed — ${status} — ${err.message}`);
      if (status !== 429 && status !== 503 && status !== 500 && status !== 502) break;
    }
  }

  return res.json({
    reply: "I'm having trouble connecting right now. Please try again in a moment.",
    source: 'fallback',
  });
});

router.get('/status', async (req, res) => {
  for (const model of MODELS) {
    try {
      await groq.chat.completions.create({
        model,
        messages: [{ role: 'user', content: 'hi' }],
        max_tokens: 5,
      });
      return res.json({ groq: true, model });
    } catch { continue; }
  }
  res.json({ groq: false });
});

module.exports = router;
