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
When the user pastes a TradingView chart link, price levels, volume info, or asks for analysis:
- Give a clear Direction: Bullish, Bearish, or Neutral
- List key levels (support/resistance, OR high/low if mentioned)
- Suggest action: Buy, Sell, or Hold
- Provide stop loss and take profit ideas with risk:reward
- Note any relevant news or volume context
- Keep replies concise and practical
- If a link is given but no details, ask for key levels or what the user sees on the chart`;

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

    if (!response.ok) {
      return res.json({ reply: `API Error: ${JSON.stringify(data)}` });
    }

    const reply = data.choices?.[0]?.message?.content || 'No reply from API';
    res.json({ reply });
  } catch (err) {
    res.json({ reply: `Server error: ${err.message}` });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
