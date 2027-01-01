# For Claude: how to work in this repo

This makes scroll-driven 3D websites: plain JavaScript modules, three.js in `public/vendor`, no build step, no packages. There are two finished examples, both made-up businesses:

- **KICKMAAR**, a bike rental, in `public/`. The big one: a motorcycle, a rider, a tiny planet with four worlds, glass panels. `npm start`, http://localhost:5410
- **GHOONT**, a cold coffee cafe, in `cafe/`. The simple one: a single object that comes apart and fills up. Flat colours, no planet. `npm run cafe`, http://localhost:5411

The person wants a website for **their own idea**. They may never have coded. Use simple words, do the technical steps yourself, and show the site often.

## The way to work

1. **Get the idea.** If they haven't said it, ask one question: "What is your website for?" Nothing else is needed to start.
2. **Tell them your plan in five short lines** before you build:
   - **The hero object.** The one thing people come for. Bike rental: a motorcycle. Café: a coffee machine. Gym: a dumbbell rack. Sneaker shop: a sneaker.
   - **What it does on scroll.** It bursts open, fills up, grows, travels. Pick what only this object can do.
   - **The places it goes.** Four small worlds on the planet that fit the idea, or another journey if a planet makes no sense.
   - **The big words.** Two to four words behind the 3D, in the way their customers talk.
   - **The one button.** What the visitor should do, and what fun thing happens when they press it.
3. **Build it in this order,** and look at it after each step: hero object, scroll story, page text, phone layout, button.
4. **Show it.** Run `npm start` in the background and give them http://localhost:5410. If you have a browser tool, look at it yourself before you say it works.
5. **Change one thing at a time** when they ask, and check the same spot again.
6. **Publish only when they ask,** in their own account. `public/` is the whole website, ready to upload. The easiest way: they open https://app.netlify.com/drop, sign in and drag the `public` folder in. Never ask for passwords or keys in the chat.

## Which example to start from

**Start from the cafe for most ideas.** Its `stage.js` holds everything general (scroll, camera, menu, text, colours, drawing) and knows nothing about coffee, so you only write the object and the story. Start from the bike only when the object really travels through places.

To start from the cafe, copy it over the bike and delete what it doesn't use:

```
cp -R cafe/. public/
rm public/js/bike.js public/js/rider.js public/js/planet.js public/js/sound.js
```

Then replace `public/js/drink.js` with your own object and rewrite `public/js/main.js`. Keep `stage.js`, `make.js` and `light.js`. Update `public/licenses.txt`, which still describes the bike. The site now runs with `npm start`.

## Don't make a recolour

The example is there to show how things work. A café must not be the bike site with brown colours. Change the hero object, what it does, the worlds, the words, the colours and the letter style. Avoid what every generated site looks like: purple gradients, three equal cards with icons, "Build faster. Scale smarter.", small grey text. The frosted glass in the example works because 3D moves behind it. Use it only where something does, and pick another style if it does not suit the idea.

## Where things are

In the cafe:

| Change | Place |
|---|---|
| Page text, menu, buttons | `index.html` |
| Colours, letters, phone layout | `style.css` |
| The object and how it fills | `js/drink.js` |
| Scroll story, camera rows, colours, order card | `js/main.js` |
| The general part. Rarely needs a change | `js/stage.js` |

In the bike rental:

| Change | Place |
|---|---|
| Page text, menu, buttons | `public/index.html` |
| Colours, letters, phone layout | `public/style.css` |
| Hero object | `public/js/bike.js` |
| Person riding | `public/js/rider.js` |
| The planet and its four worlds | `public/js/planet.js` |
| Scroll story, camera, booking | `public/js/main.js` |
| Light and what shiny things reflect | `public/js/light.js` |
| Tools for building shapes | `public/js/make.js` |
| Engine sound | `public/js/sound.js` |

## How the scroll works

