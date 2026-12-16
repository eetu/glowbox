# @glowbox/nixie

**▶ [Live demo](https://eetu.github.io/glowbox/nixie)**

A nixie tube drawn on a canvas. A nixie font gives you one glowing digit, while a real tube holds ten
wire digits stacked behind each other with only one of them lit. This package draws the whole stack,
with the lit wire glowing in front of the dark ones behind a honeycomb mesh. It has no dependencies.

```sh
npm install @glowbox/nixie
```

```ts
import { createNixieRow } from '@glowbox/nixie';

const row = createNixieRow(document.querySelector('#clock')!, { value: '12:34:56' });
setInterval(() => row?.setValue(new Date().toTimeString().slice(0, 8)), 250);
```

The row fills its container, so give the container a size. For a single tube on one canvas, use
`createNixieTube`:

```ts
import { createNixieTube } from '@glowbox/nixie';

const tube = createNixieTube(canvas, { value: 7, style: 'slim' });
tube?.setValue(8);
```

Both redraw when their box changes size. Both return `null` when the browser can't give a 2D canvas,
which is why the calls use `?.`.

The tube is also a component in [@glowbox/svelte](https://www.npmjs.com/package/@glowbox/svelte),
[@glowbox/react](https://www.npmjs.com/package/@glowbox/react) and
[@glowbox/vue](https://www.npmjs.com/package/@glowbox/vue).

## Tube options

| option       | default               | what it does                                                               |
| ------------ | --------------------- | -------------------------------------------------------------------------- |
| `value`      | `null`                | `0`–`9`, `:`, `.` or `-`; `null` or `''` for a dark tube                   |
| `style`      | `'classic'`           | shape of the digits: `'classic'`, `'slim'` or `'tall'`                     |
| `color`      | `[1, 0.45, 0.08]`     | the glow                                                                   |
| `glow`       | `0.7`                 | glow strength, 0 to 1                                                      |
| `background` | `[0.03, 0.03, 0.045]` | the glass; the vignette at its edge follows                                |
| `mesh`       | `true`                | honeycomb mesh in front of the digits                                      |
| `ghost`      | `true`                | the unlit digits behind the lit one                                        |
| `wire`       | `[0.52, 0.52, 0.56]`  | colour of the unlit digits                                                 |
| `bare`       | `false`               | no glass, only the contents on a transparent canvas                        |
| `theme`      | `'dark'`              | `'light'` or `'auto'` (see [Themes](#themes))                              |
| `pixelRatio` | `2`                   | upper limit on `devicePixelRatio`                                          |
| `label`      | the lit symbol        | accessible name; a dark tube without a label is hidden from screen readers |

A colour is any CSS colour string or an `[r, g, b]` array of numbers from 0 to 1. For a tube of
another colour change the glass with the glow, as in
`{ color: '#57b6ff', background: '#04121f' }` for blue.

One tube shows one symbol. A longer value is cut to its first character, with a warning in the
console.

A tube has `setValue(value)`, `setOptions(patch)`, `resize()`, `snapshot()`, which returns a PNG data
URL, and `dispose()`, after which calls do nothing.

## Row options

A row makes one tube for each character and gives `:`, `.` and `-` narrower slots. The tubes fill
the height of the container, and shrink if they would be too wide. Screen readers get the row as one
image.

| option           | default   | what it does                                |
| ---------------- | --------- | ------------------------------------------- |
| `value`          | `null`    | the string to show; `null` or `''` is empty |
| `gap`            | `6`       | pixels between tubes                        |
| `digitAspect`    | `0.56`    | width of a digit tube divided by its height |
| `separatorScale` | `0.47`    | width of a separator slot against a digit's |
| `label`          | the value | accessible name for the whole row           |

`style`, `color`, `glow`, `background`, `mesh`, `ghost`, `wire`, `bare` and `pixelRatio` apply to
every tube. `theme` doesn't reach the tubes, so set it on each one:

```ts
row?.tubes.forEach((tube) => tube.setOptions({ theme: 'auto' }));
```

A row has `setValue`, `setOptions`, `resize` and `dispose`, plus the live `tubes`. A new value of the
same length lights other digits in the same tubes. A value of another length makes new tubes, and
those need their theme set again.

## Small tubes

Detail drops away as a tube shrinks, so that the digit stays legible.

| size                           | what is drawn                       |
| ------------------------------ | ----------------------------------- |
| digits at least 64 CSS px tall | everything                          |
| digits under 64 px             | no unlit digits, and a thicker wire |
| digits under 32 px             | a bold digit with little glow       |
| glass under 34 px tall         | no mesh                             |

## Themes

A lit digit needs dark glass to glow against, so the tube stays dark in both themes. The light theme
gives it a heavier shadow and a brighter rim, so it sits on a pale page. `theme: 'auto'` follows the
page's `prefers-color-scheme`.

The tube casts its shadow into a transparent margin, so it can stand on any background.

## 3D scenes

The package doesn't depend on a 3D engine, but exports what one needs to build a tube out of real
wire.

| export                     | gives                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------- |
| `nixieCathodes()`          | the ten digits from front to back, each `{ symbol, path, depth, offset }`          |
| `nixieStyle(style)`        | `{ squash: [x, y], strokeWidth }`, the proportions and wire width of a style       |
| `nixieMesh(width, height)` | the honeycomb over a face of that size, as `{ radius, cells }`                     |
| `glyphPath(symbol)`        | the SVG path of one symbol's wire, separators included                             |
| `GLYPH_VIEWBOX`            | the coordinates those paths use, `{ width: 60, height: 100 }` with y pointing down |
| `NIXIE_WIRE_COLOR`         | the colour of the unlit wire                                                       |

```ts
import { GLYPH_VIEWBOX, nixieCathodes, nixieStyle } from '@glowbox/nixie';

const { strokeWidth } = nixieStyle('classic');
for (const { symbol, path, depth } of nixieCathodes()) {
	// extrude `path` at `strokeWidth`, place it at `depth`, and light the one that matches
}
```

A tube built this way can be seen from every side. For a flat plane in a scene, draw a tube with
`bare: true` and use its canvas as a texture. Its alpha is not premultiplied.

## Pixel data for games

For a game that draws into its own low-resolution raster, the tubes also come as rectangles on whole
pixels.

```ts
import { nixieLevels, nixiePixelText } from '@glowbox/nixie';

const row = nixiePixelText('12:34', { height: 16, colon: blinkOn }); // once per change

// on every frame, with `t` in seconds
const levels = nixieLevels(row, { age: 0.3, seed: 7, t });
row.parts.forEach(({ rects, depth }, i) => {
	const ink = levels[i] > 0 ? glow(levels[i]) : ghost(depth);
	for (const r of rects) fill(ink, x0 + r.x, y0 + r.y, r.w, r.h);
});
```

| export                                               | gives                                                                 |
| ---------------------------------------------------- | --------------------------------------------------------------------- |
| `nixiePixelText(text, { height, gap, colon, wire })` | a row, one tube per character, with `gap` 2 and `colon` on by default |
| `nixiePixels(symbol, height, { wire })`              | one tube                                                              |
| `nixieLevels(layout, { age, seed, t })`              | the light of each part, from 0 for unlit to 1                         |
| `wearLevels`, `wearOf`, `FLICKER_FROM`, `DEAD_AT`    | the wear behind `nixieLevels`                                         |

A layout is `{ width, height, parts }`. Each part is `{ index, symbol, depth, rects, on }`. A digit
tube has ten parts from front to back, and the ones that aren't `on` are the unlit digits to paint
dimly. A separator has one part, as wide as its ink. No pixel belongs to two parts, so they can be
painted in any order.

The wire is 1 px wide, or 2 px from a height of 48. The digits read as a nixie tube from 16 px. At 11
px they are drawn by hand, and the unlit stack is only a smudge. A height that isn't a number throws a
`RangeError`.

As `age` goes from 0 to 1 the digits dim. Past 0.7 the most worn one flickers, and from 0.95 it is
dead. The same `seed` and `t` always give the same light.

MIT licensed.
