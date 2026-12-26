# The Multiplex - source

`build.py` turns `content/` (markdown parts, source tables and JSON data) into the static site at the repo root.

    MULTIPLEX_REPORT=src/content MULTIPLEX_OUT=. STRICT=1 python3 src/build.py
    MULTIPLEX_OUT=. python3 src/og.py <source count>

Footnotes are `[^key]` in the parts; keys map to URLs in `content/frag/*-sources.tsv`.
Datasets (`*-versions.json`, `*-numbers.json`) become /versions/ and /numbers/, each also published as JSON.
The hub's projectors live in `app.js` and `style.css` (`.mv`). Cue marks fire 8 s and 1 s before the end of each reel.
`og.py` needs Pillow and cairosvg.
