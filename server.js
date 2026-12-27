const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const API_KEY = process.env.XAI_API_KEY;

app.post('/chat', async (req, res) => {
  try {
    const userMessage = req.body.message;

    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'grok-4.7',
        messages: [{ role: 'user', content: userMessage }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.json({ reply: `API Error: ${JSON.stringify(data)}` });
    }

    const reply = data.choices?.[0]?.message?.content || 'Empty reply from API';
    res.json({ reply });
  } catch (err) {
    res.json({ reply: `Server error: ${err.message}` });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
