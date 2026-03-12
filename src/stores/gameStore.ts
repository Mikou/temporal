import { writable, type Writable } from 'svelte/store';

// Define the shape of your game state
interface GameState {
  score: number;
  currentMode: 'minutes' | 'hours' | 'full' | 'drag-minutes' | 'drag-hours' | 'drag-clock';
  currentQuestion: number;
  totalQuestions: number;
  isGameOver: boolean;
  feedback: { isCorrect: boolean; message: string } | null;
}

// Create a custom store with methods
function createGameStore() {
  const { subscribe, set, update }: Writable<GameState> = writable({
    score: 0,
    currentMode: 'minutes',
    currentQuestion: 1,
    totalQuestions: 10,
    isGameOver: false,
    feedback: null,
  });

  return {
    subscribe,
    // Reset the game state
    reset: () => set({
      score: 0,
      currentMode: 'minutes',
      currentQuestion: 1,
      totalQuestions: 10,
      isGameOver: false,
      feedback: null,
    }),
    // Increment the score
    incrementScore: () => update(state => ({
      ...state,
      score: state.score + 1,
      feedback: { isCorrect: true, message: 'Correct!' },
    })),
    // Go to the next question
    nextQuestion: () => update(state => {
      const nextQuestion = state.currentQuestion + 1;
      if (nextQuestion > state.totalQuestions) {
        return { ...state, isGameOver: true };
      }
      return {
        ...state,
        currentQuestion: nextQuestion,
        feedback: null,
      };
    }),
    // Set feedback for wrong answers
    setFeedback: (isCorrect: boolean, message: string) => update(state => ({
      ...state,
      feedback: { isCorrect, message },
    })),
    // Change the game mode
    setMode: (mode: GameState['currentMode']) => update(state => ({
      ...state,
      currentMode: mode,
      currentQuestion: 1,
      isGameOver: false,
    })),
  };
}

// Create and export the store
export const gameStore = createGameStore();
