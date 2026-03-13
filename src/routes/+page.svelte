<script lang="ts">
	import SetClock from '../components/scenes/SetClock.svelte'
	import ReadClock from '../components/scenes/ReadClock.svelte'
	import LiveClock from '../components/scenes/LiveClock.svelte'

	let gameMode = $state<'set' | 'read' | 'live'>('set')
	let trainingMode = $state<'hours' | 'minutes' | 'both'>('both')
	let labelMode = $state<'hours' | 'minutes' | 'both'>('hours')
	let snapMinutes = $state(5)
	let sidebarOpen = $state(true)
</script>

<style>
	.page {
		display: flex;
		justify-content: center;
		padding: 24px 16px;
		font-family: sans-serif;
	}

	.layout {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
		width: 100%;
	}

	@media (min-width: 700px) {
		.layout {
			flex-direction: row;
			align-items: stretch;
			justify-content: center;
			gap: 40px;
		}
	}

	.sidebar {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
	}

	@media (min-width: 700px) {
		.sidebar {
			align-items: flex-start;
			justify-content: center;
		}
	}

	.sidebar-toggle {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		border: none;
		border-radius: 8px;
		background: #eee;
		cursor: pointer;
		font-size: 16px;
		color: #555;
		align-self: flex-end;
	}

	.sidebar-toggle:hover {
		background: #ddd;
	}

	@media (min-width: 700px) {
		.sidebar-toggle {
			align-self: flex-start;
		}
	}

	/* Toggle groups */
	.toggle-group {
		position: relative;
		display: inline-grid;
		border-radius: 999px;
		background: #eee;
		padding: 4px;
	}

	.toggle-group.cols-3 {
		grid-template-columns: repeat(3, 1fr);
		width: 400px;
	}

	.toggle-group input {
		display: none;
	}

	.toggle-group label {
		text-align: center;
		padding: 10px 0;
		cursor: pointer;
		z-index: 2;
		user-select: none;
		font-size: 14px;
	}

	.slider {
		position: absolute;
		top: 4px;
		left: 4px;
		height: calc(100% - 8px);
		background: white;
		border-radius: 999px;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
		transition: transform 0.25s ease;
	}

	.cols-3 .slider { width: calc((100% - 8px) / 3); }

	#mode-read:checked ~ .slider  { transform: translateX(100%); }
	#mode-live:checked ~ .slider  { transform: translateX(200%); }

	#train-minutes:checked ~ .slider { transform: translateX(100%); }
	#train-both:checked ~ .slider { transform: translateX(200%); }

	#label-minutes:checked ~ .slider { transform: translateX(100%); }
	#label-both:checked ~ .slider { transform: translateX(200%); }

	input:checked + label { font-weight: 600; }

	.toggle-group.accent {
		background: #c2dff9;
	}

	.control-select {
		width: 400px;
		padding: 10px 12px;
		font-size: 14px;
		border: none;
		border-radius: 999px;
		background: #eee;
		cursor: pointer;
		appearance: none;
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23888' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
		background-repeat: no-repeat;
		background-position: right 14px center;
	}

	.control-select:focus {
		outline: 2px solid #1976d2;
		outline-offset: 2px;
	}

	.controls {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
	}

	.control-row {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.control-label {
		font-size: 12px;
		color: #888;
		width: 52px;
		text-align: right;
	}
</style>

<div class="page">
	<div class="layout">
		<div class="sidebar">
			<button class="sidebar-toggle" onclick={() => sidebarOpen = !sidebarOpen} aria-label={sidebarOpen ? 'Hide controls' : 'Show controls'}>
				{sidebarOpen ? '✕' : '☰'}
			</button>
			{#if sidebarOpen}
			<div class="controls">
				<div class="control-row">
					<span class="control-label">Game Mode</span>
					<div class="toggle-group cols-3">
						<input type="radio" id="mode-set" name="game-mode" value="set" checked bind:group={gameMode} />
						<label for="mode-set">Set the Clock</label>

						<input type="radio" id="mode-read" name="game-mode" value="read" bind:group={gameMode} />
						<label for="mode-read">Read the Clock</label>

						<input type="radio" id="mode-live" name="game-mode" value="live" bind:group={gameMode} />
						<label for="mode-live">Current Time</label>

						<span class="slider"></span>
					</div>
				</div>

				<div class="control-row">
					<span class="control-label">Focus mode</span>
					<div class="toggle-group cols-3">
						<input type="radio" id="train-hours" name="training" value="hours" checked bind:group={trainingMode} />
						<label for="train-hours">Hours</label>

						<input type="radio" id="train-minutes" name="training" value="minutes" bind:group={trainingMode} />
						<label for="train-minutes">Minutes</label>

						<input type="radio" id="train-both" name="training" value="both" bind:group={trainingMode} />
						<label for="train-both">Both</label>

						<span class="slider"></span>
					</div>
				</div>

				{#if gameMode !== 'live'}
				<div class="control-row">
					<span class="control-label">Difficulty</span>
					<select class="control-select" bind:value={snapMinutes}>
						<option value={5}>Every 5 minutes</option>
						<option value={1}>Every minute</option>
					</select>
				</div>
				{/if}

				<div class="control-row">
					<span class="control-label">Display mode</span>
					<div class="toggle-group cols-3 accent">
						<input type="radio" id="label-hours" name="labels" value="hours" checked bind:group={labelMode} />
						<label for="label-hours">Hours</label>

						<input type="radio" id="label-minutes" name="labels" value="minutes" bind:group={labelMode} />
						<label for="label-minutes">Minutes</label>

						<input type="radio" id="label-both" name="labels" value="both" bind:group={labelMode} />
						<label for="label-both">Both</label>

						<span class="slider"></span>
					</div>
				</div>
			</div>
			{/if}
		</div>

		{#key `${gameMode}-${trainingMode}-${snapMinutes}`}
			{#if gameMode === 'set'}
				<SetClock {trainingMode} {labelMode} {snapMinutes} />
			{:else if gameMode === 'read'}
				<ReadClock {trainingMode} {labelMode} {snapMinutes} />
			{:else}
				<LiveClock {trainingMode} {labelMode} />
			{/if}
		{/key}
	</div>
</div>
