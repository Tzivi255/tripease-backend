const express = require('express');
const Groq = require('groq-sdk'); // שינוי כאן
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// יצירת המופע של Groq במקום OpenAI
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY, // שם המפתח ב-.env
});

app.post('/generate-trip', async (req, res) => {
  const { destination, days, style } = req.body;
  console.log(`Received request: destination=${destination}, days=${days}, style=${style}`); // לוגינג לקבלת הנתונים
  

  try {
    const response = await groq.chat.completions.create({
      // מודל חינמי וחזק של Groq
      model: "llama-3.3-70b-versatile", 
      messages: [
        {
          role: "system",
          content: "You are a professional travel planner. Return a structured itinerary in JSON format."
        },
        {
          role: "user",
          content: `Create a ${days}-day trip to ${destination} with a ${style} style. 
                    Return a JSON object with EXACTLY this structure:
                    {
                      "title": "Trip to ${destination}",
                      "itinerary": [
                        { "day": 1, "activity": "Short description of the activity" }
                      ]
                    }`
        }
      ],
      response_format: { type: "json_object" }
    });

    res.json(JSON.parse(response.choices[0].message.content));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});