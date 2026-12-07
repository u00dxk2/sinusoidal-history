# I-107 round-0 claims list (Sonnet helper, STATIC, 2026-12-07 P1)

Banked for P3. No button words are drafted yet. Every item below is STATIC (read, not run).

1. The copied text is the shown text. Build `code` once and pass it to both the `<pre>` and the button. The button sits OUTSIDE the `<pre>` (check-embed-snippets.mjs:239 reads pre.textContent).
2. "Copied" appears only after `await navigator.clipboard.writeText(code)` resolves, and the clipboard write is the first await (Safari's user-gesture rule).
3. Bytes: `{code}` is a single expression child of `<pre class=whitespace-pre>`, so its textContent equals `code`. SITE_URL is production's host on every build, so the label must not say "this page's URL".
4. Failure is visible. CopyAttribution's silent catch (ReusePacket.tsx:115-118) is wrong here. "PNG export failed." (ReusePacket.tsx:96-101) is the precedent.
5. Guard `typeof navigator.clipboard?.writeText === "function"`. `navigator` is read only in the handler (SSR).
6. Per-snippet state. Clear the timer on a re-click and on unmount.
7. The accessible name starts with the visible label and names the snippet (WCAG 2.5.3).
8. A `role="status"` / aria-live region is in the DOM before the text changes. Do not swap the button's aria-label.
9. States differ in text, not colour alone.
10. The face is furniture under the pass (DESIGN.md:56-63, :88): not `font-mono` uppercase. Use the display face.
11. check-embed-snippets is unaffected if the button stays outside the `<pre>`. Do not reword the overlay's "wider than 640px" note (rule 3, :242). That sentence is I-106's (12-10).

Open questions for P3: what the failure text says (point to selecting the text, plus `select-all` on the `<pre>`); "Copy" vs "Copy snippet"; ✓ or not; execCommand fallback or failure text only.
