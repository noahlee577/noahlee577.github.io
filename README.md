# noahlee577.github.io

Personal website of Myung Chang Lee (Noah Lee), served by GitHub Pages.

## Structure

- `index.html`: the whole page (content lives here)
- `assets/css/site.css`: all styles, with a fluid type scale defined in `:root`
- `assets/js/site.js`: scroll reveal, header/parallax effects, counters, figure dialogs, contact form
- `assets/images/`: hero photo, portrait, research figures (`work/`), favicons (`icons/`)

No build step and no dependencies. Open `index.html` in a browser to preview.

## Editing notes

- **Scroll animations:** add `data-reveal` to any element (`data-reveal="left"` / `"right"` for side entrances).
  Put `data-stagger` on a parent to reveal its children one after another.
- **Counters:** `<span data-count="123">123</span>` counts up when scrolled into view.
- **Publications:** items with class `pub--extra` stay hidden until "Show all" is clicked.
- **Contact form:** posts to the Google Form `Contact Noah!`. Field names are the form's `entry.*` IDs;
  renaming questions in Google Forms is safe, but deleting/recreating a question changes its ID.
- **Images:** strip location metadata before adding photos (resize and re-save with Pillow, for example).

## Credits

- Fonts: [Inter](https://fonts.google.com/specimen/Inter) and [IBM Plex Serif](https://fonts.google.com/specimen/IBM+Plex+Serif)
- Earlier versions were based on the Ceevee template by [StyleShout](https://www.styleshout.com/)
