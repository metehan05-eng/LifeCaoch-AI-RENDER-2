const express = require('express');
const router = express.Router();
const { getAIResponse } = require('../services/groq');

// POST /api/chat
router.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({ error: 'Message is required and must be a non-empty string.' });
    }

    const response = await getAIResponse(message.trim());
    res.json({ response });
  } catch (error) {
    console.error('Error in chat endpoint:', error);
    res.status(500).json({ error: 'Internal server error. Please try again later.' });
  }
});

module.exports = router;