<script lang="ts">
	import favicon from '$lib/assets/favicon.svg'

	let { children } = $props()

	let dialogEl: HTMLDialogElement = $state()!

	function openPrivacy() {
		dialogEl.showModal()
	}

	function closePrivacy() {
		dialogEl.close()
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="app">
	{@render children()}

	<footer>
		<a href="https://github.com/Mikou/temporal" target="_blank" rel="noopener noreferrer">
			Source code on GitHub
		</a>
		<span class="sep">·</span>
		<button onclick={openPrivacy}>Privacy</button>
	</footer>
</div>

<dialog bind:this={dialogEl} aria-labelledby="privacy-title">
	<h2 id="privacy-title">Privacy Notice</h2>
	<p>Temporal is a free, open-source learning game. It runs entirely in your browser.</p>
	<ul>
		<li>No personal data is collected or stored.</li>
		<li>No cookies are used.</li>
		<li>No analytics or tracking of any kind.</li>
		<li>No account or login is required.</li>
	</ul>
	<p>The source code is publicly available on <a href="https://github.com/Mikou/temporal" target="_blank" rel="noopener noreferrer">GitHub</a>.</p>
	<button class="close" onclick={closePrivacy}>Close</button>
</dialog>

<style>
	.app {
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
	}

	footer {
		margin-top: auto;
		padding: 16px;
		text-align: center;
		font-family: sans-serif;
		font-size: 13px;
		color: #999;
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 8px;
	}

	footer a,
	footer button {
		color: #999;
		text-decoration: none;
		background: none;
		border: none;
		padding: 0;
		font-size: 13px;
		cursor: pointer;
		font-family: inherit;
	}

	footer a:hover,
	footer button:hover {
		color: #555;
	}

	.sep {
		user-select: none;
	}

	/* Dialog */
	dialog {
		border: none;
		border-radius: 12px;
		padding: 32px;
		max-width: 440px;
		width: calc(100% - 48px);
		font-family: sans-serif;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
	}

	dialog::backdrop {
		background: rgba(0, 0, 0, 0.4);
	}

	dialog h2 {
		margin: 0 0 16px;
		font-size: 20px;
	}

	dialog p {
		margin: 0 0 12px;
		color: #444;
		line-height: 1.5;
		font-size: 14px;
	}

	dialog ul {
		margin: 0 0 12px;
		padding-left: 20px;
		color: #444;
		line-height: 1.8;
		font-size: 14px;
	}

	dialog a {
		color: #1976d2;
	}

	.close {
		margin-top: 8px;
		padding: 10px 24px;
		background: #1976d2;
		color: white;
		border: none;
		border-radius: 8px;
		font-size: 14px;
		cursor: pointer;
	}

	.close:hover {
		background: #1565c0;
	}
</style>
