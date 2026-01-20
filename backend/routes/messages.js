const express = require('express');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { getAIResponse } = require('../services/groq');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Send a message in a conversation
router.post('/:conversationId', async (req, res) => {
  try {
    const { content } = req.body;
    const { conversationId } = req.params;

    if (!content || content.trim() === '') {
      return res.status(400).json({ error: 'Message content is required.' });
    }

    // Verify conversation belongs to user
    const conversation = await Conversation.findOne({
      _id: conversationId,
      user_id: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }

    // Save user message
    const userMessage = new Message({
      conversation_id: conversationId,
      role: 'user',
      content: content.trim()
    });

    await userMessage.save();

    // Get conversation history for context (last 20 messages)
    const messages = await Message.find({ conversation_id: conversationId })
      .sort({ timestamp: -1 })
      .limit(20)
      .sort({ timestamp: 1 });

    // Prepare messages for AI (include system prompt)
    const aiMessages = [
      {
        role: 'system',
        content: "You are LifeCoach AI, a wise, calm, and supportive mentor. You help users reflect, grow, and move forward in life. You speak clearly, positively, and never judge. You can answer in any language the user uses."
      },
      ...messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }))
    ];

    // Get AI response
    const aiResponse = await getAIResponse(content.trim(), aiMessages);

    // Save AI message
    const aiMessage = new Message({
      conversation_id: conversationId,
      role: 'assistant',
      content: aiResponse
    });

    await aiMessage.save();

    // Update conversation timestamp
    await Conversation.findByIdAndUpdate(conversationId, { updated_at: new Date() });

    res.json({
      userMessage: {
        _id: userMessage._id,
        role: userMessage.role,
        content: userMessage.content,
        timestamp: userMessage.timestamp
      },
      aiMessage: {
        _id: aiMessage._id,
        role: aiMessage.role,
        content: aiMessage.content,
        timestamp: aiMessage.timestamp
      }
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;