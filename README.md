# The World of Nana & Pushi

A romantic, browser-only storybook game. It uses plain HTML, CSS, and JavaScript; there is no build step, backend, account, or paid service.

## Run locally

Open `index.html`, or serve this folder with:

```sh
python3 -m http.server 4173
```

Then visit `http://localhost:4173`.

## Make it yours

Open the **⚙** customization menu in the experience to edit names, the letter, love notes, quiz questions, date ideas, secret-room message, gallery, and music. Gallery images are resized and stored in this browser. Music is optional and only plays after tapping the music button. Progress and custom content are saved in local storage on the current device.

The gallery has twelve ready-to-fill frames. Add your own pictures and captions from **Photos**; empty frames use illustrated placeholders, never stock couple photos.

**Start our story again** resets rooms, game progress, plans, and the wishlist while keeping your custom messages, photos, and music.

## Deploy on Vercel

Import this folder or its Git repository as a static site. Select **Other** as the framework preset, leave the build command empty, and use the project root as the output directory.
