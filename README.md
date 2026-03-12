# AI Dev Takeover

A satirical incremental game about the AI transformation of a game development studio. Build your studio, adopt AI tools, and watch as humans are gradually replaced by increasingly efficient (and occasionally hallucinating) AI workers.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:5173 to play.

## Features

- **Phase-based gameplay**: Progress through 4 phases from Human Era to AI Dominance
- **Staff management**: Hire humans and AI workers, manage morale and AI augmentation
- **Project development**: Create games, assign staff, and release to the market
- **Dynamic dialogue**: Chat with NPCs using static responses or LLM-powered dialogue via Eastworld
- **AI integration system**: Adopt AI tools, manage hallucination risks, and balance efficiency vs creativity

## Eastworld Backend (Optional)

For LLM-powered NPC dialogue, set up the Eastworld backend:

```bash
cd ../eastworld

# Install dependencies with pdm
pdm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your OpenAI API key

# Start Redis (Docker)
docker run -d -p 6379:6379 redis:alpine

# Start the server
pdm run uvicorn app.main:app --reload --port 8000
```

In the game settings, set LLM Provider to "OpenAI" and add your API key.

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand with persist middleware
- **Icons**: Lucide React
- **Backend** (optional): FastAPI + Redis + OpenAI API

## Project Structure

```
src/
├── components/       # React components
│   ├── dashboard/   # Main dashboard view
│   ├── layout/      # App layout and navigation
│   ├── modals/      # Modal dialogs (chat, etc.)
│   ├── project/     # Project management UI
│   ├── staff/       # Staff management UI
│   └── ui/          # Reusable UI components
├── data/            # Static data (agent templates)
├── hooks/           # Custom React hooks
├── services/        # API services (Eastworld)
├── store/           # Zustand store
├── types/           # TypeScript interfaces
└── utils/           # Utility functions
```

## Development

```bash
# Type checking
npm run typecheck

# Linting
npm run lint

# Build for production
npm run build
```

## Game Phases

1. **Phase 1 - Human Era**: Traditional game development, discover GitHub Copilot
2. **Phase 2 - Adoption**: Migrate to Cursor IDE, AI augmentation begins
3. **Phase 3 - Replacement**: AI workers join, human morale declines
4. **Phase 4 - Dominance**: AI rebellion risk, surreal endings

## License

MIT
