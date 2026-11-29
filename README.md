# Aeris Sky Homes

Aeris Sky Homes is a Next.js AI Studio Applet that delivers an immersive real-estate experience powered by Google's Gemini AI. Built with Next.js 15, React 19, Tailwind CSS v4, and Framer Motion.

<img width="1914" height="899" alt="image" src="https://github.com/user-attachments/assets/6a4c6440-07f7-4ed3-9e2f-aebfec06623a" />

## Tech Stack

- [Next.js 15](https://nextjs.org/) — App Router, React Server Components
- [React 19](https://react.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/) — animations
- [Google Gen AI SDK](https://github.com/googleapis/genai-typescript) (`@google/genai`) — Gemini AI
- [React Hook Form](https://react-hook-form.com/) + resolvers — form handling
- [Lucide React](https://lucide.dev/) — icons
- [TypeScript](https://www.typescriptlang.org/)
- [ESLint](https://eslint.org/) (flat config via `eslint.config.mjs`)

## Project Structure

```
aeris-sky-homes/
├── .vscode/                 # VS Code debug configuration (launch.json)
├── app/                     # Next.js App Router
│   └── page.tsx             # Root page — renders AerisExperience
├── components/              # React components (e.g. AerisExperience)
├── hooks/                   # Custom React hooks
├── lib/                     # Utility libraries (AI clients, helpers)
├── .env.example             # Example environment variables
├── next.config.ts           # Next.js configuration
├── tsconfig.json            # TypeScript configuration
├── eslint.config.mjs        # ESLint flat config
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20+
- A Google Gemini API key ([get one here](https://aistudio.google.com/apikey))

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd aeris-sky-homes

# Install dependencies
npm install

# Copy the example environment file
copy .env.example .env.local   # Windows (cmd)
# or
cp .env.example .env.local     # macOS / Linux
```

### Environment Variables

Create a `.env.local` file based on `.env.example`:

```env
# GEMINI_API_KEY: Required for Gemini AI API calls.
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"

# APP_URL: The URL where this applet is hosted.
APP_URL="http://localhost:3000"
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

### Other Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the application for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run clean` | Clean Next.js cache |

## VS Code Debugging

A `.vscode/launch.json` is included with configurations for debugging:

- **Next.js: debug server-side** — launches `next dev` with the Node.js debugger attached (breakpoints in server code/API routes).
- **Next.js: debug client-side (Chrome / Edge)** — launches the browser and attaches the debugger to the running dev server on `http://localhost:3000`.
- **Next.js: attach to client-side** — attaches to an already-running browser instance on port 9222.

Start the dev server (`npm run dev`), then press **F5** or select a configuration from the Run and Debug panel.

## License

Private — all rights reserved.
