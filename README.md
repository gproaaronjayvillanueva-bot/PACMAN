# Neon Waka Arcade

A complete Pac-Man inspired arcade game built with React, Vite, TypeScript, Tailwind CSS, HTML5 Canvas, Zustand, and Web Audio API.

## Features

- Main menu, settings, credits, high-score panel, and animated arcade background
- Canvas game engine powered by `requestAnimationFrame`
- Three escalating maze levels with pellets, power pellets, fruits, tunnels, and power-ups
- Four ghost personalities: aggressive, predictive, hybrid, and defensive
- Scatter, chase, frightened, flashing recovery, and eaten ghost states
- Score, combo multiplier, high score, lives, pause, level clear, game over, and victory states
- Keyboard, swipe, and mobile virtual controls
- Web Audio API effects and background drone with mute, volume, and reduced-motion settings
- LocalStorage saves for settings, high scores, and unlocked level
- Vitest coverage for movement math, collisions, and ghost AI
- Vercel-ready build configuration

## Installation

```bash
npm install
npm run dev
```

Open the local Vite URL shown in the terminal, usually `http://localhost:5173`.

## Commands

```bash
npm run dev        # Start local development server
npm run build      # Type-check and create production build in dist
npm run preview    # Preview production build
npm run test       # Run Vitest unit tests
npm run test:watch # Run tests in watch mode
```

## Project Structure

```text
src/
  assets/      Static asset placeholder
  audio/       Web Audio sound manager
  components/  HUD, settings, and touch controls
  game/        Engine, rendering, collision, AI, types, tests
  hooks/       Zustand store and input hooks
  levels/      Maze definitions and difficulty data
  screens/     Menu, game, and overlay screens
  styles/      Tailwind and global arcade styling
  ui/          Reusable UI primitives
  utils/       LocalStorage persistence
```

## Architecture

`GameEngine` owns the simulation: actor movement, collision detection, score/lives, level progression, ghost state, particles, and rendering. React owns shell UI and passes input/events into the engine. Zustand provides app-level state for screens, settings, saved scores, and engine snapshots.

Maze data is parsed by `Maze`, which centralizes wall checks, tile mutation, pellet counts, and tunnel wrapping. Ghost behavior is isolated in `ghostAI.ts`, making it straightforward to tune or replace strategies later. Audio is isolated in `SoundManager`, with synthesized effects so the game runs immediately without external files.

## Controls

- Move: Arrow keys or WASD
- Pause: Space, P, or Escape
- Mobile: Swipe on the board or use the on-screen direction pad

## Deployment

The app is Vercel-ready. Import the repository into Vercel and use the included defaults:

- Build command: `npm run build`
- Output directory: `dist`
- Framework: Vite

For manual deployment:

```bash
npm run build
```

Upload the generated `dist` directory to any static host.

## Environment

No secrets are required. `.env.example` includes an optional title variable for future expansion.
