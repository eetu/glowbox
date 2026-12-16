# @glowbox/crt

**▶ [Live demo](https://eetu.github.io/glowbox/)**

An old television screen to put over a canvas. CSS can draw dark lines over a picture, but here the
picture itself is bent by the curve of the glass, split a little into red, green and blue, and left
glowing for a moment when it moves. The canvas can be a glowbox display, a chart or a game, and clicks
still reach it. The package has no dependencies.

```sh
npm install @glowbox/crt
```

```ts
import { createCrtScreen } from '@glowbox/crt';

// Over everything inside an element:
const crt = createCrtScreen(document.querySelector('#clock')!, { persistence: 0.5 });

// Or over one canvas, with the result placed by you:
const screen = createCrtScreen(document.querySelector('canvas')!);
if (screen) document.body.append(screen.canvas);
```

`createCrtScreen` returns `null` without WebGL or outside a browser. You can call it from any
framework, so there is no separate component.

## Over an element

Pass an element, and the screen covers it.

- The canvases inside are hidden with `opacity: 0` and drawn on the screen where they were. Canvases
  added or removed later are picked up.
- The element gets `position: relative` if it had no position of its own.
- Only canvases are drawn. Text and other elements between them end up behind the screen.
- The canvas is transparent outside the curved glass, so the element's background and border show
  there.
- The glass is filled with the element's background colour, read once when the screen is created. Use
  `background` to set another.
- `dispose()` puts everything back as it was.

## Over one canvas

Pass a canvas, and place `screen.canvas` on the page yourself. Hide the original by covering it or
with `opacity: 0`. `background` has no effect here.

## Options

| option        | default       | what it does                                               |
| ------------- | ------------- | ---------------------------------------------------------- |
| `curvature`   | `0.35`        | bend of the glass                                          |
| `scanlines`   | `0.45`        | dark lines across the picture                              |
| `mask`        | `0.2`         | fine red, green and blue stripes                           |
| `persistence` | `0.3`         | trail behind moving things                                 |
| `convergence` | `0.35`        | shift between the three colours, strongest at the edges    |
| `vignette`    | `0.4`         | dark corners                                               |
| `flicker`     | `0.15`        | unsteady brightness                                        |
| `band`        | `0.12`        | a bright band that rolls slowly over the picture           |
| `noise`       | `0.08`        | static                                                     |
| `gain`        | `1.08`        | brightness, to make up for what the lines and stripes take |
| `background`  | the element's | colour of the glass behind the picture, as any CSS colour  |
| `events`      | `true`        | passes pointer and wheel events to the canvas underneath   |
| `pixelRatio`  | `2`           | upper limit on `devicePixelRatio`                          |

The options from `curvature` to `noise` go from 0 to 1. Under `prefers-reduced-motion` the flicker,
band, noise and trails are off.

## Methods

| member              | what it does                                                |
| ------------------- | ----------------------------------------------------------- |
| `canvas`            | the canvas with the result                                  |
| `setOptions(patch)` | changes any option                                          |
| `resize()`          | fits the screen again; runs by itself when the size changes |
| `snapshot()`        | returns a PNG data URL                                      |
| `dispose()`         | removes the screen and frees its WebGL context              |

## Pointer events

With `events` on, the canvas under the pointer gets the pointer's down, move, up and cancel events
and the wheel, so you can drag and zoom a display through the screen. Clicks and hover aren't passed
on, so listen for `pointerdown` instead of `click`. The page doesn't scroll while the pointer is
over the screen.

## Accessibility

Screen readers skip the screen and find the canvases under it, with their names. For that, hide an
original only by covering it or with `opacity: 0`. `visibility: hidden` and `display: none` hide it
from screen readers too.

## WebGL canvases

A WebGL canvas, such as a three.js scene, can turn out black, because the browser may clear it
before the screen reads it. Safari does this more often than Chrome. Create the canvas with
`preserveDrawingBuffer: true`:

```ts
new WebGLRenderer({ preserveDrawingBuffer: true });
```

If you can't change that, start the canvas's own loop before you create the screen.
`@glowbox/led-grid` has the setting on since 1.4.1.

Browsers limit how many WebGL contexts a page can have, and Safari allows about 8 to 16. Each screen
uses one, and so does each `@glowbox/led-grid` display. The other glowbox displays use none.

- Keep screens and LED grids together below about 8.
- Cover a whole group of canvases with one screen instead of one screen each.
- On a long page, call `dispose()` on what has scrolled away and create it again later.
- If the browser takes a context away, the screen comes back when the browser restores it.

## Performance

A frame takes about 1 ms at 1080p on an Apple M1, and covering several canvases at once adds almost
nothing. `scripts/bench-crt.mjs` in the repository repeats the measurement. The screen draws on every
frame while its tab is visible, even when the picture is still.

MIT licensed.
