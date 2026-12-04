# Defect log (found by testing, corrected, re-tested)

| ID | Found by | Defect | Severity | Correction | Re-test |
|---|---|---|---|---|---|
| DEF-01 | TC-08 axe-core, run 1 | Colour contrast: gold suffix "rd"/"+" in the stats strip (`#d9a441` on white) failed WCAG AA (serious) | Medium | `.stat__num .plus` now uses the text-safe token `--gold` (`#8a6114` light / `#e8bc62` dark) | TC-08 PASS, run 3 |
| DEF-02 | TC-05, run 1 | 1 px horizontal scroll on `experience.html` at 320 px: the long word "achievements," in the H1 did not wrap | Low | `overflow-wrap: break-word; hyphens: auto` on headings; smaller minimum H1 size on inner pages | TC-05 PASS (72 combinations), run 2 |
| DEF-03 | TC-06, runs 1–2 | Mobile menu: focus stayed on the menu button after opening because the menu was still `visibility:hidden` during the transition — keyboard users had to tab blindly | Medium (a11y) | Focus moved inside `requestAnimationFrame`, and `visibility` now switches instantly on open (`transition: visibility 0s`) | TC-06 PASS, run 3 |
| DEF-04 | TC-17 html-validate, run 1 | Raw `&` in `<title>`/meta of three pages ("Experience & life") — invalid HTML | Low | `tools/build.mjs` escapes `&` and `"` in generated titles and descriptions | TC-17 PASS, run 2 |
| DEF-05 | TC-17 html-validate, run 1 | `aria-label` on `<ul>` technology chip lists (not allowed on that element) | Low | Removed the label (the list sits right under its project heading); unused key `prj.tech` removed from dictionaries | TC-17 PASS, run 2 |
| DEF-06 | TC-09, run 1 | **Test defect:** skip link measured before its 0.2 s slide-in transition finished (top = −80 px) | — (test) | Test waits 350 ms before measuring; product behaviour was correct | TC-09 PASS, run 2 |
| DEF-07 | TC-15, run 1 | **Test defect (false positive):** privacy scan matched "3.8" inside SVG path data of the GitHub icon | — (test) | SVG `d="…"` attributes stripped before scanning | TC-15 PASS, run 2 |
| DEF-08 | Visual review (screenshot), iteration 1 | Decorative "sun" in the portrait overlapped the "YS" monogram | Low | Sun moved to the upper-left of the illustration | Visual check |
| DEF-09 | Visual review, iteration 1 | 🥇 emoji rendered as a blurred blob because the gradient-text class was applied to it | Low | Replaced by a "★" glyph with `aria-hidden` | Visual check |
