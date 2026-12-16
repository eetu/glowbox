# @glowbox/split-flap

**▶ [Live demo](https://eetu.github.io/glowbox/splitflap)**

A split-flap board drawn on a canvas, like a departure board at an old railway station. CSS can fade
one letter into another, but a real module only turns forward, so going from B to A means passing
every other letter on the way. The cards here fall the same way, with perspective and, if you like,
a clatter. The package has no dependencies.

```sh
npm install @glowbox/split-flap
```

```ts
import { createSplitFlap } from '@glowbox/split-flap';

const canvas = document.querySelector('canvas')!;
const board = createSplitFlap(canvas, { cols: 12, rows: 1, sound: true });
board?.setText('DEPARTURES');
```

Size the canvas with CSS, and the board redraws when that box changes. Nothing runs while the cards
are still. `createSplitFlap` returns `null` when the browser can't give a 2D canvas, which is why the
call uses `?.`.

The board is also a component in [@glowbox/svelte](https://www.npmjs.com/package/@glowbox/svelte),
[@glowbox/react](https://www.npmjs.com/package/@glowbox/react) and
[@glowbox/vue](https://www.npmjs.com/package/@glowbox/vue).

## Options

| option       | default                | what it does                                                                          |
| ------------ | ---------------------- | ------------------------------------------------------------------------------------- |
| `cols`       | `12`                   | modules across                                                                        |
| `rows`       | `1`                    | modules down                                                                          |
| `charset`    | `DRUM_NORDIC`          | the characters on each drum, in the order they turn (see [Drums](#drums))             |
| `drums`      | none                   | areas of the board with another drum                                                  |
| `palette`    | none                   | flaps with a colour or a print of their own (see [Coloured flaps](#coloured-flaps))   |
| `card`       | `'#1b1c1f'`            | colour of the cards                                                                   |
| `ink`        | `'#f4f4ef'`            | colour of the characters                                                              |
| `board`      | `'#0c0c0f'`            | frame around the modules; `null` for none                                             |
| `gap`        | `0.08`                 | space around each module as a share of its cell, 0 to 0.4                             |
| `font`       | Helvetica stack        | CSS font family of the characters                                                     |
| `shaded`     | `false`                | adds shadows, hinge clips and the pile of fallen cards to the flat look               |
| `flipMs`     | `90`                   | duration of one card's fall; `0` for instant                                          |
| `sound`      | off                    | `true` (volume 0.5), or a volume from 0 to 1                                          |
| `theme`      | `'dark'`               | `'light'` or `'auto'` (see [Themes](#themes))                                         |
| `pixelRatio` | `2`                    | upper limit on `devicePixelRatio`                                                     |
| `label`      | `'split-flap display'` | accessible name, followed by the shown text; `''` hides the board from screen readers |

A colour is any CSS colour string or an `[r, g, b]` array of numbers from 0 to 1.

Changing `cols` or `rows` blanks the board, so set the text again afterwards. Changing `charset`,
`drums` or `palette` keeps the text. When a module is less than 10 device pixels tall, its
characters change without a falling card. Changes are instant under `prefers-reduced-motion`.

## Methods

| method                     | what it does                                                                        |
| -------------------------- | ----------------------------------------------------------------------------------- |
| `setText(text)`            | fills the board from a string, with `\n` between rows, or from one string per row   |
| `setLine(row, text)`       | fills one row                                                                       |
| `setChar(x, y, char)`      | sets one module                                                                     |
| `getChar(x, y)`            | returns the character the module is turning to, which may be ahead of what shows    |
| `getText()`                | returns the same for the whole board, as one string per row without trailing blanks |
| `clear()`                  | turns every module to blank                                                         |
| `cellAt(clientX, clientY)` | returns the `{ x, y }` of the module at a point in the viewport, or `null`          |
| `cellRect(x, y)`           | returns the card's `{ left, top, width, height }` in the viewport, or `null`        |
| `setOptions(patch)`        | changes any option                                                                  |
| `resize()`                 | fits the canvas again; runs by itself when the canvas box changes                   |
| `snapshot()`               | returns a PNG data URL                                                              |
| `dispose()`                | stops for good; later calls do nothing                                              |

## Drums

A drum is a string with one flap for each character, blank included. The order matters, because a
module turns forward through every flap between the old character and the new one.

| drum          | flaps | characters                               |
| ------------- | ----- | ---------------------------------------- |
| `DRUM_NORDIC` | 53    | blank, A–Z, ÅÄÖ, 0–9 and `:./-?!()@,'&+` |
| `DRUM_ALNUM`  | 40    | blank, A–Z, 0–9 and `:.-`                |
| `DRUM_DIGITS` | 14    | blank, 0–9 and `:.-`                     |

A character that isn't on the drum is tried in upper case, and shows as blank if that isn't there
either. An emoji or a letter with a combining mark takes one flap.

A digit on the full drum spins through the whole alphabet each time it goes from 9 to 0. Give fields
such as a clock a shorter drum with `drums`:

```ts
import { createSplitFlap, DRUM_DIGITS } from '@glowbox/split-flap';

createSplitFlap(canvas, {
	cols: 20,
	rows: 8,
	drums: [
		{ x: 0, y: 0, cols: 5, rows: 8, charset: DRUM_DIGITS }, // the time
		{ x: 18, y: 0, cols: 2, rows: 8, charset: ' 0123456789' } // the track
	]
});
```

`x` and `y` are counted in modules, and an area is 1 × 1 unless you give `cols` and `rows`. Where two
areas overlap, the later one is used. `drums: []` removes them all.

`flapsOf(charset)`, `flapIndex(flaps, char)`, `stepsBetween(from, to, count)` and
`padCells(line, cols)` are the helpers the board uses to split a drum, look up a flap, count the
steps between two flaps and pad a line.

## Coloured flaps

`palette` gives single flaps another face. The key is the flap's character, and the value is either a
colour for the whole card or a print of `{ glyph, ink, paint }`:

```ts
createSplitFlap(canvas, {
	charset: ' 0123456789xd',
	palette: {
		x: { glyph: 'X', ink: 'red' }, // a cancelled platform
		d: { glyph: 'DELAYED', ink: 'black', paint: 'gold' } // a whole word on one card
	}
});
```

Adding a second alphabet in another colour doubles the drum and makes every change slower, so add
only the flaps you need.

With enough coloured flaps, a wall of modules can show a rough picture. `chromaDrum` makes such a
drum and `paletteFrame` fits a picture to it:

```ts
import { chromaDrum, createSplitFlap, paletteFrame } from '@glowbox/split-flap';

const { charset, palette } = chromaDrum();
const wall = createSplitFlap(canvas, { cols: 40, rows: 20, charset, palette });
wall?.setText(paletteFrame(rgb, 40, 20, palette)); // rgb: r, g, b from 0 to 1, row by row
```

- `chromaDrum({ hues, shades, grays })` has 43 flaps by default, from 12 hues in 3 shades, 6 greys
  and a blank. `hues: 0` gives greys only. Similar colours sit next to each other, so a gradient
  takes few flips.
- `paletteFrame(rgb, cols, rows, palette, { dither: 'floyd' })` spreads the colour error over the
  neighbouring modules. Without `dither` each pixel gets the nearest colour. The function runs in
  Node too.

## Clicks and accessibility

The board adds no event listeners. Listen on the canvas and ask `cellAt` which module was hit:

```ts
const board = createSplitFlap(canvas, { cols: 1, rows: 12, charset: ' ░█' });

canvas.addEventListener('click', (e) => {
	const cell = board?.cellAt(e.clientX, e.clientY);
	if (cell) board?.setChar(cell.x, cell.y, '█');
});
```

A column of modules with a three-flap drum like this one works as a scrollbar or a selector, because
any change takes a flip or two.

Screen readers see the board as an image named by `label` and the shown text. A canvas can't take
keyboard focus or announce a change, so if clicking a module does something that matters, put a real
control such as an `<input type="range">` or a `<button>` over it, at the place `cellRect` gives. Pass
`label: ''` when that control already says the same thing.

## Sound

Every card makes a soft slap when it lands. Browsers allow sound only after the visitor has clicked
or typed. The board waits for that by itself, and doesn't create an `AudioContext` before it.

The sound generator is also exported as `createMechSound`. Its options are listed in the
[@glowbox/flip-dot README](https://github.com/eetu/glowbox/tree/main/packages/flip-dot#sound).

## Themes

| theme     | `card`      | `ink`       | `board`     |
| --------- | ----------- | ----------- | ----------- |
| `'dark'`  | `'#1b1c1f'` | `'#f4f4ef'` | `'#0c0c0f'` |
| `'light'` | `'#f1efe8'` | `'#1b1c1f'` | `'#d6d2c8'` |

`theme: 'auto'` follows the page's `prefers-color-scheme`. A colour you set yourself stays through
every theme change, so `{ theme: 'light', ink: '#c0392b' }` is a pale board with red print in both.
Shadows from `shaded` are softer in the light theme.

## Performance

A 40×20 picture wall (800 modules) changes smoothly at a pixel ratio of 2, and the practical limit is
a couple of thousand modules. `scripts/bench-split-flap.mjs` in the repository measures it on your
machine.

## Pixel data for games

For a game that draws into its own low-resolution raster, the board also comes as rectangles on
whole pixels, with the movement worked out from the time.

```ts
import {
	DRUM_ALNUM,
	FLAP_FLIGHT,
	FLAP_NEXT,
	FLAP_ROW,
	flapAngle,
	flapGlyph,
	flapPixels,
	flapRows,
	flapsOf,
	flapState
} from '@glowbox/split-flap';

const card = [7, 11] as const;
const board = flapPixels({ cols: 14, rows: 2, card });
const print = new Map(flapsOf(DRUM_ALNUM).map((ch) => [ch, flapGlyph(ch, card)]));
const map = new Int16Array(card[1]);

// on every frame, with `ms` since the text changed from `was` to `now`
for (const { half, rects } of board.parts)
	for (const r of rects) fill(half === 'hinge' ? split : paper, r.x, r.y, r.w, r.h);
flapState(was, now, ms, { charset: DRUM_ALNUM, seed: 7 }).forEach(({ char, next, fall }, i) => {
	const { x, y } = board.cards[i];
	const lit = Math.sin(flapAngle(fall));
	flapRows(fall, card, map).forEach((v, row) => {
		if (v & FLAP_FLIGHT) fill(v & FLAP_NEXT ? dim(lit) : lift(lit), x, y + row, card[0], 1);
		for (const r of print.get(v & FLAP_NEXT ? next : char)!.rows[v & FLAP_ROW])
			fill(ink, x + r.x, y + row, r.w, 1);
	});
});
```

| export                                      | gives                                                                                                                                         |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `flapPixels({ cols, rows, card, gap })`     | the board, with parts `{ col, row, half, rects }` where `half` is `'top'`, `'hinge'` or `'bottom'`, and `cards` with one rectangle per module |
| `flapGlyph(char, card, { glyphs, scale })`  | a character printed on a card, as `top` and `bottom` rectangles and as `rows`                                                                 |
| `flapState(from, to, ms, options)`          | every module at a moment, as `{ idx, char, next, fall }`                                                                                      |
| `flapRows(fall, card, out?)`                | which row of the print each row of the card shows while it falls                                                                              |
| `flapAngle(fall)`                           | how far the falling card has turned, in radians                                                                                               |
| `flapLandings(from, to, ms0, ms1, options)` | the cards that land between two times, as `{ col, row, at }`, to time the sound                                                               |

The card and its print:

- `card` is `[width, height]` in pixels, and `gap` is 1 or `[across, down]`.
- Characters come from a 5×7 font that covers ASCII and the Western European and Nordic letters. A
  character it lacks prints as a hollow box. `glyphs` adds characters of your own as 5×7 art.
- The print fits from a 5×9 card, has a pixel to spare on 7×11 and doubles in size from 12×19.
- Keep the height odd. An even height makes the hinge two rows tall, and the character then reads as
  two letters on top of each other.

The movement:

- `fall` runs from 0 to 1 while a card falls, and is -1 at rest.
- In the numbers from `flapRows`, `& FLAP_ROW` is the row of the print, `FLAP_NEXT` marks a row of
  the next character and `FLAP_FLIGHT` a row of the falling card. Shade the falling rows by
  `sin(flapAngle(fall))` as above, because at this size the shading is what makes the fold look like
  a card.
- `options` are `cols`, `rows`, `charset`, `drums`, `seed` (0) and `flipMs` (90). The same text, time
  and seed always give the same board.
- `from` is a board at rest. To change the text in the middle of a run, pass what the modules show at
  that moment.

MIT licensed.
