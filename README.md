# LifeCoach AI

A production-ready AI life coaching platform with persistent conversations, user accounts, and a premium user experience.

## Features

- **User Authentication**: Secure registration and login with JWT
- **Persistent Conversations**: Multiple chat threads with full message history
- **AI-Powered Coaching**: Groq's LLaMA 3 model for thoughtful, supportive responses
- **Modern UI**: Dark-themed, responsive two-column layout
- **Real-time Chat**: Instant responses with typing indicators
- **Conversation Management**: Create, select, and manage multiple conversations
- **Production-Ready**: MongoDB database, secure authentication, error handling

## Tech Stack

- **Frontend**: HTML5, TailwindCSS, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens) with bcrypt
- **AI**: Groq API (LLaMA 3 70B model)
- **Deployment**: Render (Node.js + MongoDB)

## Project Structure

```
/frontend
  login.html       # Authentication page
  dashboard.html   # Main chat interface
  auth.js          # Login/register functionality
  dashboard.js     # Chat and conversation management
  style.css        # Custom styles

/backend
  models/
    User.js        # User data model
    Conversation.js # Conversation data model
    Message.js     # Message data model
  middleware/
    auth.js        # JWT authentication middleware
  routes/
    auth.js        # Authentication endpoints
    conversations.js # Conversation CRUD
    messages.js    # Message handling
  services/
    groq.js        # AI service integration
  server.js        # Express server setup
  .env.example     # Environment variables template
  package.json     # Backend dependencies
```

## Setup and Installation

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance like MongoDB Atlas)
- npm or yarn
- Groq API key (from [Groq Console](https://console.groq.com/))

### Local Development

1. **Clone or download the project**

2. **Database Setup**:
   - Install MongoDB locally or create a MongoDB Atlas cluster
   - Get your connection string

3. **Backend Setup**:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your values:
   # MONGODB_URI=mongodb://localhost:27017/lifecoach-ai
   # JWT_SECRET=your_super_secret_jwt_key
   # GROQ_API_KEY=your_groq_api_key
   npm start
   ```
   The server will run on `http://localhost:3000`

4. **Frontend**:
   - Open `http://localhost:3000` in your browser
   - Start with login.html for authentication

### Running in Development Mode

For backend development with auto-restart:
```bash
cd backend
npm run dev
```

## Deployment on Render

1. **Create a Render Account**: Sign up at [render.com](https://render.com)

2. **Database**: Create a MongoDB Atlas cluster and get connection string

3. **Connect Repository**: Link your GitHub repository

4. **Create Web Service**:
   - **Runtime**: Node.js
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Root Directory**: `backend`

5. **Environment Variables**:
   - `MONGODB_URI`: Your MongoDB connection string
   - `JWT_SECRET`: Secure random string for JWT signing
   - `GROQ_API_KEY`: Your Groq API key
   - `PORT`: (Optional, Render sets automatically)

6. **Deploy**: Render will build and deploy your app

Your LifeCoach AI will be live at the provided Render URL!

## API Documentation

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile (requires auth)

### Conversations
- `GET /api/conversations` - List user's conversations (requires auth)
- `POST /api/conversations` - Create new conversation (requires auth)
- `GET /api/conversations/:id` - Get conversation with messages (requires auth)
- `PUT /api/conversations/:id` - Update conversation title (requires auth)
- `DELETE /api/conversations/:id` - Delete conversation (requires auth)

### Messages
- `POST /api/messages/:conversationId` - Send message and get AI response (requires auth)

## Data Models

### User
```javascript
{
  email: String (unique),
  password_hash: String,
  created_at: Date
}
```

### Conversation
```javascript
{
  user_id: ObjectId (ref: User),
  title: String,
  created_at: Date,
  updated_at: Date
}
```

### Message
```javascript
{
  conversation_id: ObjectId (ref: Conversation),
  role: 'user' | 'assistant',
  content: String,
  timestamp: Date
}
```

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Protected API routes
- Input validation and sanitization
- Environment variable configuration
- No hardcoded secrets

## AI Personality

LifeCoach AI is designed to be:
- **Calm and supportive**: Never aggressive or robotic
- **Reflective**: Encourages self-reflection
- **Thoughtful**: Provides meaningful insights
- **Non-judgmental**: Creates safe space for sharing
- **Multilingual**: Responds in user's language

## Contributing

Feel free to fork and improve LifeCoach AI!

## License

MIT License# LifeCaoch-AI-RENDER-2
