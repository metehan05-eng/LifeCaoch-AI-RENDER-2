const axios = require('axios');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama3-70b-8192'; // or 'mixtral-8x7b-32768'

async function getAIResponse(userMessage, conversationHistory = []) {
  try {
    // Use provided conversation history or create minimal context
    const messages = conversationHistory.length > 0
      ? conversationHistory
      : [
          {
            role: 'system',
            content: "You are LifeCoach AI, a wise, calm, and supportive mentor. You help users reflect, grow, and move forward in life. You speak clearly, positively, and never judge. You can answer in any language the user uses."
          },
          { role: 'user', content: userMessage }
        ];

    const response = await axios.post(GROQ_API_URL, {
      model: MODEL,
      messages: messages
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30 seconds timeout
    });

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Error calling Groq API:', error.response ? error.response.data : error.message);
    throw new Error('Failed to get response from AI service.');
  }
}

module.exports = { getAIResponse };