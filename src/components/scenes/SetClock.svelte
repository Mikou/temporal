<script lang="ts">
  import Clock from '../clock/Clock.svelte'
  import { gameStore } from '../../stores/gameStore'
  import confetti from 'canvas-confetti'

  type TrainingMode = 'hours' | 'minutes' | 'both'
  let {
    trainingMode,
    labelMode,
    snapMinutes = 5,
  }: { trainingMode: TrainingMode; labelMode: TrainingMode; snapMinutes?: number } = $props()

  // Hours mode: minutes always 0 (practice pointing at the right hour)
  // Minutes mode: hour fixed at 12 (practice pointing at the right minute)
  // Both: fully random time
  function randomTime() {
    const h = Math.floor(Math.random() * 12) + 1
    const steps = Math.floor(60 / snapMinutes)
    const m = Math.floor(Math.random() * steps) * snapMinutes
    return {
      h: trainingMode === 'minutes' ? 12 : h,
      m: trainingMode === 'hours' ? 0 : m,
    }
  }

  let target = $state(randomTime())
  let questionKey = $state(0)
  let currentMinutes = $state(0)
  let feedback = $state<string | null>(null)
  let checked = $state(false)
  let checkBtnEl: HTMLButtonElement = $state()!

  const draggable = $derived(
    trainingMode === 'hours' ? 'hour' : trainingMode === 'minutes' ? 'minute' : 'both',
  )

  function formatTime(h: number, m: number): string {
    return `${h}:${m.toString().padStart(2, '0')}`
  }

  function isCorrect(currentMins: number): boolean {
    const targetTotal = target.h * 60 + target.m
    const diff = Math.abs(Math.round(currentMins) - targetTotal)
    const wrappedDiff = Math.min(diff % 720, 720 - (diff % 720))
    // Hours-only: generous tolerance (±14 min ≈ pointing at the right number)
    // Minutes / both: tight tolerance (±3 min)
    return wrappedDiff <= (trainingMode === 'hours' ? 14 : 3)
  }

  function checkAnswer() {
    if (isCorrect(currentMinutes)) {
      feedback = 'Correct!'
      gameStore.incrementScore()
      const rect = checkBtnEl.getBoundingClientRect()
      confetti({ particleCount: 120, spread: 70, origin: {
        x: (rect.left + rect.width / 2) / window.innerWidth,
        y: rect.top / window.innerHeight,
      } })
    } else {
      feedback = `Not quite — the answer was ${formatTime(target.h, target.m)}`
      gameStore.setFeedback(false, feedback)
    }
    checked = true
  }

  function nextQuestion() {
    target = randomTime()
    currentMinutes = 0
    questionKey += 1
    feedback = null
    checked = false
    gameStore.nextQuestion()
  }
</script>

<div class="scene">
  <p class="instruction">Set the clock to show</p>
  <div class="target-time">{formatTime(target.h, target.m)}</div>

  {#key questionKey}
    <Clock
      hours={0}
      minutes={0}
      {draggable}
      {labelMode}
      bind:rawTotalMinutes={currentMinutes}
      size={300}
    />
  {/key}

  {#if !checked}
    <button bind:this={checkBtnEl} onclick={checkAnswer}>Check</button>
  {:else}
    <p class="feedback" class:correct={feedback === 'Correct!'} class:wrong={feedback !== 'Correct!'}>{feedback}</p>
    <button onclick={nextQuestion}>Next</button>
  {/if}
</div>

<style>
  .scene {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    font-family: sans-serif;
    padding: 24px;
  }

  .instruction {
    color: #666;
    margin: 0;
    font-size: 16px;
  }

  .target-time {
    font-size: 72px;
    font-weight: bold;
    letter-spacing: 2px;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }

  button {
    padding: 12px 32px;
    font-size: 16px;
    border-radius: 8px;
    border: none;
    background: #1976d2;
    color: white;
    cursor: pointer;
  }

  button:hover {
    background: #1565c0;
  }

  .feedback {
    font-size: 18px;
    font-weight: 600;
    margin: 0;
  }

  .correct {
    color: #2e7d32;
  }

  .wrong {
    color: #c62828;
  }
</style>