- The page is very tall and everything is fixed on the screen. `p` goes from 0 at the top to 1 at the bottom, and `frame(dt, p)` draws that moment. Work out every position **from p**, so scrolling back also works.
- `WIDE` and `TALL` in `main.js` are the camera, for laptops and for phones. Each row: `[p, eye x, y, z, look-at x, y, z, lens, shift x, shift y]`. Always set both.
- `data-on=".43,.5"` in the HTML shows an element between those two points.
- The canvas is see-through. The colour (`#sky`) and the giant words (`#words`) sit **behind** it, so the 3D stands in front of the letters.
- Colours change with a circle wipe: `--bg`, `--bg2` and `--wipe`. In the cafe that is the `sky` list in `main.js`: `[p, colour]`.
- In the cafe, `S.pin(element, point, dx, dy)` keeps a label next to a 3D point.
- In the bike rental, the glass colours are at the top of `style.css`. The class `dark` on the body, set in `frame()`, switches them for dark scenes. Check that the text is easy to read on every scene's colour.

## How to build an object

Metres. x = forward, y = up, z = right. Make each real part its own `part()`, so it can burst open.

```js
import { THREE, Thing, loft } from "./make.js";
const mats = { red: new THREE.MeshPhysicalMaterial({ color: "#d81e0c", roughness: .3, clearcoat: .6 }), chrome: new THREE.MeshStandardMaterial({ color: "#f4f4f6", metalness: 1, roughness: .08 }) };
export const cup = new Thing(mats);
cup.part("Cup", [0, 0, 0]).turn("red", [[.001, 0], [.3, 0], [.42, .7], [.39, .7], [.28, .04], [.001, .04]], [0, 0, 0], [-Math.PI / 2, 0, 0]);
cup.part("Handle", [.8, .2, 0], [0, 0, .5]).tube("chrome", [[.38, .6, 0], [.62, .55, 0], [.58, .25, 0], [.34, .2, 0]], .035);
cup.finish();            // once, at the end
cup.burst(.5);           // 0 whole, 1 open
```

- `rod` straight bar, `tube` bent pipe, `turn` anything round (wheels, cups, lamps), `box` with soft edges, `plate` a flat outline with thickness, `spring`, `ring`, `ball`.
- `loft` makes smooth bodies (a tank, a seat, a shoe) from cross-sections along x. `limb` makes arms, legs and stems.
- Quality comes from small real details: bolts, stitches, cables, tread, a logo on the side. Look at how `bike.js` does it. A plain box with a colour looks cheap.
- Clear glass: a thin see-through material with `depthWrite: false`, and something coloured inside it. See `drink.js`. Don't use `transmission`, it looks wrong on a see-through canvas.
- Something that fills up: change the height of one mesh from p, as `fill()` does in `drink.js`.
- On the planet, `spots(part, [[angle, side, turn, size]])` puts many copies of one thing on the ground.

## Keep it fast

- Test in a normal browser window, plugged in. On low battery many laptops draw only 30 pictures a second, which hides a slow page.
- Giant words with a see-through gradient are slow to draw. Give them `will-change: transform` and move them only with `transform`. Plain colour letters are faster.
- Every glass panel costs time. Use a few, and hide the ones you don't show with `visibility: hidden`.
- Put repeated small things (beans, leaves, drops) in one `InstancedMesh`.

## Check before you say it's done

- Laptop 1440 x 810 and phone 390 x 844, at the start, the middle of every scene, between scenes, and the end.
- No text on top of other text, no words cut off, no part of the object outside the phone screen.
- The big words fit inside the screen, letter by letter. They are the first thing to get cut off on a phone.
- Labels don't sit on each other on the phone, where they have less room.
- The menu, the phone menu, every button, and scrolling back to the top.
- No errors in the browser console.
- `index.html?still` stops the clock. Then `site.frame(.6, .45)` in the console draws any moment of the scroll.

## Rules to keep

- No maker's badges, brand logos or copied characters, unless the person has the rights. Draw your own.
- Real prices, phone numbers, addresses, reviews and customer counts come from the person. Until then use a clear sample and keep a "Demo website" line. Never invent reviews or "trusted by" numbers.
- The booking and the cafe order don't send anything. Say so. A real booking or payment needs a real service in the person's own account.
- Sound stays off until the visitor turns it on.
- Keep `public/licenses.txt` true when you add fonts, pictures or music.
