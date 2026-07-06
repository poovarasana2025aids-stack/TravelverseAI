const router = require('express').Router();
const Groq = require('groq-sdk');
const groq = new Groq({ apiKey: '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' });

router.post('/analyze', async (req, res) => {
  const { destination, monthlyData } = req.body;
  if (!destination) return res.status(400).json({ error: 'destination required' });

  const prompt = `Analyze crowd patterns for ${destination} based on monthly crowd index data:
${JSON.stringify(monthlyData, null, 2)}

Provide:
1. Peak and off-peak season analysis
2. Best months to visit with reasons
3. Crowd management recommendations for authorities
4. Visitor experience tips for tourists
5. Alternative nearby destinations during peak months
6. Impact of festivals and holidays on crowd levels

Use **bold** for key insights.`;

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: 'You are a tourism crowd management expert for the Ministry of Tourism India.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 1024,
      temperature: 0.6,
    });
    const insight = completion.choices[0]?.message?.content?.trim();
    if (insight) return res.json({ insight });
    res.status(503).json({ error: 'AI unavailable' });
  } catch (err) {
    res.status(503).json({ error: err.message });
  }
});

module.exports = router;
