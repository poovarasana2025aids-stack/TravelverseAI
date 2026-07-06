const router = require('express').Router();
const Groq = require('groq-sdk');
const groq = new Groq({ apiKey: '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' });

router.post('/generate', async (req, res) => {
  const { budget, days, startDate, interests, travelType, transport, destination } = req.body;
  if (!budget || !days) return res.status(400).json({ error: 'budget and days required' });

  const prompt = `Create a detailed ${days}-day travel itinerary for ${destination || 'India'}.
Budget: ₹${budget} | Travel Type: ${travelType} | Transport: ${transport}
Interests: ${interests?.join(', ') || 'General'} | Start Date: ${startDate || 'Flexible'}

Provide:
1. Day-wise itinerary with morning/afternoon/evening activities
2. Specific hotel recommendations for each night
3. Restaurant suggestions for meals
4. Transportation details between locations
5. Cost breakdown (accommodation, food, transport, activities)
6. 3 alternative plans if bookings are unavailable
7. Weather advisory and packing tips

Use **bold** for key highlights. Be specific with place names, timings, and costs.`;

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: 'You are an expert Indian travel planner. Create detailed, practical, budget-aware itineraries.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 2048,
      temperature: 0.7,
    });
    const plan = completion.choices[0]?.message?.content?.trim();
    if (plan) return res.json({ plan });
    res.status(503).json({ error: 'AI unavailable' });
  } catch (err) {
    res.status(503).json({ error: err.message });
  }
});

module.exports = router;
