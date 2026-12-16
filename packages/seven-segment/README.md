# @glowbox/seven-segment

**▶ [Live demo](https://eetu.github.io/glowbox/seven)**

A seven-segment digit drawn on a canvas, as an LED or as a vacuum-fluorescent display. A font can
give you the shapes, but here every segment is a separate light. The segments fade one by one when
the value changes, and they can wear out until one of them dies. The package has no dependencies.

```sh
npm install @glowbox/seven-segment
```

```ts
import { createSevenSegment } from '@glowbox/seven-segment';

const canvas = document.querySelector('canvas')!;
const digit = createSevenSegment(canvas, { value: 7, style: 'vfd' });
digit?.setValue(8);
```

Size the canvas with CSS, and the digit redraws when that box changes. `createSevenSegment` returns
`null` when the browser can't give a 2D canvas, which is why the call uses `?.`.

A clock is a row of canvases with one digit on each. The `':'` fits by height, so its canvas can be
narrower than the others.

The digit is also a component in [@glowbox/svelte](https://www.npmjs.com/package/@glowbox/svelte),
[@glowbox/react](https://www.npmjs.com/package/@glowbox/react) and
[@glowbox/vue](https://www.npmjs.com/package/@glowbox/vue).

## Options

| option       | default    | what it does                                                                |
| ------------ | ---------- | --------------------------------------------------------------------------- |
| `value`      | `null`     | `0`–`9`, `-`, `A`–`F` in either case, or `:`; `null` or `''` for dark       |
| `dp`         | `false`    | lights the decimal point                                                    |
| `style`      | `'led'`    | or `'vfd'`                                                                  |
| `color`      | by style   | the lit segments: red-orange for LED, cyan-green for VFD                    |
| `background` | by style   | the window behind the segments                                              |
| `glow`       | `0.7`      | glow strength, 0 to 1                                                       |
| `ghost`      | `true`     | shows the unlit segments                                                    |
| `bare`       | `false`    | no window, only the segments on a transparent canvas                        |
| `age`        | `0`        | wear, 0 to 1 (see [Wear](#wear))                                            |
| `transition` | `90`       | fade of each segment in milliseconds; `0` for none                          |
| `theme`      | `'dark'`   | `'light'` or `'auto'` (see [Themes](#themes))                               |
| `pixelRatio` | `2`        | upper limit on `devicePixelRatio`                                           |
| `label`      | the symbol | accessible name; a dark digit without a label is hidden from screen readers |

A colour is any CSS colour string or an `[r, g, b]` array of numbers from 0 to 1.

One canvas shows one symbol. A longer value is cut to its first character, with a warning in the
console.

`'led'` is a red-orange light behind a smoked window. `'vfd'` has a whiter core, a wider glow and a
fine mesh over the window. With `bare: true`, the VFD style still draws that mesh across the canvas.

A digit less than about 34 CSS px tall is drawn plainly, without unlit segments, the bright core or
the window's shadow. Under `prefers-reduced-motion`, changes are instant.

## Methods

| method              | what it does                                                      |
| ------------------- | ----------------------------------------------------------------- |
| `setValue(value)`   | shows another symbol                                              |
| `setOptions(patch)` | changes any option                                                |
| `resize()`          | fits the canvas again; runs by itself when the canvas box changes |
| `snapshot()`        | returns a PNG data URL                                            |
| `dispose()`         | stops for good; later calls do nothing                            |

## Wear

With `age` above 0 the segments dim unevenly, and every digit on the page wears in its own way. Past
about 0.7 the most worn segment flickers now and then. From about 0.95 it is dead, and the next most
worn one flickers instead. An `8` with a dead segment can read as a `6`, as on a real broken sign,
so keep `age` for decoration.

Reduced motion turns the flicker off.

## Themes

Lit segments need a dark window, so the digit stays dark in both themes. The light theme gives the
window a deeper shadow and a brighter rim, so it sits on a pale page. `theme: 'auto'` follows the
page's `prefers-color-scheme`.

## 3D scenes

`segmentGeometry()` returns the outlines of the seven segments and the circle of the decimal point,
ready to extrude in a 3D engine. They are upright, in the coordinates of `SEGMENT_VIEWBOX` (60 × 100
with y pointing down), and `SEGMENT_SLANT` is the shear that gives the usual lean.
`litSegments(symbol)` returns the names of the segments to light.

## Pixel data for games

For a game that draws into its own low-resolution raster, the digits also come as rectangles on
whole pixels.

```ts
import { pixelLevels, pixelText } from '@glowbox/seven-segment';

const row = pixelText('10:34', { height: 14, colon: blinkOn }); // once per change
const levels = pixelLevels(row, { age: 0.3, seed: 7, t }); // on every frame

row.parts.forEach(({ rects }, i) => {
	for (const r of rects) fill(levels[i] ? lit(levels[i]) : ghost, x0 + r.x, y0 + r.y, r.w, r.h);
});
```

| export                                                   | gives                                                     |
| -------------------------------------------------------- | --------------------------------------------------------- |
| `pixelText(text, { height, width, stroke, gap, colon })` | a row of digits                                           |
| `pixelSegments(height, { width, stroke })`               | one digit, as a rectangle for each of `a` to `g` and `dp` |
| `pixelLevels(layout, { age, seed, t })`                  | the light of each part, from 0 for unlit to 1             |
| `wearLevels`, `wearOf`, `FLICKER_FROM`, `DEAD_AT`        | the wear behind `pixelLevels`                             |

A layout is `{ width, height, parts }`, and each part is `{ index, name, rects, on }`. The parts that
aren't `on` are the unlit segments to paint dimly, and a display without wear can use `on` in place
of `pixelLevels`.

- `stroke` is 1 by default, `width` is half the height and `gap` is twice the stroke.
- `:` takes a slot one stroke wide. `.` lights the point of the digit before it.
- A size that isn't a finite number, or a digit too small to have every segment, throws a
  `RangeError`. The smallest digit is 3 strokes + 2 tall and 2 strokes + 1 wide.
- The digits are upright, because at a dozen pixels a slant puts a step in every vertical stroke.

MIT licensed.
