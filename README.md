# The Multiplex

Source for [multiplex.cold.fyi](https://multiplex.cold.fyi) - an independent, cited guide to how movies get written, shot, shipped and shown. No. 44 in the cold.fyi deep dives.

- `src/content/parts/` - the chapters, in Markdown with footnotes
- `src/content/frag/` - sources, glossary, timeline and the datasets (`formats`, `versions`, `numbers`)
- `src/build.py` - builds the static site into this folder: `MULTIPLEX_REPORT=src/content MULTIPLEX_OUT=. STRICT=1 python3 src/build.py`, then `python3 src/about_note.py . --slug multiplex --name "The Multiplex"`
- `src/og.py` - the share image (needs Pillow and cairosvg)

The front page's two projectors are in `app.js` (`mv-`). Cue marks fire 8 seconds and 1 second before the end of each reel, as on a real print.

made with <3 in Boston, MA by Third Polar Arch
