# Second Look website

The site for Second Look, a backup reminder for a child left in the back seat.

It's plain HTML, CSS and JavaScript. Every push to `main` goes live.

**To change text:** edit `tools/build.py`, run `python tools/build.py`, and commit everything. It rewrites the pages, so changes made in the `.html` files themselves get lost.

**Address:** https://shakakian.github.io/second-look-website/

## What's where

| File | What it is |
| --- | --- |
| `index.html` | Home |
| `how-it-works.html` | What you hear and when, what's in it, privacy, limits |
| `compare.html` | Next to the car's own reminder, buckle clips, phone apps and others |
| `setup.html` | Mounting, pairing, settings, testing, problems |
| `cars.html` | Pick a make, model and year |
| `computer.html` | Settings over a USB cable. One file with everything in it, so it works after saving it, with no internet. Its script is `tools/computer.js` |
| `assets/cars.js` | The car list behind that page |
| `assets/style.css`, `assets/site.js` | Looks, and the parts that move |

## Add or fix a car

Open `assets/cars.js`. The comment at the top explains each field. If a port hasn't been checked in a real car, leave it marked that way: the page tells people how to check it themselves.

## Look at it on your computer

`python -m http.server` in this folder, then open http://localhost:8000.

## Words to keep

Second Look is a backup reminder, not a certified safety device. Keep that line in the footer, and don't write that it prevents anything.

Fonts: Bricolage Grotesque and Instrument Sans, both under the SIL Open Font License.
