# glowbox

**▶ [Live demo](https://eetu.github.io/glowbox/)**

Edit a starter on StackBlitz:
[Svelte](https://stackblitz.com/github/eetu/glowbox/tree/main/examples/starters/svelte) ·
[React](https://stackblitz.com/github/eetu/glowbox/tree/main/examples/starters/react) ·
[Vue](https://stackblitz.com/github/eetu/glowbox/tree/main/examples/starters/vue)

Glowing retro displays for the web, drawn on a canvas. They copy how the hardware behaves as well as
how it looks: a neon tube flickers as it strikes, flip-dot discs turn over and click, and an old LCD
smears when its text moves. Use them from Svelte, React or Vue, or from plain TypeScript.

![The glowbox demo playground rendering a colourful strange-attractor particle swarm on the WebGL LED grid, with the live control panel](media/hero.png)

## Displays

| Display                                                  | Package                                            | Demo                                             |
| -------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------ |
| 3D grid of LEDs to draw on, which you can orbit and zoom | [`@glowbox/led-grid`](packages/led-grid)           | [open](https://eetu.github.io/glowbox/)          |
| Nixie tubes                                              | [`@glowbox/nixie`](packages/nixie)                 | [open](https://eetu.github.io/glowbox/nixie)     |
| Seven-segment digits, LED or VFD                         | [`@glowbox/seven-segment`](packages/seven-segment) | [open](https://eetu.github.io/glowbox/seven)     |
| Flip-dot board, with solenoid clicks                     | [`@glowbox/flip-dot`](packages/flip-dot)           | [open](https://eetu.github.io/glowbox/flipdot)   |
| Split-flap departures board                              | [`@glowbox/split-flap`](packages/split-flap)       | [open](https://eetu.github.io/glowbox/splitflap) |
| Neon signs bent from glass tube                          | [`@glowbox/neon`](packages/neon)                   | [open](https://eetu.github.io/glowbox/neon)      |
| Vacuum-fluorescent panel, like the front of a 90s stereo | [`@glowbox/vfd`](packages/vfd)                     | [open](https://eetu.github.io/glowbox/vfd)       |
| Character LCD module, the 16×2 kind                      | [`@glowbox/lcd`](packages/lcd)                     | [open](https://eetu.github.io/glowbox/lcd)       |

![A row of glowing nixie tubes wired into a clock, with tube-style and colour controls](media/nixie.png)

![A Solari departures board of Finnish stations, with some rows still turning](media/splitflap.png)

Every display is a package without dependencies that draws on a canvas you give it. The framework
packages [`@glowbox/svelte`](packages/svelte), [`@glowbox/react`](packages/react) and
[`@glowbox/vue`](packages/vue) have one component for each display.

Two more packages work with the displays. [`@glowbox/extras`](packages/extras) plays GIFs, images,
scrolling text and audio levels on the LED grid, and [`@glowbox/crt`](packages/crt) puts a curved
CRT screen over any canvas.

## Quickstart

```sh
npm install @glowbox/svelte
```

```svelte
<script lang="ts">
	import { LedGrid, type LedDisplay } from '@glowbox/svelte';

	const draw = (d: LedDisplay) => {
		d.clear();
		d.sphere([4, 4, 4], 3, '#00aaff');
	};
</script>

<div style="width: 400px; height: 400px">
	<LedGrid size={[8, 8, 8]} {draw} camera={{ autoOrbit: true }} />
</div>
```

`draw` runs on every frame, and the display fills its parent element. The component takes the same
props in [React](packages/react) and [Vue](packages/vue), and each package's README lists the
options.

## Light and dark pages

Every display takes `theme: 'dark' | 'light' | 'auto'`, and `'auto'` follows the page's
`prefers-color-scheme`. A theme only changes defaults, so a colour you set stays.

In the light theme each display does what its hardware could do. The flip-dot board swaps its paint,
the VFD gets a silver faceplate around dark glass, and neon, which can't glow against white, inks the
wall instead.

![The flip-dot board in its light theme: near-black discs on a bone-white panel, showing a 13:04 clock](media/flipdot-light.png)

![The neon sign in its light theme: Cocktails inked on a pale wall in dark rose and ochre, with olives in deep green](media/neon-light.png)

## Develop

Yarn is vendored, so without a global `yarn` run `node .yarn/releases/yarn-*.cjs` in its place.

```sh
yarn install
yarn dev        # the demo, against the library source
yarn test       # unit, browser and end-to-end tests
yarn validate   # lint, format, typecheck and test
```

[CLAUDE.md](CLAUDE.md) describes the layout, the conventions and how to release.

MIT licensed. See [LICENSE](LICENSE).
