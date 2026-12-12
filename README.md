# Oliver Taylor portfolio

My personal site: a main page and a Hightower Castle case study. It is plain HTML, CSS and JavaScript with no framework and no build step.

- `index.html`: main page
- `hightower.html`: case study
- `404.html`: shown when a page is missing
- `styles.css`, `main.js`, `assets/`: styles, behavior and media
- `tools/`: templates and scripts for the link preview cards, icons and head tags

## Run it locally

From this folder:

    python3 -m http.server 8000 --bind 127.0.0.1

Then open http://localhost:8000. Opening the files directly will not load the icons, because their paths start at the site root.

## Re-render the cards

You need Node and Google Chrome. The first time:

    cd tools
    npm install

Edit `card-main.html`, `card-hightower.html` or `card.css`, then run:

    npm run cards

This rewrites both cards in `assets/`, plus `favicon.ico` and the PNG icons made from `assets/favicon.svg`.

To change the link preview titles, descriptions or site address, edit `build-head.js`, then run:

    npm run head
