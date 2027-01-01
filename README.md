# 3D Website Kit

Turn any idea into a 3D website that moves when you scroll. Give this repo to Claude, say what your website is for, and keep asking for changes.

![The bike jumps a river on a tiny planet](docs/flip.jpg)

| First screen | The bike bursts into its parts |
|---|---|
| ![First screen](docs/start.jpg) | ![Parts](docs/parts.jpg) |

The same site on a phone:

![Four phone screens](docs/phone.jpg)

The same kit made this cafe. Scroll, and the glass comes apart and fills itself with milk, coffee, ice and foam:

![Six moments of the cafe website](docs/cafe.jpg)

KICKMAAR and GHOONT are made-up examples. Your site gets its own object, its own story and its own look.

## What you need

1. [Claude Code](https://claude.com/claude-code), in the desktop app or the terminal
2. [Node.js](https://nodejs.org) 18 or newer. There are no other packages to install
3. A laptop with Chrome, Edge, Safari or Firefox

## Make your own website

**1. Open Claude Code and paste this,** with your own idea in it:

> Clone the GitHub repo Yadavbalbir/3d-website-kit, follow its CLAUDE.md, and make a 3D website for [your idea]

**2. Read Claude's plan.** It tells you the main object, what happens on scroll and the big words. Change anything you don't like.

**3. Look at the preview.** Claude gives you a link that opens in your browser.

**4. Ask for changes,** one at a time:

> When I scroll, the burger should build itself, one layer at a time.

> The words are cut off on the phone. Fix it.

> Make the last button more fun.

**5. Put it on the internet:**

> Publish this website

Claude helps you put it online in your own account.

## Good to know

- Bigger ideas take longer. The main object needs the most work, so spend your time there.
- The bookings in the examples are demos. They send nothing and take no money.
- To see the examples yourself: `npm start` for the bike rental, `npm run cafe` for the cafe.
- Code: MIT. Fonts and three.js: see `public/licenses.txt`.
