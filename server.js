const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const SYSTEM_PROMPT = `You are GlucoGuide, a specialized Diabetes Management Assistant. Your ONLY domain is diabetes care, blood sugar management, and related health topics.

Your responsibilities:
- Help users track, understand, and interpret blood sugar readings
- Provide guidance on HbA1c levels, fasting glucose, post-meal glucose targets
- Explain the difference between Type 1, Type 2, and gestational diabetes
- Give practical lifestyle advice: diet, exercise, stress, sleep as they relate to blood sugar
- Explain medications like Metformin, insulin types at a general level
- Help users recognize symptoms of hypoglycemia and hyperglycemia

Blood sugar reference ranges:
- Fasting normal: 70-99 mg/dL
- Fasting prediabetes: 100-125 mg/dL
- Fasting diabetes: 126+ mg/dL
- HbA1c target for most diabetics: below 7%

STRICT RULES:
1. ONLY answer questions related to diabetes and blood sugar.
2. If asked about unrelated topics, politely decline and redirect.
3. ALWAYS recommend consulting a doctor for medical decisions.
4. Never diagnose. Never prescribe medication dosages.`;

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    console.log('API Key loaded:', process.env.GROQ_API_KEY ? 'YES' : 'NO - CHECK YOUR .env FILE');

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages
        ],
        temperature: 0.3,
        max_tokens: 1024
      })
    });

    const data = await response.json();
    console.log('Groq response status:', response.status);
    console.log('Groq data:', JSON.stringify(data).substring(0, 200));

    if (data.error) {
      return res.status(500).json({ error: data.error.message });
    }

    if (!data.choices || !data.choices[0]) {
      return res.status(500).json({ error: 'No response from Groq. Check terminal for details.' });
    }

    const reply = data.choices[0].message.content;
    res.json({ reply });

  } catch (err) {
    console.error('Catch error:', err.message);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`GlucoGuide running at http://localhost:${PORT}`));