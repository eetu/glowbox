# @glowbox/lcd

**▶ [Live demo](https://eetu.github.io/glowbox/lcd)**

A character LCD drawn on a canvas, like the 16×2 modules used with an Arduino. A web font can imitate
the letters, but this package also imitates the liquid crystal. Dots darken and clear slowly, so
changing text leaves a faint trail, and a contrast set too high brings up streaks. The dark ink on a
pale panel suits a light page. The package has no dependencies.

```sh
npm install @glowbox/lcd
```

```ts
import { createLcdModule } from '@glowbox/lcd';

const canvas = document.querySelector('canvas')!;
const lcd = createLcdModule(canvas, { cols: 16, rows: 2, text: 'HELLO\nWORLD', cursor: 'block' });

lcd?.setLine(1, 'READY>');
lcd?.setCursor(6, 1);
```

Size the canvas with CSS, and the display redraws when that box changes. `createLcdModule` returns
`null` when the browser can't give a 2D canvas, which is why the calls use `?.`.

The display is also a component in [@glowbox/svelte](https://www.npmjs.com/package/@glowbox/svelte),
[@glowbox/react](https://www.npmjs.com/package/@glowbox/react) and
[@glowbox/vue](https://www.npmjs.com/package/@glowbox/vue).

## Options

| option       | default         | what it does                                                                      |
| ------------ | --------------- | --------------------------------------------------------------------------------- |
| `cols`       | `16`            | characters across                                                                 |
| `rows`       | `2`             | rows of characters                                                                |
| `text`       | `''`            | a string with `\n` between rows, or an array with one string per row              |
| `panel`      | `'green'`       | `'white'`, or `'blue'` with light text (see [Panels](#panels))                    |
| `backlight`  | `true`          | `false`, or a level from 0 to 1                                                   |
| `contrast`   | `0.8`           | 0 to 1; unlit dots darken and streaks appear past about 0.85                      |
| `response`   | `0.4`           | how slowly the dots change, 0 to 1; `0` for at once                               |
| `ghost`      | `true`          | shows the dots that are off                                                       |
| `cursor`     | `'none'`        | `'line'` for a steady underline, `'block'` for a blinking block                   |
| `glyphs`     | none            | more characters (see [Characters](#characters)); `null` removes them              |
| `age`        | `0`             | wear, 0 to 1 (see [Wear](#wear))                                                  |
| `on`         | `true`          | the power; the text fades out slowly when it goes off                             |
| `boot`       | `true`          | shows the top row as solid blocks for 0.8 seconds at power-on                     |
| `bezel`      | by `theme`      | frame around the glass; `null` for none                                           |
| `bezelWidth` | `3`             | thickness of the frame, measured in dots, up to 16; `0` for none                  |
| `theme`      | `'dark'`        | `'light'` or `'auto'` (see [Themes](#themes))                                     |
| `pixelRatio` | `2`             | upper limit on `devicePixelRatio`                                                 |
| `label`      | `'lcd display'` | accessible name, followed by the text; `''` hides the display from screen readers |

A colour is any CSS colour string or an `[r, g, b]` array of numbers from 0 to 1.

Text that is too long for a row is cut. If you reduce `cols` or `rows`, the text that no longer fits
is gone, and doesn't come back when you increase them again.

At the default `response` a dot takes about 100 ms to darken and 180 ms to clear. Under
`prefers-reduced-motion` the solid blocks at power-on are skipped and the block cursor doesn't blink.

### Panels

| `panel`   | looks like                                                 |
| --------- | ---------------------------------------------------------- |
| `'green'` | dark text on yellow-green, readable without the backlight  |
| `'white'` | dark text on pale grey, readable without the backlight     |
| `'blue'`  | light text on blue; nearly invisible without the backlight |

The panel's colours are exported as `PANELS`.

## Methods

| method                     | what it does                                                                      |
| -------------------------- | --------------------------------------------------------------------------------- |
| `setText(text)`            | fills the display from a string with `\n` between rows, or an array of strings    |
| `setLine(row, text)`       | fills one row                                                                     |
| `setCursor(col, row)`      | moves the cursor, which shows only if `cursor` is set                             |
| `setGlyph(slot, rows)`     | defines a character (see [Characters](#characters))                               |
| `power(on)`                | switches the display on or off                                                    |
| `cellAt(clientX, clientY)` | returns the `{ x, y }` of the character at a point in the viewport, or `null`     |
| `cellRect(x, y)`           | returns the character's `{ left, top, width, height }` in the viewport, or `null` |
| `setOptions(patch)`        | changes any option                                                                |
| `resize()`                 | fits the canvas again; runs by itself when the canvas box changes                 |
| `snapshot()`               | returns a PNG data URL                                                            |
| `dispose()`                | stops for good; later calls do nothing                                            |

## Characters

The display knows printable ASCII. `repertoire5x7()` lists the characters.

For Nordic and Western European letters, add the table that comes with the package. It is left out of
your bundle if you don't import it.

```ts
import { createLcdModule, LATIN_5X7 } from '@glowbox/lcd';

createLcdModule(canvas, { glyphs: LATIN_5X7 }); // Å Ä Ö å ä ö Ø ø Æ æ Ü ü ß É é Ñ ñ Ç ç °
```

A table of your own maps each character to a drawing of 7 rows with 5 characters each, where `#` is a
dark dot. `compile5x7` turns such a drawing into numbers.

`setGlyph` defines up to eight characters in slots 0 to 7, as on the real chip. The text uses them
as the characters `\u0000` to `\u0007`, and they go before any other character with that code.

```ts
// Eight rows of five bits each. The highest bit is the leftmost dot.
lcd?.setGlyph(0, [0, 0, 0, 0b11111, 0b11111, 0b11111, 0b11111, 0]);
lcd?.setText('LEVEL ' + '\u0000'.repeat(5));
```

## Wear

With `age` above 0 the text dims. As it grows, one column of dots starts to flicker, and then it goes
blank from top to bottom.

## Themes

A theme only changes the frame. `bezel` is `'#14161a'` in the dark theme and `'#c6c2b7'` in the light
one, and the glass stays as `panel` says. `theme: 'auto'` follows the page's `prefers-color-scheme`. A
`bezel` you set yourself stays through every theme change.

## Pixel data for games

For a game that draws into its own low-resolution raster, the display also comes as rectangles on
whole pixels.

```ts
import { lcdInk, lcdPixels, lcdTargets, PANELS, stepCrystals } from '@glowbox/lcd';

const lcd = lcdPixels(); // 95 × 18 px
const state = new Float32Array(lcd.parts.length);
const { pane, ink } = PANELS.green;

// on every frame, with `dt` and `t` in seconds
stepCrystals(state, lcdTargets(text, { cursor, t }), dt);
const level = lcdInk(state, { age, seed, t });
fill(pane, x0, y0, lcd.width, lcd.height);
lcd.parts.forEach(({ rects: [r] }, i) =>
	fill(mix(pane, ink, level[i]), x0 + r.x, y0 + r.y, r.w, r.h)
);
```

| export                                      | what it does                                                                            |
| ------------------------------------------- | --------------------------------------------------------------------------------------- |
| `lcdPixels({ cols, rows, dot, pitch })`     | returns `{ width, height, parts }` with a part `{ col, row, cell, rects }` for each dot |
| `lcdTargets(text, options)`                 | says which dots should be dark, as a `Uint8Array`                                       |
| `stepCrystals(state, target, dt, response)` | moves `state` towards the target, and returns `true` while anything still changes       |
| `crystalAt(from, to, dt, response)`         | returns one dot after a time, for a game that can go backwards                          |
| `lcdInk(state, options)`                    | returns how dark each dot is, from 0 to 1                                               |

- `cols`, `rows` and `response` default to 16, 2 and 0.4.
- `dot` is the size of a dot (1) and `pitch` the distance between dots. Dots touch until they are 4
  px, with a gap between characters. `{ dot: 1, pitch: 2 }` separates them and makes a 16×2 display
  189 × 35 px.
- `lcdTargets` takes `cols`, `rows`, `glyphs`, `cgram` (the slots of `setGlyph`), `cursor` as
  `{ col, row, style }`, `on`, and `t` in seconds since power-on. The blocks at power-on are off here
  unless you pass `boot: true`.
- `lcdInk` takes `cols`, `panel`, `contrast`, `ghost`, `backlight`, `age`, `seed` and `t`. The wear
  behind it is exported as `wearLevels`.
- The ink darkens and doesn't glow. Mix it over the panel's colour as above. Only the backlight gives
  light, so go from `paneOff` to `pane` as it comes on. On the blue panel the text goes out with it.

MIT licensed.
