# @glowbox/led-grid

**▶ [Live demo](https://eetu.github.io/glowbox/)**

A 3D grid of glowing LEDs that you draw on with calls such as `plot`, `line` and `sphere`, much as
you would draw on a 2D canvas. The display takes care of the WebGL rendering, the glow, the slow
spin, and letting the visitor drag and zoom. There is no scene graph to set up, and the package has
no dependencies.

```sh
npm install @glowbox/led-grid
```

```ts
import { createLedDisplay } from '@glowbox/led-grid';

const canvas = document.querySelector('canvas')!;
const display = createLedDisplay(canvas, {
	size: [8, 8, 8],
	interaction: { zoom: true }
});

display?.onFrame((d, dt) => {
	d.clear();
	d.sphere([4, 4, 4], 3, '#00aaff');
	d.plot(2, 5, 1, [1.4, 0.8, 0]); // a value above 1 glows brighter
});
```

Size the canvas with CSS, and the display follows when that box changes. `createLedDisplay` returns
`null` when WebGL is unavailable or the grid has more than 4,000,000 LEDs, which is why the calls
use `?.`.

The grid is also a component in [@glowbox/svelte](https://www.npmjs.com/package/@glowbox/svelte),
[@glowbox/react](https://www.npmjs.com/package/@glowbox/react) and
[@glowbox/vue](https://www.npmjs.com/package/@glowbox/vue). To play GIFs, images, text or audio
levels on it, add [@glowbox/extras](https://www.npmjs.com/package/@glowbox/extras).

## Drawing

| method                                                  | draws                                                                     |
| ------------------------------------------------------- | ------------------------------------------------------------------------- |
| `plot(x, y, z, color)`                                  | one LED, replacing its colour                                             |
| `add(x, y, z, color)`                                   | one LED, adding to its colour, for overlapping glows                      |
| `get(x, y, z)`                                          | nothing; returns the LED's `[r, g, b]`                                    |
| `clear(color?)`                                         | every LED (default black)                                                 |
| `fill(color)`                                           | every LED, the same as `clear(color)`                                     |
| `line(a, b, color)`                                     | a line between two points                                                 |
| `box(min, max, color, filled?)`                         | a wireframe box between two corners, or a solid one                       |
| `sphere(center, radius, color, filled?)`                | a shell about one LED thick, or a solid ball                              |
| `torus(center, major, minor, color, filled?, axis?)`    | a ring around `axis` (default `'y'`), as a tube's surface or solid        |
| `cylinder(base, radius, height, color, filled?, axis?)` | a can standing on its base disc, as a wall with two end caps, or solid    |
| `index(x, y, z)`                                        | nothing; returns the offset of the LED's first number in `leds`           |
| `inBounds(x, y, z)`                                     | nothing; returns whether the position is on the grid                      |
| `markAll()`                                             | nothing; call it after writing to `leds` so that the changed cells render |

Points are `[x, y, z]` arrays. Coordinates are integers from `0` to `n - 1` on each axis. A fraction
is cut off, and a position outside the grid is ignored. `+x` points right, `+y` up and `+z` toward
the viewer, so `[0, 0, 0]` is the bottom left corner at the back.

`leds` is the `Float32Array` behind the grid, with three numbers for each LED, and the LED at
`x, y, z` starts at `3 * (x + nx * (y + ny * z))`.

`createVoxelGrid(nx, ny, nz)` gives the same drawing methods without a canvas. It runs in Node,
where a colour has to be an array or a hex string, because named CSS colours need a browser and come
out black without one.

## Colours

A colour is an `[r, g, b]` array of numbers from 0 to 1, or any CSS colour string. Only an array can
go above 1, which makes an LED glow brighter. Alpha in a string is ignored.

Unlit LEDs are invisible by default. To hint at the grid, set `led.offColor` to a faint colour, and
each unlit LED shows as a small speck.

## Styles

`led.style` picks one of two looks.

- **`'hologram'`** is the default. Each lit LED is a bright point with a soft halo, added to whatever
  is behind it. A GPU without half-float textures draws it without the halo.
- **`'comic'`** draws flat, opaque discs or squares with an ink outline. Brightness is reduced to a
  few bands, so images and fading trails still read, and LEDs dimmer than 2 % are left out. With
  `led.vivid`, every lit LED gets the full brightness of its hue instead.

`led.shape: 'square'` leaves gaps at the default size. Set `led.size: 1` as well to make the squares
meet.

## Options

Only `size`, the grid's `[nx, ny, nz]`, is required.

| option                   | default               | what it does                                                                       |
| ------------------------ | --------------------- | ---------------------------------------------------------------------------------- |
| `theme`                  | `'dark'`              | `'light'` or `'auto'` (see [Themes](#themes))                                      |
| `label`                  | `'LED grid'`          | accessible name; an empty string gives the default                                 |
| `led.style`              | `'hologram'`          | or `'comic'`                                                                       |
| `led.shape`              | `'round'`             | or `'square'`                                                                      |
| `led.size`               | `0.6`                 | LED size as a share of the spacing; drawn at 2 to 64 device pixels                 |
| `led.stagger`            | `false`               | shifts every other row by half a cell, which also reduces moiré                    |
| `led.rgb`                | `false`               | splits each LED into red, green and blue parts                                     |
| `led.rgbLayout`          | `'auto'`              | `'triad'`, `'quad'` or `'stripe'`; `'auto'` is triad for round and quad for square |
| `led.glow`               | `2.2`                 | hologram; how fast the glow falls off, so a higher value is tighter                |
| `led.offColor`           | black                 | hologram; colour of an unlit LED                                                   |
| `led.offSize`            | `0.35`                | hologram; size of an unlit LED as a share of the glow                              |
| `led.vivid`              | `false`               | comic; full brightness for every lit LED                                           |
| `led.outline`            | `0.25`                | comic; outline width as a share of the radius, `0` for none; not drawn with `rgb`  |
| `led.outlineColor`       | `[0.02, 0.02, 0.02]`  | comic; outline colour                                                              |
| `color.background`       | `[0.01, 0.01, 0.02]`  | behind the LEDs                                                                    |
| `color.gain`             | `1`                   | overall brightness                                                                 |
| `color.tint`             | `[1, 1, 1]`           | multiplies every lit colour                                                        |
| `camera.yaw`             | `0.6`                 | radians                                                                            |
| `camera.pitch`           | `0.4`                 | radians                                                                            |
| `camera.distance`        | `3.6`                 | changes when the visitor zooms                                                     |
| `camera.fov`             | `0.9`                 | vertical field of view in radians; widened on a portrait canvas so the grid fits   |
| `camera.projection`      | `'perspective'`       | or `'orthographic'`                                                                |
| `camera.autoOrbit`       | `true`                | slow spin, paused during a drag; off by default under `prefers-reduced-motion`     |
| `camera.orbitSpeed`      | `0.45`                | radians per second                                                                 |
| `camera.pitchLimits`     | `[-1.4, 1.4]`         | how far a drag can tilt                                                            |
| `interaction.drag`       | `true`                | drag to orbit                                                                      |
| `interaction.dragSpeed`  | `0.01`                | radians per pixel                                                                  |
| `interaction.zoom`       | `false`               | wheel and pinch zoom                                                               |
| `interaction.zoomLimits` | `[1.5, 10]`           | nearest and farthest distance                                                      |
| `quality.pixelRatio`     | `2`                   | upper limit on `devicePixelRatio`                                                  |
| `quality.antialias`      | `true`                | fixed at creation                                                                  |
| `quality.alpha`          | `false`               | transparent canvas, which ignores `color.background`; fixed at creation            |
| `quality.paused`         | `false`               | stops the loop                                                                     |
| `quality.fps`            | the screen's own rate | upper limit on frames per second; `0` removes the limit again                      |

While dragging or zooming is on, the canvas gets `touch-action: none`, so a touch on it doesn't
scroll the page.

## Methods

| method                                | what it does                                                                         |
| ------------------------------------- | ------------------------------------------------------------------------------------ |
| `onFrame(callback)`                   | calls `callback(display, dt)` on every frame; returns a function that stops it       |
| `setOptions(patch)`                   | changes any option except `size`, `quality.antialias` and `quality.alpha`            |
| `setCamera({ yaw, pitch, distance })` | moves the camera, within `pitchLimits` and `zoomLimits`                              |
| `setGain(gain)`                       | changes `color.gain`                                                                 |
| `setPaused(paused)`                   | changes `quality.paused`                                                             |
| `resize([nx, ny, nz])`                | changes the grid on the same canvas, keeping the camera and options                  |
| `render()`                            | draws once, for use while paused                                                     |
| `snapshot()`                          | returns a PNG data URL                                                               |
| `stats`                               | smoothed `fps`, `frameMs`, `drawMs` (the callbacks) and `renderMs` (the WebGL calls) |
| `dispose()`                           | stops for good; later calls do nothing                                               |

## The frame loop

`dt` is the time since the last frame in seconds, at most 0.05, so an animation doesn't jump after a
stall. Several callbacks run in the order they were added, which lets you layer programs, and adding
the same function twice runs it once.

The loop stops by itself while the browser tab is hidden. For a display hidden inside the page, set
`quality.paused` instead of removing it, because that keeps the WebGL context. Callbacks don't run
while the display is paused.

`quality.fps` saves battery on a display that is always on, or matches the refresh rate of a real
LED cube. Each frame still costs the same, so a lower limit doesn't help a scene that is too heavy.

If the browser drops the WebGL context, the display rebuilds itself when the context returns. Other
code can read the canvas at any time, with `drawImage` for example.

## Themes

`theme: 'light'` switches to the comic style on a pale ground, because a glow adds light and has
nothing to add to on white. `theme: 'auto'` follows the page's `prefers-color-scheme`. If you set
`led.style` or `color.background` yourself, the theme leaves that option alone.

## Performance

Only lit LEDs are drawn, so the cost follows the number of lit LEDs rather than the size of the
grid. An `offColor` other than black draws every LED, so leave it black on a large, sparse grid.

These were measured with `scripts/bench-led-grid.mjs` at 640×480 in the hologram style with
auto-orbit, on an Apple M1 in Chromium 149 with ANGLE Metal. Every row held 60 fps with vsync on.

| grid and program  | lit LEDs | draw ms | render ms |
| ----------------- | -------- | ------- | --------- |
| 32³ · torus shell | 1,560    | 1.5     | 0.1       |
| 32³ · full fill   | 32,768   | 0.2     | 1.2       |
| 64³ · torus shell | 6,280    | 4.8     | 0.2       |
| 64³ · full fill   | 262,144  | 0.8     | 4.5       |

"Draw" is the time in the callback and "render" the time spent issuing WebGL calls. Software
rendering, as with SwiftShader, is far slower than any GPU.

MIT licensed.
