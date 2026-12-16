# @glowbox/vfd

**▶ [Live demo](https://eetu.github.io/glowbox/vfd)**

A vacuum-fluorescent display panel drawn on a canvas, like the front of a 1990s stereo. The panel
holds digits, word lights, a spectrum analyser, icons and a tuning dial. With CSS and a web font you
could lay out the same parts. Here they all sit behind one sheet of glass, so they dim together,
leave a short trail when they go out and wear out like one tube. The package has no dependencies.

```sh
npm install @glowbox/vfd
```

```ts
import { createVfdPanel } from '@glowbox/vfd';

const canvas = document.querySelector('canvas')!;
const panel = createVfdPanel(canvas, {
	frame: [320, 64], // the size that every x, y, w and h below is measured in
	layout: [
		{ kind: 'digits', name: 'main', chars: 8, x: 8, y: 8, w: 150, h: 30 },
		{ kind: 'legend', name: 'st', text: 'ST', x: 170, y: 6, w: 12, h: 8 },
		{ kind: 'bars', name: 'spec', bands: 12, rows: 8, peakHold: true, x: 196, y: 8, w: 116, h: 40 }
	]
});

panel?.set('main', 'FM 98.50');
panel?.light('st', true);
panel?.setBars('spec', levels); // one number from 0 to 1 for each band
```

Size the canvas with CSS, and the panel redraws when that box changes. Nothing runs while the picture
is still. `createVfdPanel` returns `null` when the browser can't give a 2D canvas, which is why the
calls use `?.`.

The panel is also a component in [@glowbox/svelte](https://www.npmjs.com/package/@glowbox/svelte),
[@glowbox/react](https://www.npmjs.com/package/@glowbox/react) and
[@glowbox/vue](https://www.npmjs.com/package/@glowbox/vue).

## Elements

`layout` lists the parts of the panel. Each part is called an element, and the name you give it is how
you control it later.

| `kind`   | what it is                                  | controlled with                    |
| -------- | ------------------------------------------- | ---------------------------------- |
| `digits` | a row of characters                         | `set(name, text)`                  |
| `legend` | a word that lights as a whole               | `light(name, on)`                  |
| `bars`   | a spectrum analyser or level meter          | `setBars(name, levels)`            |
| `icon`   | a shape from SVG path data                  | `light(name, on)`                  |
| `scale`  | a tuning dial with a cursor                 | `set(name, position)`, from 0 to 1 |
| `dots`   | a grid of dots for pictures and moving text | `setDots(name, picture)`           |
| `rule`   | printed lines and boxes                     | nothing, because it never lights   |

Every element needs a `name` that no other element has, and a box in `x`, `y`, `w` and `h`. Two fields
are optional on all of them: `phosphor` picks another light source from the
[panel options](#panel-options), and `color` sets any colour. A missing or repeated name, a missing
box, a frame without a size and unreadable icon data all throw.

### `digits`

| field      | default     | what it does                                                 |
| ---------- | ----------- | ------------------------------------------------------------ |
| `chars`    | required    | number of characters; longer text is cut                     |
| `glyphs`   | `'14seg'`   | `'7seg'` for numbers, `'16seg'`, or `'matrix'` for 5×7 dots  |
| `value`    | none        | text to start with                                           |
| `align`    | `'left'`    | or `'right'`                                                 |
| `slant`    | by `glyphs` | leans the characters; on for segments and off for dots       |
| `tracking` | `0.16`      | space between characters as a share of one character's width |

In the segment styles `.` and `:` light up beside the character before them and take no space, so
`'FM 98.50'` fits in 8 characters. With `'matrix'` they take a place like any other character.

### `legend`

| field     | default    | what it does                                               |
| --------- | ---------- | ---------------------------------------------------------- |
| `text`    | required   | the word                                                   |
| `on`      | `false`    | lit from the start                                         |
| `printed` | `false`    | ink on the glass that never lights, for labels and numbers |
| `align`   | `'center'` | or `'left'` or `'right'`                                   |

### `bars`

| field      | default    | what it does                                                         |
| ---------- | ---------- | -------------------------------------------------------------------- |
| `bands`    | required   | number of columns                                                    |
| `rows`     | required   | blocks in each column                                                |
| `peakHold` | `false`    | leaves a block at the highest level, which then falls slowly         |
| `peakFall` | `4`        | how fast that block falls, in rows per second                        |
| `wedge`    | `false`    | makes the columns taller towards the right, from 55 % to full height |
| `scale`    | none       | printed labels along the bottom, in the lowest fifth of the box      |
| `from`     | `'bottom'` | `'left'` for a horizontal meter                                      |

### `icon`

| field   | default  | what it does                                                                   |
| ------- | -------- | ------------------------------------------------------------------------------ |
| `d`     | required | SVG path data, as one string or several                                        |
| `on`    | `false`  | lit from the start                                                             |
| `frame` | none     | `[width, height]` of a drawing shared by several icons, which then need no box |

The path is filled, so data from any vector editor works, with holes where the drawing has them. Icons
that share a `frame` keep their places, which lets you cut one drawing into many lights.

### `scale`

| field    | default | what it does                                                      |
| -------- | ------- | ----------------------------------------------------------------- |
| `ticks`  | none    | printed marks, as a count or an array of positions from 0 to 1    |
| `labels` | none    | printed text, as an array of `{ at, text }` with `at` from 0 to 1 |
| `steps`  | `24`    | number of places the cursor can be in                             |
| `value`  | none    | position to start with                                            |

The cursor is a row of fixed blocks, and `set` lights the nearest one.

### `dots`

| field  | default    | what it does                                    |
| ------ | ---------- | ----------------------------------------------- |
| `cols` | required   | dots across                                     |
| `rows` | required   | dots down                                       |
| `gap`  | `0.14`     | space between dots as a share of their distance |
| `dot`  | `'square'` | or `'round'`                                    |

`setDots` takes brightness from 0 to 1, as an array row by row from the top left or as a function of
`(x, y)`. Values between 0 and 1 work, so a grey picture needs no dithering. Use `dots` for text that
scrolls smoothly, because `digits` can only move by a whole character.

### `rule`

| field    | default  | what it does                                             |
| -------- | -------- | -------------------------------------------------------- |
| `shape`  | `'line'` | or `'box'` for an outline, or `'fill'` for a solid block |
| `weight` | `0.8`    | thickness of the line                                    |

## Panel options

| option        | default           | what it does                                                                                  |
| ------------- | ----------------- | --------------------------------------------------------------------------------------------- |
| `frame`       | `[320, 64]`       | size of the design; it is fitted into the canvas without stretching                           |
| `layout`      | `[]`              | the [elements](#elements)                                                                     |
| `phosphor`    | `'zn-o'`          | colour of the light: cyan-green, or `'blue'`, `'amber'` or `'white'`                          |
| `filter`      | `'green'`         | the tinted glass in front: also `'smoke'`, `'amber'`, `'none'` or any colour                  |
| `zones`       | none              | areas with another filter, as `{ x, y, w, h, filter }`                                        |
| `brightness`  | `1`               | the dimmer, 0 to 1                                                                            |
| `persistence` | `0.05`            | length of the trail when a light goes out, 0 to 1                                             |
| `glow`        | `0.7`             | glow strength, 0 to 1                                                                         |
| `filament`    | `true`            | fine wires across the glass                                                                   |
| `grid`        | `true`            | fine mesh across the glass                                                                    |
| `age`         | `0`               | wear, 0 to 1 (see [Wear](#wear))                                                              |
| `on`          | `true`            | the power; unlit shapes and print stay visible when off                                       |
| `selfTest`    | `true`            | lights everything for about a second when the power comes on                                  |
| `bezel`       | by `theme`        | strip around the glass; `null` for none                                                       |
| `glass`       | from the filter   | colour of the dark glass                                                                      |
| `theme`       | `'dark'`          | `'light'` or `'auto'` (see [Themes](#themes))                                                 |
| `pixelRatio`  | `2`               | upper limit on `devicePixelRatio`                                                             |
| `label`       | `'display panel'` | accessible name, followed by the text and lit words; `''` hides the panel from screen readers |

A colour is any CSS colour string or an `[r, g, b]` array of numbers from 0 to 1.

- **Filter.** The tint also hides the unlit shapes, and `'none'` shows all of them. A colour works
  as a tint of that colour, as dense as `'green'`.
- **Zones.** Green glass can't pass red, so a red light needs a zone with a red filter over it. Where
  two zones overlap, the later one is used.
- **Dimmer.** The dimming isn't linear. `1`, `0.55` and `0.25` match the three positions of a real
  dimmer button. At `0` the unlit shapes and print are still visible.
- **Trail.** The default fades in about 37 ms, or two frames. From about 0.45, old text shows
  through the new text.

When the glass is less than 34 CSS px on its shorter side, the glow, wires, mesh and unlit shapes are
left out. Under `prefers-reduced-motion` there is no trail, and the self-test finishes at once.

## Methods

| method                        | what it does                                                                      |
| ----------------------------- | --------------------------------------------------------------------------------- |
| `set(name, value)`            | shows text in `digits`, or moves the cursor of a `scale`                          |
| `light(name, on)`             | switches a `legend` or an `icon`                                                  |
| `setBars(name, levels)`       | sets the level of each band                                                       |
| `setDots(name, picture)`      | shows a picture in `dots`                                                         |
| `clear(name?)`                | stops driving one element, or all of them                                         |
| `power(on)`                   | switches the panel, with the self-test when it comes on                           |
| `selfTest()`                  | lights everything for about a second                                              |
| `setLayout(layout, frame?)`   | replaces the elements; those that keep their name keep what they show             |
| `setOptions(patch)`           | changes any option except `layout` and `frame`                                    |
| `elementAt(clientX, clientY)` | returns the name of the element at a point in the viewport, or `null`             |
| `elementRect(name)`           | returns the element's `{ left, top, width, height }` within the canvas, or `null` |
| `resize()`                    | fits the canvas again; runs by itself when the canvas box changes                 |
| `snapshot()`                  | returns a PNG data URL                                                            |
| `dispose()`                   | stops for good; later calls do nothing                                            |

- An unknown name, or the wrong method for an element, gives one warning in the console.
- `setBars` and `setDots` copy an array, so you can reuse it. A function given to `setDots` is kept
  and called on every frame. If it throws, the element goes dark with a warning.
- `clear` is different from setting everything to 0. Bars with `peakHold` would keep a lit block on
  the bottom row, and a dial would keep its cursor at the left end.
- `setLayout` is slow compared with the other calls, so don't call it on every frame. The same array
  and frame again does nothing.

### Clicks

The panel adds no event listeners. Listen on the canvas and ask `elementAt` which element was hit. It
goes by the shapes as they are drawn, and skips anything that is only printed.

`elementRect` is measured from the corner of the canvas. In the other glowbox packages the same kind
of method is measured from the viewport, so here you add the canvas's position yourself:

```ts
canvas.addEventListener('click', (e) => {
	const name = panel?.elementAt(e.clientX, e.clientY);
	const rect = name && panel?.elementRect(name);
	if (!rect) return;
	const box = canvas.getBoundingClientRect();
	tooltip.style.left = `${box.left + rect.left}px`;
	tooltip.style.top = `${box.top + rect.top}px`;
});
```

## Wear

With `age` above 0 the lights dim unevenly. From about 0.6 a vertical band across the whole panel goes
dim, and from about 0.85 a second one does. Past 0.7 the most worn light flickers, and from 0.95 it is
dead.

## Themes

The glass is dark in both themes, because the lights need it. Only the strip around it changes:
`bezel` is `'#15171a'` in the dark theme and `'#b9bcc2'` in the light one, like the brushed metal of
a 1970s receiver. `theme: 'auto'` follows the page's `prefers-color-scheme`. A `bezel` you set
yourself stays through every theme change.

## Performance

The cost follows the number of lights. Each dot of a `dots` or `'matrix'` element counts as one, so a
120×7 ticker has 840 and a full stereo front about 1200. `scripts/bench-vfd.mjs` in the repository
measures it on your machine.

## 3D scenes

`compilePanel(frame, layout)` returns every light as polygons, and runs in Node too. Extrude them in
a 3D engine, and use `driveElement` to find out which ones a value lights. `cellGeometry` and
`matrixGeometry` give the shapes of a single character, `pathToPolys` turns SVG path data into
polygons, and `PHOSPHORS` and `FILTERS` hold the colours.

## Pixel data for games

For a game that draws into its own low-resolution raster, the panel also comes as rectangles on whole
pixels.

```ts
import { compilePixelPanel, PHOSPHORS, stepPhosphor, vfdLevels, vfdTargets } from '@glowbox/vfd';

const panel = compilePixelPanel(
	[60, 18],
	[
		{ kind: 'digits', name: 'clock', chars: 4, glyphs: '7seg', x: 2, y: 2, w: 40, h: 14 },
		{ kind: 'legend', name: 'st', text: 'ST', x: 46, y: 2, w: 11, h: 7 }
	]
);
const levels = new Float32Array(panel.parts.length);

// on every frame, with `dt` and `t` in seconds
stepPhosphor(levels, vfdTargets(panel, { clock: '12:34', st: true }), dt);
const shown = vfdLevels(panel, levels, { brightness, age, seed, t });
panel.parts.forEach(({ rects, printed }, i) => {
	const colour = printed ? ink : mix(ghost, PHOSPHORS['zn-o'].color, shown[i]);
	for (const r of rects) fill(colour, x0 + r.x, y0 + r.y, r.w, r.h);
});
```

| export                                          | what it does                                                                        |
| ----------------------------------------------- | ----------------------------------------------------------------------------------- |
| `compilePixelPanel(frame, layout)`              | returns `{ width, height, parts }` from the same kind of layout, measured in pixels |
| `vfdTargets(panel, values, { selfTest }, out?)` | says which parts should be lit, from values by element name                         |
| `stepPhosphor(levels, targets, dt, options)`    | moves `levels` towards the targets, with `persistence` (0.05) and `phosphor`        |
| `vfdLevels(panel, levels, options, out?)`       | applies `brightness` (1) and wear from `age`, `seed` and `t` (all 0)                |

- Each part is `{ rects, el, cell, sub, col, printed }`, where `el` is the element's place in the
  layout and `cell` and `sub` say which character and segment it is. Level 0 is an unlit shape to
  paint dimly.
- `values` takes a string for `digits`, a boolean for a `legend`, an array for `bars`, and an array or
  function for `dots`. An unknown name throws. For bars with peaks, pass an `ElementState` and step it
  with `fallPeaks`.
- Only `digits` with `'7seg'` or `'matrix'`, `legend`, `bars`, `dots` and `rule` work. Anything else
  throws, and so do `digits` without `glyphs`, because the default is `'14seg'`.
- A box that is too small throws too. A character needs at least 6×6 px as `'7seg'` and 6×7 px as
  `'matrix'`, and a `legend` needs a height of 7 px.
- Digits are upright. Text uses a 5×7 font at the largest whole size that fits.
- At one pixel a dot, the dots touch. `'matrix'` characters get a gap between dots from 3 px a dot,
  and `dots` from 2 px.
- The filter isn't applied. Multiply by `FILTERS[name].tint` for its colour.

MIT licensed.
