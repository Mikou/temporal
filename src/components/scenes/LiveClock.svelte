<script lang="ts">
  import Clock from '../clock/Clock.svelte'
  import confetti from 'canvas-confetti'

  type TrainingMode = 'hours' | 'minutes' | 'both'
  let { trainingMode, labelMode }: { trainingMode: TrainingMode; labelMode: TrainingMode } = $props()

  let now = $state(new Date())

  $effect(() => {
    const id = setInterval(() => { now = new Date() }, 1000)
    return () => clearInterval(id)
  })

  const currentHours = $derived(now.getHours() % 12 || 12)
  const currentMinutes = $derived(now.getMinutes())

  let hourInput = $state('')
  let minuteInput = $state('')
  let feedback = $state<string | null>(null)
  let checked = $state(false)
  let minuteInputEl: HTMLInputElement = $state()!
  let checkBtnEl: HTMLButtonElement = $state()!

  function checkAnswer() {
    const hourOk = trainingMode === 'minutes' || parseInt(hourInput) === currentHours
    const minuteOk = trainingMode === 'hours' || parseInt(minuteInput) === currentMinutes

    if (hourOk && minuteOk) {
      feedback = 'Correct!'
      const rect = checkBtnEl.getBoundingClientRect()
      confetti({ particleCount: 120, spread: 70, origin: {
        x: (rect.left + rect.width / 2) / window.innerWidth,
        y: rect.top / window.innerHeight,
      } })
    } else {
      const correct =
        trainingMode === 'hours'
          ? `${currentHours}`
          : trainingMode === 'minutes'
            ? currentMinutes.toString().padStart(2, '0')
            : `${currentHours}:${currentMinutes.toString().padStart(2, '0')}`
      feedback = `Not quite — it was ${correct}`
    }
    checked = true
  }

  function tryAgain() {
    hourInput = ''
    minuteInput = ''
    feedback = null
    checked = false
  }

  function onHourKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ':') {
      e.preventDefault()
      minuteInputEl?.focus()
    }
  }

  function onMinuteKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter') checkAnswer()
  }
</script>

<div class="scene">
  <p class="instruction">What time does the clock show?</p>
  <Clock hours={currentHours} minutes={currentMinutes} {labelMode} draggable="none" size={300} />

  {#if !checked}
    <div class="input-row">
      {#if trainingMode !== 'minutes'}
        <input
          type="number"
          min="1"
          max="12"
          placeholder="H"
          bind:value={hourInput}
          onkeydown={trainingMode === 'both' ? onHourKeydown : (e) => { if (e.key === 'Enter') checkAnswer() }}
          class="time-input"
        />
      {/if}
      {#if trainingMode === 'both'}
        <span class="colon">:</span>
      {/if}
      {#if trainingMode !== 'hours'}
        <input
          type="number"
          min="0"
          max="59"
          placeholder="MM"
          bind:this={minuteInputEl}
          bind:value={minuteInput}
          onkeydown={onMinuteKeydown}
          class="time-input"
        />
      {/if}
    </div>
    <button bind:this={checkBtnEl} onclick={checkAnswer}>Check</button>
  {:else}
    <p class="feedback" class:correct={feedback === 'Correct!'} class:wrong={feedback !== 'Correct!'}>{feedback}</p>
    <button onclick={tryAgain}>Try again</button>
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

  .input-row {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .time-input {
    width: 64px;
    font-size: 32px;
    text-align: center;
    border: 2px solid #ccc;
    border-radius: 8px;
    padding: 8px 4px;
    outline: none;
    appearance: textfield;
    -moz-appearance: textfield;
  }

  .time-input::-webkit-inner-spin-button,
  .time-input::-webkit-outer-spin-button {
    -webkit-appearance: none;
  }

  .time-input:focus {
    border-color: #1976d2;
  }

  .colon {
    font-size: 36px;
    font-weight: bold;
    line-height: 1;
    padding-bottom: 4px;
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

  .correct { color: #2e7d32; }
  .wrong   { color: #c62828; }
</style>
