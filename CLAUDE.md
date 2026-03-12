# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run preview      # Preview production build
npm run check        # Type-check with svelte-check
npm run check:watch  # Watch mode type checking
npm run lint         # Check formatting with Prettier
npm run format       # Auto-format with Prettier
```

No test runner is configured.

## Architecture

Svelte 5 / SvelteKit single-page app for teaching analog clock reading. No backend.

**Data flow:**
- `+page.svelte` owns the `labelMode` toggle state ("hours" | "minutes" | "both") and passes it down
- `MinutesMode.svelte` (game scene) generates a random time, renders `Clock.svelte`, and validates user input against `gameStore`
- `gameStore.ts` (Svelte writable store) holds all quiz state: `score`, `currentQuestion`, `totalQuestions`, `isGameOver`, `feedback`, `currentMode`

**Clock.svelte** is the core interactive component — an SVG analog clock (600×600 viewBox, sized via CSS) with:
- Draggable minute hand handle using pointer events
- Conditional hour/minute labels based on `labelMode` prop
- Reactive angle calculations from `hours`/`minutes` props

**Game modes** defined in the store: `'minutes' | 'hours' | 'full' | 'drag-minutes' | 'drag-hours' | 'drag-clock'` (only minutes quiz is wired up in the UI currently).

## Code Style

- Prettier: tabs, single quotes, no trailing commas, 100-char line width
- TypeScript strict mode enabled
