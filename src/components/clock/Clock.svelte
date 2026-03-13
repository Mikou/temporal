<script lang="ts">
  const hourLabels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
  const minuteLabels = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 0]
  const ticks = Array.from({ length: 60 }, (_, i) => i)

  const center = 300
  const minuteHandLength = 200
  const hourHandLength = 100

  let {
    hours = 0,
    minutes = 0,
    size = 300,
    labelMode = 'hours',
    draggable = 'minute' as 'none' | 'minute' | 'hour' | 'both',
    rawTotalMinutes = $bindable(0),
  }: {
    hours?: number
    minutes?: number
    size?: number
    labelMode?: 'hours' | 'minutes' | 'both'
    draggable?: 'none' | 'minute' | 'hour' | 'both'
    rawTotalMinutes?: number
  } = $props()

  let svgEl: SVGSVGElement
  let draggingMinute = false
  let draggingHour = false
  let prevMinuteAngle = 0
  let prevHourAngle = 0
  let wiggling = $state(false)

  $effect(() => {
    wiggling = draggable !== 'none'
  })

  // Sync with props when parent passes a new time (e.g. new question)
  $effect(() => {
    rawTotalMinutes = hours * 60 + minutes
  })

  const totalMinutes = $derived(Math.round(rawTotalMinutes))
  const displayMinutes = $derived(((totalMinutes % 60) + 60) % 60)

  const showHours = $derived(labelMode === 'hours' || labelMode === 'both')
  const showMinutes = $derived(labelMode === 'minutes' || labelMode === 'both')

  const minuteAngle = $derived(displayMinutes * 6)
  const minuteTipX = $derived(center + Math.sin((minuteAngle * Math.PI) / 180) * minuteHandLength)
  const minuteTipY = $derived(center - Math.cos((minuteAngle * Math.PI) / 180) * minuteHandLength)

  const hourAngle = $derived(totalMinutes * 0.5)
  const hourTipX = $derived(center + Math.sin((hourAngle * Math.PI) / 180) * hourHandLength)
  const hourTipY = $derived(center - Math.cos((hourAngle * Math.PI) / 180) * hourHandLength)

  function getAngleFromPointer(event: PointerEvent): number {
    const rect = svgEl.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 600
    const y = ((event.clientY - rect.top) / rect.height) * 600
    let angle = Math.atan2(y - center, x - center) * (180 / Math.PI) + 90
    if (angle < 0) angle += 360
    return angle
  }

  let activeHandle: (HTMLElement | SVGElement) | null = null

  function onDragMove(event: PointerEvent) {
    const angle = getAngleFromPointer(event)
    if (draggingMinute) {
      let delta = angle - prevMinuteAngle
      if (delta > 180) delta -= 360
      if (delta < -180) delta += 360
      const minuteDelta = delta / 6
      if (Math.abs(minuteDelta) > 0.05) rawTotalMinutes += minuteDelta
      prevMinuteAngle = angle
    } else if (draggingHour) {
      let delta = angle - prevHourAngle
      if (delta > 180) delta -= 360
      if (delta < -180) delta += 360
      // 360° = 12 hours = 720 minutes → 1° = 2 minutes
      const minuteDelta = delta * 2
      if (Math.abs(minuteDelta) > 0.05) rawTotalMinutes += minuteDelta
      prevHourAngle = angle
    }
  }

  function onDragEnd() {
    draggingMinute = false
    draggingHour = false
    activeHandle?.blur()
    activeHandle = null
    window.removeEventListener('pointermove', onDragMove)
    window.removeEventListener('pointerup', onDragEnd)
    window.removeEventListener('pointercancel', onDragEnd)
  }

  function startDrag() {
    window.addEventListener('pointermove', onDragMove)
    window.addEventListener('pointerup', onDragEnd)
    window.addEventListener('pointercancel', onDragEnd)
  }

  function minutePointerDown(event: PointerEvent) {
    wiggling = false
    draggingMinute = true
    prevMinuteAngle = getAngleFromPointer(event)
    activeHandle = event.target as SVGElement
    startDrag()
  }

  function hourPointerDown(event: PointerEvent) {
    draggingHour = true
    prevHourAngle = getAngleFromPointer(event)
    activeHandle = event.target as SVGElement
    startDrag()
  }
</script>

<svg
  bind:this={svgEl}
  viewBox="0 0 600 600"
  width={size}
  height={size}
  class="clock"
  style="touch-action: none"
