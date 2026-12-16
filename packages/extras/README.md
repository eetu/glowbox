# @glowbox/extras

**▶ [Live demo](https://eetu.github.io/glowbox/)**

Things to show on a [@glowbox/led-grid](https://www.npmjs.com/package/@glowbox/led-grid) display:
GIFs, images, text, scrolling messages and bars that move with music. The grid only gives you single
lights to set. These helpers fill them for you, so you don't have to write a font or a GIF decoder
first.

```sh
npm install @glowbox/extras @glowbox/led-grid
```

```ts
import { makeGifPlayer } from '@glowbox/extras';
import { createLedDisplay } from '@glowbox/led-grid';

const canvas = document.querySelector('canvas')!;
const display = createLedDisplay(canvas, { size: [32, 32, 1] });
display?.onFrame(makeGifPlayer('/loop.gif'));
```

Most helpers return a function to pass to `onFrame`, or to the `draw` prop of `<LedGrid>` in
[@glowbox/svelte](https://www.npmjs.com/package/@glowbox/svelte),
[@glowbox/react](https://www.npmjs.com/package/@glowbox/react) and
[@glowbox/vue](https://www.npmjs.com/package/@glowbox/vue):

```tsx
const player = makeGifPlayer('/loop.gif'); // outside the component, so it isn't made again

<LedGrid size={[32, 32, 8]} draw={player} />;
```

A colour is any CSS colour string or an `[r, g, b]` array of numbers from 0 to 1.

## GIFs and images

| function                           | plays                                         |
| ---------------------------------- | --------------------------------------------- |
| `makeGifPlayer(url, options)`      | a GIF, in a loop at its own speed             |
| `makeImagePlayer(url, options)`    | a still image                                 |
| `makeFramePlayer(frames, options)` | frames from `decodeGif` or `framesFromBuffer` |

| option      | default     | what it does                                                               |
| ----------- | ----------- | -------------------------------------------------------------------------- |
| `plane`     | `'xy'`      | side of the grid to paint on: `'xy'` faces the camera, or `'xz'` or `'yz'` |
| `depth`     | the middle  | which layer of the grid, counted along the third axis                      |
| `fit`       | `'contain'` | `'cover'` crops the picture to fill the plane, and `'stretch'` distorts it |
| `threshold` | `0.5`       | leaves out lights that the picture covers less than this                   |
| `gain`      | `1`         | brightness; above 1 the hologram style glows                               |
| `clear`     | `true`      | clears the grid before each frame                                          |

Nothing is drawn until the file has loaded. If it fails to load, there is a warning in the console and
the grid stays empty.

The returned function also has controls:

| member          | what it does                                                                |
| --------------- | --------------------------------------------------------------------------- |
| `pause()`       | stops on the current frame                                                  |
| `play()`        | continues                                                                   |
| `seek(seconds)` | jumps to a time                                                             |
| `rate`          | speed, which you can set: 1 is normal and a negative number plays backwards |
| `paused`        | `true` while paused                                                         |
| `ready`         | a promise of `true` when the file has loaded, or `false` when it failed     |

An image has the same controls so the two can be swapped, but they do nothing. A GIF frame without a
duration lasts 100 ms.

## Text

`text(display, string, options)` draws once, so call it inside `onFrame` after clearing the grid:

```ts
display?.onFrame((d) => {
	d.clear();
	text(d, 'HI', { color: '#00e5ff' });
});
```

| option           | default                  | what it does                                                                  |
| ---------------- | ------------------------ | ----------------------------------------------------------------------------- |
| `font`           | `'bitmap'`               | the 5×7 font in the package, or `'system'` for the platform's bold sans-serif |
| `color`          | white                    | colour of the text                                                            |
| `scale`          | `1`                      | size of the bitmap font, in whole steps                                       |
| `fontSize`       | about 80 % of the height | size of the system font, counted in lights                                    |
| `threshold`      | `0.5`                    | how much of a light the system font must cover to turn it on                  |
| `plane`, `depth` | as above                 |                                                                               |

| font       | characters                                   | lines                       | runs in       |
| ---------- | -------------------------------------------- | --------------------------- | ------------- |
| `'bitmap'` | printable ASCII; others show as a hollow box | several, with `\n`, centred | browser, Node |
| `'system'` | whatever the platform has                    | one                         | browser only  |

A character of the bitmap font takes 6×8 lights at scale 1, with the space around it.
`measureText(string, scale)` returns the `{ width, height }` of a text in lights.

## Scrolling text

`makeTextScroller(text, options)` moves a message across the grid without a visible seam. `text` can
be a function that returns the string, so the message can change while it scrolls.

```ts
display?.onFrame(makeTextScroller('HELLO WORLD', { color: '#00e5ff' }));
```

| option                    | default                  | what it does                                                        |
| ------------------------- | ------------------------ | ------------------------------------------------------------------- |
| `font`                    | `'bitmap'`               | or `'system'`, in a browser only                                    |
| `color`                   | white                    | a colour, or a function `(column, seconds, width)` that returns one |
| `speed`                   | `10`                     | lights per second                                                   |
| `gap`                     | the height of the text   | empty columns before the message repeats                            |
| `scale`                   | `1`                      | size of the bitmap font                                             |
| `fontFamily`              | sans-serif               | system font, as a string or a function that returns one             |
| `fontSize`                | about 85 % of the height | size of the system font, counted in lights                          |
| `plane`, `depth`, `clear` | as above                 |                                                                     |

## Music

`makeAudioBands` reads a Web Audio `AnalyserNode`, so the sound can come from a microphone, an
`<audio>` element or a synthesiser. You create the `AudioContext`.

```ts
import { makeAudioBands, makeBarsVisualizer } from '@glowbox/extras';

const analyser = audioContext.createAnalyser();
source.connect(analyser);
display?.onFrame(makeBarsVisualizer(makeAudioBands(analyser)));
```

`makeBarsVisualizer(audio, options)` draws columns, and `makeRadialVisualizer(audio, options)` draws
spokes from the middle. Their options are `plane`, `depth` and `clear` as above, `gain` (1), and
`color` as a colour or a function `(band, height)`. The default goes from orange to pink.

To draw something else, use the bands themselves:

| option of `makeAudioBands` | default | what it does                                             |
| -------------------------- | ------- | -------------------------------------------------------- |
| `bands`                    | `16`    | number of bands                                          |
| `minFreq`                  | `40`    | lowest frequency in Hz                                   |
| `maxFreq`                  | `12000` | highest frequency in Hz, limited to half the sample rate |
| `release`                  | `0.72`  | how slowly a band falls; it rises at once                |

The result has `bands` (a `Float32Array` from 0 to 1), `level` (their average) and `peak` (the
highest level lately, falling slowly). Call its `update()` once on every frame, unless a visualiser
does it for you. The analyser's own `smoothingTimeConstant` is added to `release`.

## Building blocks

| function                                | what it does                                                      |
| --------------------------------------- | ----------------------------------------------------------------- |
| `decodeGif(url)`                        | loads a GIF as frames; throws if it can't                         |
| `framesFromBuffer(buffer)`              | decodes a GIF from an `ArrayBuffer`                               |
| `frameAt(frames, ms)`                   | picks the frame at a time                                         |
| `decodeImage(url)`                      | loads a still image, in a browser only; throws if it can't        |
| `paintImage(grid, image, options)`      | draws a decoded image on a plane, without clearing the grid first |
| `sampleImageToGrid(image, nx, ny, fit)` | shrinks an image to a size in lights; runs in Node too            |
| `glyph5x7(character)`, `FONT_5X7`       | the bitmap font, as seven rows of bits, and its size              |

GIFs are decoded with [gifuct-js](https://github.com/matt-way/gifuct-js), which is bundled in the
package.

MIT licensed.
