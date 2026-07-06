const router = require('express').Router();
const Groq = require('groq-sdk');
const groq = new Groq({ apiKey: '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' });

const SYSTEM = `You are a Senior Tourism Intelligence Analyst for the Ministry of Tourism.
Analyze the provided tourism data and return structured, professional insights with:
- Clear executive summary
- Key patterns and anomalies  
- Specific strategic recommendations
- Quantified projections where possible
Use **bold** for key terms. Be concise but comprehensive.`;

async function callAI(prompt) {
  try {
    const res = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: prompt }],
      max_tokens: 1024, temperature: 0.6,
    });
    return res.choices[0].message.content;
  } catch (e) {
    console.warn('Groq analyze error:', e.message);
    return null;
  }
}

// POST /api/analyze/tourist-flow
router.post('/tourist-flow', async (req, res) => {
  const { data = [] } = req.body;
  try {
    const prompt = `Analyze this tourist arrival dataset and provide insights:\n${JSON.stringify(data.slice(0,15), null, 2)}\n\nProvide: trend summary, top performers, seasonal patterns, and 3 strategic recommendations.`;
    const insight = await callAI(prompt);
    if (insight) return res.json({ insight });
    res.status(503).json({ error: 'AI unavailable' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/analyze/demand-forecast
router.post('/demand-forecast', async (req, res) => {
  const { destination, monthlyData = [] } = req.body;
  try {
    const prompt = `Forecast tourism demand for ${destination} based on monthly data:\n${JSON.stringify(monthlyData, null, 2)}\n\nProvide: peak season analysis, off-season opportunities, demand forecast for next 12 months, and 4 actionable recommendations.`;
    const insight = await callAI(prompt);
    if (insight) return res.json({ insight });
    res.status(503).json({ error: 'AI unavailable' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