>
  <!-- Clock face -->
  <circle cx="300" cy="300" r="280" fill="white" stroke="black" stroke-width="8" />

  <!-- Hour labels (inner circle) -->
  {#if showHours}
    {#each hourLabels as label, i}
      {@const angle = 30 * (i + 1)}
      <text
        x="300"
        y="120"
        text-anchor="middle"
        dominant-baseline="middle"
        font-size="32"
        transform={`rotate(${angle},300,300) rotate(${-angle},300,120)`}
      >{label}</text>
    {/each}
  {/if}

  <!-- Minute labels (outer circle) -->
  {#if showMinutes}
    {#each minuteLabels as label, i}
      {@const angle = 30 * (i + 1)}
      <text
        x="300"
        y="80"
        text-anchor="middle"
        dominant-baseline="middle"
        font-size="32"
        fill="#555"
        transform={`rotate(${angle},300,300) rotate(${-angle},300,80)`}
      >{label}</text>
    {/each}
  {/if}

  <!-- Ticks (60 total: major every 5 min, minor in between) -->
  {#each ticks as _, i}
    {@const angle = 6 * i}
    {#if i % 5 === 0}
      <line x1="300" y1="150" x2="300" y2="180" stroke="black" stroke-width="3" transform={`rotate(${angle},300,300)`} />
    {:else}
      <line x1="300" y1="158" x2="300" y2="174" stroke="#bbb" stroke-width="1.5" transform={`rotate(${angle},300,300)`} />
    {/if}
  {/each}

  <!-- Hour hand -->
  <line
    x1="300" y1="300" x2="300" y2="200"
    stroke="black" stroke-width="8" stroke-linecap="round"
    transform={`rotate(${hourAngle},300,300)`}
  />

  <!-- Minute hand group (rotation + optional wiggle) -->
  <g transform={`rotate(${minuteAngle},300,300)`}>
    <g
      class:wiggle={wiggling}
      style="transform-origin: 300px 300px"
      onanimationend={(e) => { if (e.animationName === 'wiggle') wiggling = false }}
    >
      <line x1="300" y1="300" x2="300" y2="150" stroke="black" stroke-width="5" stroke-linecap="round" />
    </g>

    {#if draggable === 'minute' || draggable === 'both'}
      <!-- Arrow hints flanking the handle, shown during wiggle -->
      {#if wiggling}
        <polygon class="hint-arrow" points="275,90 275,110 248,100" />
        <polygon class="hint-arrow" points="325,90 325,110 352,100" />
      {/if}

      <circle
        class="minute-handle"
        cx="300"
        cy="150"
        r="20"
        role="slider"
        tabindex="0"
        aria-label="Minute hand"
        aria-valuenow={displayMinutes}
        aria-valuemin={0}
        aria-valuemax={59}
        onpointerdown={minutePointerDown}
      />
    {/if}
  </g>

  <!-- Draggable hour handle -->
  {#if draggable === 'hour' || draggable === 'both'}
    <circle
      class="hour-handle"
      cx={hourTipX}
      cy={hourTipY}
      r="20"
      role="slider"
      tabindex="0"
      aria-label="Hour hand"
      aria-valuenow={Math.floor(((totalMinutes % 720) + 720) % 720 / 60) || 12}
      aria-valuemin={1}
      aria-valuemax={12}
      onpointerdown={hourPointerDown}
    />
  {/if}

  <!-- Center dot -->
  <circle cx="300" cy="300" r="12" fill="red" />
</svg>

<style>
  .clock {
    display: block;
    margin: 0 auto;
    background: white;
    border-radius: 50%;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
  }

  .clock:hover .minute-handle,
  .clock:hover .hour-handle {
    opacity: 1;
  }

  .minute-handle {
    fill: #1976d2;
    stroke: white;
    stroke-width: 3;
    cursor: grab;
    opacity: 0;
    transition: opacity 0.15s;
    touch-action: none;
  }

  .hour-handle {
    fill: #e65100;
    stroke: white;
    stroke-width: 3;
    cursor: grab;
    opacity: 0;
    transition: opacity 0.15s;
    touch-action: none;
  }

  .minute-handle:active,
  .hour-handle:active {
    cursor: grabbing;
  }

  @keyframes wiggle {
    0%   { transform: rotate(0deg); }
    20%  { transform: rotate(-12deg); }
    40%  { transform: rotate(12deg); }
    60%  { transform: rotate(-8deg); }
    80%  { transform: rotate(8deg); }
    100% { transform: rotate(0deg); }
  }

  .wiggle {
    animation: wiggle 1.2s ease-in-out 0.6s 1 both;
    transform-origin: 300px 300px;
  }

  @keyframes hint-fade {
    0%   { opacity: 0; }
    20%  { opacity: 0.75; }
    75%  { opacity: 0.75; }
    100% { opacity: 0; }
  }

  .hint-arrow {
    fill: #1976d2;
    opacity: 0;
    pointer-events: none;
    animation: hint-fade 1.8s ease-in-out 0.4s 1 forwards;
  }

  /* Touch devices have no hover — keep handles always visible */
  @media (hover: none) {
    .minute-handle,
    .hour-handle {
      opacity: 1;
    }
  }
</style>
