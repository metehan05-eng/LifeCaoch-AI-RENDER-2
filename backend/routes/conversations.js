const express = require('express');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Get all conversations for the user
router.get('/', async (req, res) => {
  try {
    const conversations = await Conversation.find({ user_id: req.user._id })
      .sort({ updated_at: -1 })
      .select('_id title created_at updated_at');

    res.json({ conversations });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// Create a new conversation
router.post('/', async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Conversation title is required.' });
    }

    const conversation = new Conversation({
      user_id: req.user._id,
      title: title.trim()
    });

    await conversation.save();

    res.status(201).json({
      conversation: {
        _id: conversation._id,
        title: conversation.title,
        created_at: conversation.created_at,
        updated_at: conversation.updated_at
      }
    });
  } catch (error) {
    console.error('Error creating conversation:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// Get a specific conversation with messages
router.get('/:id', async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      user_id: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }

    const messages = await Message.find({ conversation_id: req.params.id })
      .sort({ timestamp: 1 })
      .select('role content timestamp');

    res.json({
      conversation: {
        _id: conversation._id,
        title: conversation.title,
        created_at: conversation.created_at,
        updated_at: conversation.updated_at
      },
      messages
    });
  } catch (error) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// Update conversation title
router.put('/:id', async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Conversation title is required.' });
    }

    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user._id },
      { title: title.trim() },
      { new: true }
    );

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }

    res.json({
      conversation: {
        _id: conversation._id,
        title: conversation.title,
        updated_at: conversation.updated_at
      }
    });
  } catch (error) {
    console.error('Error updating conversation:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// Delete a conversation
router.delete('/:id', async (req, res) => {
  try {
    const conversation = await Conversation.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }

    // Delete all messages in the conversation
    await Message.deleteMany({ conversation_id: req.params.id });

    res.json({ message: 'Conversation deleted successfully.' });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;