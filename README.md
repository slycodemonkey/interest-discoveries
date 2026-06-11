# AI Conversation Game with HeyGen Avatar Integration

An interactive conversation game featuring realistic AI avatars powered by HeyGen and dynamic engagement tracking.

## Features

- **Realistic AI Avatars**: Photorealistic human avatars that respond with appropriate emotions and body language using HeyGen
- **Dynamic Engagement**: Real-time tracking of conversation engagement levels
- **Multiple Game Modes**: Speed dating and interest discovery scenarios
- **Achievement System**: Unlock achievements based on conversation skills
- **Interest Discovery**: Learn about the AI's hidden interests and passions

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

\`\`\`env
# Required for AI chat functionality
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Required for realistic avatar video generation
HEYGEN_API_KEY=your_heygen_api_key_here

# Optional: OpenAI API key (if using OpenAI models)
OPENAI_API_KEY=your_openai_api_key_here
\`\`\`

## API Keys Setup

### HeyGen
1. Sign up at [HeyGen](https://heygen.com)
2. Navigate to your API settings
3. Generate a new API key
4. Add it to your environment variables as `HEYGEN_API_KEY`

### Anthropic
1. Sign up at [Anthropic](https://console.anthropic.com)
2. Generate an API key
3. Add it as `ANTHROPIC_API_KEY`

## How It Works

### Avatar System
The game uses HeyGen to generate realistic avatar videos that:
- Respond to conversation engagement levels with appropriate body language
- Display emotions based on the AI's mood (shy, neutral, interested, excited)
- Generate videos dynamically for each AI response
- Support real-time streaming avatar interactions

### Engagement Mechanics
- **High Engagement (80%+)**: Enthusiastic avatar behavior, animated gestures
- **Medium Engagement (40-80%)**: Neutral to engaged expressions
- **Low Engagement (<40%)**: Shy, reserved behavior with minimal animation

### Game Modes
1. **Speed Dating**: Keep your date engaged to win their heart
2. **Interest Discovery**: Patiently discover hidden interests and passions

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up your environment variables (see above)
4. Run the development server: `npm run dev`
5. Open [http://localhost:3000](http://localhost:3000)

## Technical Architecture

- **Frontend**: Next.js 14 with React 19
- **Avatar Generation**: HeyGen API for realistic human avatars
- **AI Chat**: Anthropic Claude for conversation intelligence
- **Styling**: Tailwind CSS with custom design tokens
- **UI Components**: Radix UI primitives with shadcn/ui

## Development

The application is structured with:
- `/app/api/heygen/` - HeyGen integration endpoints
- `/components/heygen-avatar.tsx` - Main avatar component
- `/components/chat-interface.tsx` - Chat UI with engagement tracking
- `/lib/game-logic.ts` - Core game mechanics and scoring

## Deployment

Deploy to Vercel with one click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-repo/conversation-game)

Make sure to add all environment variables in your Vercel project settings.
