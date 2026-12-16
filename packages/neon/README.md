# @glowbox/neon

**▶ [Live demo](https://eetu.github.io/glowbox/neon)**

A neon sign drawn on a canvas. CSS `text-shadow` can make any font glow, but a neon sign is made of
glass, and this package draws the glass. The letters are bent tubes that you can still see when the
power is off. They flicker and catch when the sign comes on, they wear out one by one, and the
transformer can hum. The package has no dependencies.

```sh
npm install @glowbox/neon
```

```ts
import { createNeonSign } from '@glowbox/neon';

const canvas = document.querySelector('canvas')!;
const sign = createNeonSign(canvas, { text: 'Cocktails', gas: 'rose', sound: true });

sign?.power(false); // dark glass on the wall
sign?.power(true); // the tubes light again, with the flicker
```

Size the canvas with CSS, and the sign redraws when that box changes. Nothing runs while the light is
steady. `createNeonSign` returns `null` when the browser can't give a 2D canvas, which is why the
calls use `?.`.

The sign is also a component in [@glowbox/svelte](https://www.npmjs.com/package/@glowbox/svelte),
[@glowbox/react](https://www.npmjs.com/package/@glowbox/react) and
[@glowbox/vue](https://www.npmjs.com/package/@glowbox/vue).

## Options

`setOptions(patch)` changes any of these on a running sign.

### Text and layout

| option          | default    | what it does                                                                    |
| --------------- | ---------- | ------------------------------------------------------------------------------- |
| `text`          | `''`       | the text, with `\n` between lines                                               |
| `font`          | `'script'` | joined handwriting, `'sans'` for block letters, or a [font of your own](#fonts) |
| `art`           | none       | drawings behind or beside the text (see [Artwork](#artwork))                    |
| `align`         | `'center'` | or `'left'` or `'right'`                                                        |
| `lineSpacing`   | `1.1`      | distance between lines, as a multiple of the font's height; at least 0.5        |
| `lineScale`     | `1`        | letter size for each line, as an array; the tube keeps its width                |
| `letterSpacing` | `0`        | extra space between letters as a share of capital height; pulls script apart    |
| `tilt`          | `0`        | angle of the text in degrees; negative rises to the right                       |
| `padding`       | `0.08`     | margin as a share of the canvas, 0 to 0.4                                       |
| `outline`       | `false`    | bends the tube around each letter (see [Painted letters](#painted-letters))     |
| `tubes`         | `'auto'`   | how much text one tube covers (see [Tubes](#tubes))                             |

### Colour

| option      | default          | what it does                                                                    |
| ----------- | ---------------- | ------------------------------------------------------------------------------- |
| `gas`       | `'neon'`         | what is in the glass (see [Gases](#gases))                                      |
| `color`     | from the gas     | one colour, or an array with one for each line; `null` goes back to the gas     |
| `wordColor` | none             | an array with a colour for each word; `null` leaves a word as it was            |
| `glow`      | `0.7`            | glow strength, 0 to 1                                                           |
| `polarity`  | `'emit'`         | `'absorb'` darkens the wall where the tubes are (see [Pale walls](#pale-walls)) |
| `wall`      | by `polarity`    | the wall behind the sign; `null` for a transparent canvas                       |
| `face`      | none             | painted letters under the tubes (see [Painted letters](#painted-letters))       |
| `glass`     | to suit the wall | colour of the unlit tube; the gas tints it                                      |
| `electrode` | to suit the wall | colour of the metal caps at the ends of a tube                                  |
| `theme`     | `'dark'`         | `'light'` or `'auto'` (see [Themes](#themes))                                   |

### Power and movement

| option     | default    | what it does                                                     |
| ---------- | ---------- | ---------------------------------------------------------------- |
| `on`       | `true`     | the power; unlit glass stays visible when off                    |
| `lineOn`   | all on     | a switch for each line, as an array                              |
| `wordOn`   | all on     | a switch for each word, as an array                              |
| `program`  | `'steady'` | `'flash'`, `'chase'` or `'reveal'` (see [Programs](#programs))   |
| `speed`    | `1`        | speed of the program, 0.1 to 8                                   |
| `strikeMs` | `900`      | how long a tube takes to light, in milliseconds; `0` for instant |
| `age`      | `0`        | wear, 0 to 1 (see [Wear and faults](#wear-and-faults))           |
| `flicker`  | `0`        | how often tubes dip at random, 0 to 1                            |
| `tired`    | `false`    | a failing transformer that drops the whole sign now and then     |

### Sound and page

| option       | default       | what it does                                                                   |
| ------------ | ------------- | ------------------------------------------------------------------------------ |
| `sound`      | off           | `true` (volume 0.5), or a volume from 0 to 1                                   |
| `mains`      | `50`          | mains frequency in Hz, 50 or 60; the hum is at twice this                      |
| `pixelRatio` | `2`           | upper limit on `devicePixelRatio`                                              |
| `label`      | `'neon sign'` | accessible name, followed by the text; `''` hides the sign from screen readers |

A colour is any CSS colour string or an `[r, g, b]` array of numbers from 0 to 1. In `color`, `face`,
`outline` and `lineScale`, an array shorter than the text starts over from the first entry. In
`lineOn` and `wordOn`, a missing entry means on.

A sign is drawn with a simpler glow and without electrodes when its letters are less than 28 CSS px
tall or it has more than 24 tubes. Below 13 px the glow is simpler still.

Under `prefers-reduced-motion` every program is steady, tubes light at once, and `flicker` and `tired`
do nothing.

## Methods

| method                        | what it does                                                                 |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `setText(text)`               | makes new tubes and lights them; the same text again does nothing            |
| `power(on)`                   | switches the sign off, or on with a new flicker                              |
| `jolt(tube?)`                 | makes one lit tube stutter, or the whole sign without a number               |
| `sectionAt(clientX, clientY)` | returns the number of the tube at a point in the viewport, or `null`         |
| `sectionRect(tube)`           | returns the tube's `{ left, top, width, height }` in the viewport, or `null` |
| `setOptions(patch)`           | changes any option                                                           |
| `resize()`                    | fits the canvas again; runs by itself when the canvas box changes            |
| `snapshot()`                  | returns a PNG data URL                                                       |
| `dispose()`                   | stops for good; later calls do nothing                                       |

A new sign starts lit. To show the tubes catching when the page loads, create it with `on: false` and
call `power(true)`.

## Tubes

A tube, called a section in the API, lights, flickers, wears out and dies as one. `tubes` decides how
much text goes into each:

| `tubes`   | one tube for each                                                      |
| --------- | ---------------------------------------------------------------------- |
| `'auto'`  | word, unless the font says otherwise                                   |
| `'word'`  | word                                                                   |
| `'glyph'` | letter; pick this to have one letter go dark, or to chase along a word |
| `'line'`  | line                                                                   |

`lineOn` switches whole lines. `wordOn` and `wordColor` count the words through the whole text, so
in a motel sign HOTEL is 0, NO is 1 and VACANCY is 2:

```ts
const motel = createNeonSign(canvas, {
	text: 'HOTEL\nNO VACANCY',
	font: 'sans',
	lineScale: [2, 1],
	color: '#4aa8ff',
	wordColor: [null, '#ff3b30', null],
	wordOn: [true, false, true] // NO is dark, and the rest stays lit
});
motel?.setOptions({ wordOn: [true, true, true] }); // NO lights with a flicker
```

With `tubes: 'line'`, a whole line follows the switch and colour of its first word.

## Gases

The gas sets the colour of the light, how white the middle of the tube burns and the tint of the
unlit glass.

| `gas`      | lit         | unlit                     |
| ---------- | ----------- | ------------------------- |
| `'neon'`   | red-orange  | clear glass, faintly warm |
| `'argon'`  | pale blue   | clear glass, faintly blue |
| `'helium'` | salmon pink | clear glass, faintly pink |
| `'co2'`    | cool white  | clear glass, grey         |
| `'green'`  | green       | visible green coating     |
| `'gold'`   | gold        | visible gold coating      |
| `'rose'`   | pink        | visible pink coating      |

`color` replaces the colour of the light, and the gas still decides the rest. The values are exported
as `GASES`.

## Fonts

Both built-in fonts cover printable ASCII. Other characters are skipped, with a warning in the
console.

A font of your own is a `NeonFont`, made of lines that the tube follows rather than filled shapes. A
font with one character can hold a logo.

```ts
const font: NeonFont = {
	capHeight: 21, // the size that everything else is relative to
	ascent: 21,
	descent: 7,
	glyphs: { A: { adv: 18, strokes: pathToStrokes('M1 0 L9 -21 L17 0 M4 -7 H14') } }
};
```

Coordinates have y pointing down and the baseline at 0, and `adv` is the distance to the next
character. `grouping: 'glyph'` gives the font one tube for each letter under `tubes: 'auto'`, and
`license` can hold a notice that has to travel with the font. `pathToStrokes(d)` turns SVG path data
into strokes, and throws if the data is malformed.

The built-in fonts are the Hershey Fonts, originally created by Dr. A. V. Hershey while working at the
U. S. National Bureau of Standards. The format of the font data was originally created by James Hurt,
Cognition, Inc. This notice is exported as `HERSHEY_LICENSE`, and the full terms are in
`LICENSE-hershey` in the package.

## Artwork

`art` adds drawings to the sign, such as a martini glass beside the word.

```ts
createNeonSign(canvas, {
	text: 'dice',
	gas: 'co2',
	art: [
		{ d: DIE_LEFT, place: 'left', rotate: -12, color: '#ff3355' },
		{ d: DIE_RIGHT, place: 'right', rotate: 9, color: '#7cd5ff' }
	]
});
```

| field          | default     | what it does                                                            |
| -------------- | ----------- | ----------------------------------------------------------------------- |
| `d`            | required    | SVG path data as one string or several, or arrays of `[x, y]` points    |
| `place`        | `'behind'`  | or `'left'`, `'right'`, `'above'` or `'below'` the text                 |
| `size`         | by `place`  | height compared to the text: 1.5 behind, 1 beside, 0.7 above or below   |
| `dx`, `dy`     | `0`         | moves the piece, measured in text heights with y pointing down          |
| `rotate`       | `0`         | angle in degrees, clockwise                                             |
| `gas`, `color` | as the sign | colour of this piece; a `color` array on the sign doesn't reach artwork |
| `face`         | none        | paint under this piece                                                  |
| `polarity`     | as the sign | lets one piece darken the wall while the rest of the sign glows         |
| `tubes`        | `'piece'`   | `'path'` makes a tube of each part of the path                          |
| `frame`        | none        | `[width, height]` of a drawing shared by several pieces                 |
| `steady`       | `false`     | keeps the piece lit while a program blinks the rest                     |
| `opaque`       | `false`     | hides the tubes behind the closed shapes of this piece                  |

- Draw the line the tube should follow. The outline of a filled icon gives a double tube.
- Round the corners in the drawing. Only the corners of text are rounded for you.
- A flat piece, such as an underline, is sized by its width instead of its height.
- To split one drawing into several colours, give all the pieces the same `frame` and placement, and
  they stay lined up.
- For two overlapping dice, put the rear one first in the list and make the front one `opaque`. The
  rear tube ends just short of the front one. A tube that is completely covered disappears.
- Path data that can't be read throws, and the sign stays as it was.

## Painted letters

`face` paints each letter on the wall as a broad shape under its tube, like the lettering of an old
cinema. The paint is visible when the tube is off, and catches its light when it is on. Give one
colour, or an array with one for each line where `null` skips a line. An absorbing tube gives no
light, so paint under it doesn't change.

`outline: true` bends the tube around the edge of each letter instead of along its middle. It also
takes an array with one entry for each line, though artwork follows only the single `true`. Outlined
letters are wider, so add a little `letterSpacing`. Artwork with sharp corners doesn't outline well.

```ts
createNeonSign(canvas, {
	text: 'HOTEL\nNO VACANCY',
	font: 'sans',
	face: ['#e8e4da', null],
	outline: [true, false],
	letterSpacing: 0.15
});
```

## Pale walls

A glow can't show against white. `polarity: 'absorb'` is made up for that case: the tube darkens the
wall as if its light were ink, with the same glow, bright core and flicker.

```ts
createNeonSign(canvas, { text: 'dice', polarity: 'absorb' }); // on a near-white wall
```

- Each gas has an ink of its own. White `'co2'` becomes almost black.
- A colour you set is used as the ink itself. A pale colour leaves a faint mark and a saturated one a
  deep mark, so two tubes keep their difference in both polarities.
- The wall is near-black for `'emit'` and near-white for `'absorb'`, unless you set it. `wall: null`
  with `'absorb'` expects something pale behind the canvas.
- `glass` and `electrode` default to whatever shows up against the wall.

## Programs

| `program`  | what happens                                                                            |
| ---------- | --------------------------------------------------------------------------------------- |
| `'steady'` | the light stays on                                                                      |
| `'flash'`  | the whole sign blinks                                                                   |
| `'chase'`  | a dark gap runs along the tubes, at every fourth one; it needs several tubes to show    |
| `'reveal'` | tubes light one after another on `power(true)` and `setText`, with artwork behind first |

For photosensitive visitors, no tube blinks more than about three times a second, whatever `speed` is.

## Wear and faults

With `age` above 0 the tubes dim unevenly. Past about 0.7 the most worn one flickers, and from about
0.95 it is dead glass and the next one flickers instead. For a sign with one dead letter, use
`tubes: 'glyph'`.

`tired: true` makes the whole sign drop out every 3 to 9 seconds for about a second, and then light
again tube by tube.

## Clicks

The sign adds no event listeners. Listen on the canvas and ask `sectionAt` which tube was hit:

```ts
canvas.addEventListener('pointerdown', (e) => {
	const tube = sign?.sectionAt(e.clientX, e.clientY);
	if (tube != null) sign?.jolt(tube);
});
```

`jolt` dips the tube and lets it catch again, and the hum dips with it. Dark and dead tubes don't
react. Reduced motion leaves only the dip.

Screen readers see the sign as an image. If tapping a tube does something that matters, put a real
button over it, at the place `sectionRect` gives.

## Sound

The hum follows the light. It fades in as the tubes catch, dips with a worn tube and stops when the
sign goes dark. Each tube also makes a faint tick as it lights. Browsers allow sound only after the
visitor has clicked or typed. The sign waits for that by itself, and is silent in a hidden tab.

`createHum({ volume, base })` is the hum on its own, with a `volume` of 0.5 and a `base` pitch of 100
Hz. `setLevel(level)` from 0 to 1 drives it, and it also has `setVolume(volume)` and `dispose()`.
`createMechSound` is exported too, and described in the
[@glowbox/flip-dot README](https://github.com/eetu/glowbox/tree/main/packages/flip-dot#sound).

## Themes

| theme     | `polarity` | `wall`     |
| --------- | ---------- | ---------- |
| `'dark'`  | `'emit'`   | near-black |
| `'light'` | `'absorb'` | near-white |

`theme: 'auto'` follows the page's `prefers-color-scheme`. If you set `polarity` or `wall` yourself,
your value stays through every theme change.

## 3D scenes

`layoutTubes(text, font, options)` returns the tubes as lines to extrude in a 3D engine. Each section
has rounded `strokes` and the two `ends` where its electrodes go. Coordinates are in font units with y
pointing down and the first baseline at 0, and a capital in the built-in fonts is 21 units tall. The
options are those under [Text and layout](#text-and-layout) except `text`, `font` and `padding`. It
runs in Node too.

## Pixel data for games

For a game that draws into its own low-resolution raster, the tubes also come as rectangles on whole
pixels.

```ts
import { neonLevels, neonPixels } from '@glowbox/neon';

const sign = neonPixels('OPEN', { capHeight: 9, font: 'sans', letterSpacing: 1 / 8 });

// on every frame, with `t` in seconds
const levels = neonLevels(sign, t, { seed: 7, age: 0.8, on: dusk });
sign.parts.forEach(({ rects }, i) => {
	for (const r of rects) fill(levels[i] ? lit(levels[i]) : ghost, x0 + r.x, y0 + r.y, r.w, r.h);
});
```

`neonPixels(text, options)` takes `capHeight` in pixels, `font`, a tube width `stroke` (1), and the
same options as `layoutTubes` except `outline`. It returns `{ width, height, parts }`, with a part
`{ rects, ends, line, word, art, steady }` for each tube. `ends` are the metal electrodes, which never
light. A `capHeight` below 1 or a size that isn't a finite number throws a `RangeError`.

`neonLevels(layout, t, options)` returns the light of each part at a time in seconds. 0 is unlit glass
to paint dimly, 1 is lit, and a tube reaches 1.15 for a moment as it catches.

| option             | default         | what it does                                                                  |
| ------------------ | --------------- | ----------------------------------------------------------------------------- |
| `seed`             | `0`             | picks which tubes wear and how they flicker; the same seed repeats exactly    |
| `age`              | `0`             | wear, 0 to 1                                                                  |
| `program`, `speed` | `'steady'`, `1` | as on the canvas, with the same speed limit                                   |
| `strikeMs`         | `900`           | how long a tube takes to light                                                |
| `on`               | `true`          | `true`, `false`, or the time the sign was switched on, so it lights from then |
| `lineOn`, `wordOn` | all on          | the same for each line and word                                               |

The smallest sizes that read well:

| letters                | `capHeight` | note                                                                                    |
| ---------------------- | ----------- | --------------------------------------------------------------------------------------- |
| `'sans'` capitals      | 7 px        | add a pixel between letters with `letterSpacing: 1 / (capHeight - 1)`, or T and E merge |
| `'sans'` small letters | 9 px        |                                                                                         |
| `'script'`             | 16 px       | small letters are then 7 px tall                                                        |

The data has no glow, bright core, absorbing ink or outlines. At one pixel wide a tube looks like a
thin font until something glows, so treat the lit rectangles as light sources in your scene. Paint the
electrodes dimly or leave them out.

MIT licensed.
