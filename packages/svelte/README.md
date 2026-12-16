# @glowbox/svelte

**▶ [Live demo](https://eetu.github.io/glowbox/)**

[Try it on StackBlitz](https://stackblitz.com/github/eetu/glowbox/tree/main/examples/starters/svelte),
where an LED grid and a nixie tube run in your browser.

Svelte components for the glowbox displays: an LED grid, nixie tubes, seven-segment digits, flip-dots,
split-flaps, neon signs, stereo panels and character LCDs. You could call the display packages from
an effect yourself. These components do it for you: they create the display, pass on the props that
change and clean up at the end.

```sh
npm install @glowbox/svelte
```

The package needs Svelte 5, and brings the display packages with it.

```svelte
<script lang="ts">
	import { LedGrid, type LedDisplay } from '@glowbox/svelte';

	const draw = (d: LedDisplay, dt: number) => {
		d.clear();
		d.sphere([4, 4, 4], 3, '#00aaff');
	};
</script>

<div style="width: 480px; height: 480px">
	<LedGrid size={[8, 8, 8]} {draw} led={{ glow: 3 }} interaction={{ zoom: true }} />
</div>
```

Every component fills its parent, so give the parent a size.

## Components

| component        | draws                    | shows what is in   | options                                                                        |
| ---------------- | ------------------------ | ------------------ | ------------------------------------------------------------------------------ |
| `<LedGrid>`      | a 3D grid of LEDs        | `draw`             | [@glowbox/led-grid](https://www.npmjs.com/package/@glowbox/led-grid)           |
| `<NixieTube>`    | one nixie tube           | `value`            | [@glowbox/nixie](https://www.npmjs.com/package/@glowbox/nixie)                 |
| `<SevenSegment>` | one digit                | `value`            | [@glowbox/seven-segment](https://www.npmjs.com/package/@glowbox/seven-segment) |
| `<FlipDots>`     | a flip-dot board         | `frame`            | [@glowbox/flip-dot](https://www.npmjs.com/package/@glowbox/flip-dot)           |
| `<SplitFlap>`    | a split-flap board       | `text`             | [@glowbox/split-flap](https://www.npmjs.com/package/@glowbox/split-flap)       |
| `<NeonSign>`     | a neon sign              | `text`             | [@glowbox/neon](https://www.npmjs.com/package/@glowbox/neon)                   |
| `<VfdPanel>`     | a stereo's display panel | `layout`, `values` | [@glowbox/vfd](https://www.npmjs.com/package/@glowbox/vfd)                     |
| `<LcdModule>`    | a character LCD          | `text`             | [@glowbox/lcd](https://www.npmjs.com/package/@glowbox/lcd)                     |

```svelte
<NixieTube value="7" tubeStyle="slim" />
<SevenSegment value="7" displayStyle="vfd" age={0.4} />
<FlipDots cols={28} rows={14} frame={(x, y) => (x + y) % 2} sound />
<SplitFlap cols={12} text="DEPARTURES" sound />
<NeonSign text="OPEN" gas="neon" program="flash" sound />
<LcdModule text={'HELLO\nWORLD'} cursor="block" />
```

## Props

The options in a display package's README are props here, with the same names and defaults. These are
different:

| prop             | on               | what it does                                                                 |
| ---------------- | ---------------- | ---------------------------------------------------------------------------- |
| `size`, `draw`   | `<LedGrid>`      | size of the grid, and a function `(display, dt)` called on every frame       |
| `tubeStyle`      | `<NixieTube>`    | the `style` option, renamed because `style` is CSS here                      |
| `displayStyle`   | `<SevenSegment>` | the `style` option, renamed for the same reason                              |
| `frame`          | `<FlipDots>`     | the picture, as for `setFrame`                                               |
| `values`         | `<VfdPanel>`     | what each element shows (see [VfdPanel](#vfdpanel))                          |
| `oncreate`       | all              | called with the display when it is ready, and with `null` when it is removed |
| `class`, `style` | all              | go to the `<canvas>`                                                         |

- A changed prop updates the running display, and `size`, `cols` and `rows` change it in place. Only
  `quality.antialias` and `quality.alpha` of `<LedGrid>` are fixed at the start.
- A prop that goes back to `undefined` keeps its last value. Pass the default to reset it.
- A variable inside `led`, `color`, `camera`, `interaction` or `quality` applies that whole object
  again when it changes. That is harmless for most of them, but a `camera` with `yaw`, `pitch` or
  `distance` moves the view back to them.
- `<NixieTube>` has no `bare`. For a tube without glass, call `createNixieTube` from
  [@glowbox/nixie](https://www.npmjs.com/package/@glowbox/nixie).
- If the browser can't create the display, the canvas stays empty, there is a warning in the console
  and `oncreate` isn't called.

## Methods

Use `oncreate` to call the methods of the core package:

```svelte
<script lang="ts">
	import { LedGrid, type LedDisplay } from '@glowbox/svelte';

	let grid: LedDisplay | null = null;
	const save = () => grid?.snapshot();
</script>

<LedGrid size={[8, 8, 8]} oncreate={(display) => (grid = display)} />
```

A function added with the LED grid's `onFrame` runs in addition to `draw`.

The types of the display packages are exported from here too. Where a type has the same name as a
component, it ends in `Handle`: `NixieTubeHandle`, `NeonSignHandle`, `VfdPanelHandle` and
`LcdModuleHandle`. Functions and data such as `ditherFrame`, `chromaDrum` and `LATIN_5X7` aren't, so
import those from the display package.

## VfdPanel

```svelte
<script lang="ts">
	import { VfdPanel, type VfdElement } from '@glowbox/svelte';

	const layout: VfdElement[] = [
		{ kind: 'digits', name: 'track', x: 8, y: 8, w: 120, h: 48, chars: 4 },
		{ kind: 'legend', name: 'play', x: 140, y: 8, w: 40, h: 16, text: 'PLAY' }
	];
</script>

<VfdPanel frame={[320, 64]} {layout} values={{ track: 'A-12', play: true }} />
```

`layout` lists the parts of the panel, and `values` says what each one shows, by name:

| value            | for                 |
| ---------------- | ------------------- |
| string           | `digits`            |
| number           | `scale` or `digits` |
| boolean          | `legend`, `icon`    |
| array of numbers | `bars`              |

- Only the values that changed are sent. Removing a name leaves the element as it was.
- A new `layout` array rebuilds the panel, which is slow. Keep `layout` in the script instead of
  building it in the markup.
- For `dots`, and for anything that moves on every frame, call `setDots` and `setBars` on the panel
  itself (see [Methods](#methods)). `values` doesn't take a `Float32Array`.
- If you add an element to `layout`, set its value in a later update. A value that arrives together
  with its new element is lost.

## With a CRT screen

[@glowbox/crt](https://www.npmjs.com/package/@glowbox/crt) covers everything inside an element, so
it needs no component. Install it and pass it the parent:

```svelte
<script lang="ts">
	import { createCrtScreen } from '@glowbox/crt';
	import { NixieTube } from '@glowbox/svelte';

	let stage = $state<HTMLDivElement | null>(null);
	$effect(() => {
		if (!stage) return;
		const crt = createCrtScreen(stage);
		return () => crt?.dispose();
	});
</script>

<div bind:this={stage} style="width: 80px; height: 150px">
	<NixieTube value="7" />
</div>
```

MIT licensed.
