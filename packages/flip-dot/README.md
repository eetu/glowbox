# @glowbox/flip-dot

**▶ [Live demo](https://eetu.github.io/glowbox/flipdot)**

A flip-dot board drawn on a canvas, like the ones that showed the route on the front of a bus. A grid
of circles is easy to draw, so this package is about how the board moves. Each disc turns over on its
pivot, a new picture sweeps across row by row, and every flip can click. The package has no
dependencies.

```sh
npm install @glowbox/flip-dot
```

```ts
import { createFlipDots } from '@glowbox/flip-dot';

const canvas = document.querySelector('canvas')!;
const board = createFlipDots(canvas, { cols: 28, rows: 14, sound: true });

board?.setFrame((x, y) => (x + y) % 2); // a whole picture
board?.set(3, 5, true); // or one dot
```

Size the canvas with CSS, and the board redraws when that box changes. Nothing runs while the dots
are still. `createFlipDots` returns `null` when the browser can't give a 2D canvas, which is why the
calls use `?.`.

The board is also a component in [@glowbox/svelte](https://www.npmjs.com/package/@glowbox/svelte),
[@glowbox/react](https://www.npmjs.com/package/@glowbox/react) and
[@glowbox/vue](https://www.npmjs.com/package/@glowbox/vue).

## Options

| option       | default              | what it does                                                              |
| ------------ | -------------------- | ------------------------------------------------------------------------- |
| `cols`       | `28`                 | dots across                                                               |
| `rows`       | `14`                 | dots down                                                                 |
| `shape`      | `'disc'`             | or `'square'`, an octagonal vane that folds across its diagonal           |
| `onColor`    | `'#d5e138'`          | face of a dot that is on                                                  |
| `offColor`   | `'#17181a'`          | face of a dot that is off                                                 |
| `board`      | `'#101114'`          | panel behind the dots; `null` for none                                    |
| `gap`        | `0.14`               | space around each dot as a share of its cell, 0 to 0.45                   |
| `shaded`     | `false`              | adds shadows, sockets and a glint to the flat look                        |
| `flipMs`     | `70`                 | duration of one flip; `0` for instant                                     |
| `axis`       | `135`                | angle of the pivot in degrees                                             |
| `stagger`    | `'scan'`             | row by row; `'random'` scatters the flips and `'none'` runs them together |
| `scanMs`     | `150`                | time from the first flip of a change to the last one's start              |
| `sound`      | off                  | `true` (volume 0.5), or a volume from 0 to 1                              |
| `theme`      | `'dark'`             | `'light'` or `'auto'` (see [Themes](#themes))                             |
| `pixelRatio` | `2`                  | upper limit on `devicePixelRatio`                                         |
| `label`      | `'flip-dot display'` | accessible name; `''` hides the board from screen readers                 |

A colour is any CSS colour string or an `[r, g, b]` array of numbers from 0 to 1.

Changing `cols` or `rows` clears the board, so set the picture again afterwards. When a cell is
smaller than 4 device pixels, dots are drawn as flat squares that change without turning. Flips are
instant under `prefers-reduced-motion`.

## Methods

| method                    | what it does                                                                |
| ------------------------- | --------------------------------------------------------------------------- |
| `set(x, y, on)`           | flips one dot                                                               |
| `get(x, y)`               | returns what the dot is flipping to, which may be ahead of what shows       |
| `setFrame(frame)`         | shows a picture, given as 0s and 1s row by row or as a function of `(x, y)` |
| `clear()`                 | turns every dot off                                                         |
| `fill()`                  | turns every dot on                                                          |
| `dotAt(clientX, clientY)` | returns the `{ x, y }` of the dot at a point in the viewport, or `null`     |
| `dotRect(x, y)`           | returns the dot's `{ left, top, width, height }` in the viewport, or `null` |
| `setOptions(patch)`       | changes any option                                                          |
| `resize()`                | fits the canvas again; runs by itself when the canvas box changes           |
| `snapshot()`              | returns a PNG data URL                                                      |
| `dispose()`               | stops for good; later calls do nothing                                      |

Only the dots that change flip. A dot that gets a new value in the middle of a flip finishes that
flip first.

The board adds no event listeners. Listen on the canvas and ask `dotAt` which dot was hit:

```ts
canvas.addEventListener('click', (e) => {
	const dot = board?.dotAt(e.clientX, e.clientY);
	if (dot) board?.set(dot.x, dot.y, !board.get(dot.x, dot.y));
});
```

A canvas can't take keyboard focus or announce a change. If tapping a dot does something that
matters, put a real button over it, at the place `dotRect` gives.

## Greyscale pictures

A dot is either on or off, so a photo or a video frame has to be dithered first. `ditherFrame` takes
brightness from 0 to 1, as an array row by row or as a function, and returns a picture for
`setFrame`.

```ts
import { ditherFrame } from '@glowbox/flip-dot';

board?.setFrame(ditherFrame((x) => x / 27, 28, 14, { mode: 'bayer' }));
```

| `mode`                  | good for                                         |
| ----------------------- | ------------------------------------------------ |
| `'threshold'` (default) | moving pictures, because outlines stay steady    |
| `'bayer'`               | a regular halftone pattern                       |
| `'floyd'`               | still pictures, because it keeps the most detail |

`threshold` sets the brightness at which a dot turns on, 0.5 by default. The function runs in Node
too.

## Sound

Browsers allow sound only after the visitor has clicked or typed. The board waits for that by itself,
and doesn't create an `AudioContext` before it. When many dots flip at once, the clicks merge into a
rattle.

`createMechSound({ volume })` is the same sound generator on its own, with a default volume of 0.5.

```ts
import { createMechSound } from '@glowbox/flip-dot';

const sound = createMechSound({ volume: 0.4 });
sound.tick({ freq: 3000, pan: -0.5 });
```

| `tick` option | default    | what it does                                        |
| ------------- | ---------- | --------------------------------------------------- |
| `freq`        | about 2400 | pitch of the ring in Hz, slightly random by default |
| `decay`       | `0.014`    | length of the ring in seconds                       |
| `noise`       | `0.8`      | level of the strike's noise                         |
| `noiseHz`     | `2800`     | removes noise below this frequency                  |
| `noiseLpHz`   | none       | removes noise above this frequency                  |
| `noiseDecay`  | `0.006`    | length of the noise in seconds                      |
| `gain`        | `1`        | level of this tick                                  |
| `pan`         | `0`        | left to right, -1 to 1                              |
| `delay`       | `0`        | seconds to wait                                     |

The generator also has `setVolume(volume)` and `dispose()`. All boards on a page share one
`AudioContext`, which closes when the last of them is disposed of.

To play a note, send ticks at its frequency, up to about 200 a second. Above 250 a second the extra
ones are dropped.

## Themes

| theme     | dots on     | dots off    | board       |
| --------- | ----------- | ----------- | ----------- |
| `'dark'`  | `'#d5e138'` | `'#17181a'` | `'#101114'` |
| `'light'` | `'#1b1c20'` | `'#ded9cd'` | `'#eeebe3'` |

`theme: 'auto'` follows the page's `prefers-color-scheme`. A colour you set yourself stays through
every theme change. Shadows from `shaded` are softer in the light theme.

## Performance

A 56×28 board in its worst case, with every dot flipping, ran at about 134 fps at a pixel ratio of 2
on an Apple M1. `scripts/bench-flip-dot.mjs` in the repository repeats the measurement.

## Pixel data for games

For a game that draws into its own low-resolution raster, the board also comes as rectangles on
whole pixels, with the movement worked out from the time.

```ts
import { flipDotPixels, flipFrames, flipLandings, flipPhases } from '@glowbox/flip-dot';

const timing = { cols: 28, rows: 7, seed: 1 };
const layout = flipDotPixels({ ...timing, dot: 4 });
const frames = flipFrames(4);
const changes = [{ t: -1, frame: picture }]; // push { t, frame } to change the picture

// on every frame, with `t` in seconds
const phases = flipPhases(changes, t, timing);
layout.parts.forEach(({ x, y }, i) => {
	const { a, b, edge } = frames[Math.round(phases[i] * (frames.length - 1))];
	for (const r of a) fill(offFace, x0 + x + r.x, y0 + y + r.y, r.w, r.h);
	for (const r of b) fill(onFace, x0 + x + r.x, y0 + y + r.y, r.w, r.h);
	for (const r of edge) fill(rim, x0 + x + r.x, y0 + y + r.y, r.w, r.h);
});
for (const { col } of flipLandings(changes, lastT, t, timing).slice(0, 3))
	sound.tick({ freq: 8000, decay: 0.008, pan: (col / 27) * 1.4 - 0.7 });
```

| export                                           | gives                                                                                                |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `flipDotPixels({ cols, rows, dot, gap, shape })` | the board, with a part `{ col, row, x, y, rects }` for each dot at rest, and a `gap` of 1 by default |
| `flipFrames(dot, { shape, axis })`               | one flip in `4 * dot + 1` frames, each with rectangles for face `a`, face `b` and the disc's `edge`  |
| `flipPhases(changes, t, timing, out?)`           | how far each dot has turned at `t`, from 0 for face `a` to 1 for face `b`                            |
| `flipLandings(changes, from, to, timing)`        | the dots that land between two times, as `{ index, col, row, t }`                                    |

`timing` is `{ cols, rows, seed, stagger, scanMs, flipMs }`, and everything except `cols` and `rows`
is optional. Before the first change every dot shows face `a`. The same changes, time and seed always
give the same board, at any frame rate.

A flip looks like a turn from 4 px a dot. At 3 px the disc only twinkles, and at 1 or 2 px it is a
pixel that blinks. Discs are round from 3 px.

MIT licensed.
