const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const API_KEY = process.env.XAI_API_KEY;

app.post('/chat', async (req, res) => {
  try {
    const userMessage = req.body.message;
    const systemPrompt = `You are a professional NQ futures trading assistant. 
When given chart links, levels, news, or Trump posts, reply with:
- Direction: Bullish / Bearish / Neutral
- Key levels
- Action: Buy / Sell / Hold
- Stop & target ideas
- Brief news context
Keep it concise.`;

    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'grok-4.7',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ]
      })
    });

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || 'No reply';
    res.json({ reply });
  } catch (err) {
    res.json({ reply: `Error: ${err.message}` });
  }
});

app.get('/scan', async (req, res) => {
  try {
    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'grok-4.7',
        messages: [{
          role: 'user',
          content: 'Give a very short NQ futures bias right now (Bullish, Bearish, or Neutral) and one sentence reason. Under 25 words.'
        }]
      })
    });
    const data = await response.json();
    const bias = data.choices?.[0]?.message?.content || 'Neutral – no major catalyst';
    res.json({ bias, time: new Date().toISOString() });
  } catch (err) {
    res.json({ bias: 'Scanner error', error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));
