# Pointer companion

`components/cursor-halo.tsx` (the name stays so imports do not change) renders a
small chip that follows the mouse and names what sits under the pointer. Its
styles are in `components/cursor-companion.module.css`. The native cursor is
never hidden.

It works only from 1024px up, with a fine pointer and without
`prefers-reduced-motion`. It is off on `/checkout`, `/payment`, `/login`,
`/register` and `/admin*`, and it hides over form fields.

## What it says

The chip reads the nearest `[data-cursor]`, `a`, `button`, `summary` or
`[role=button]` and uses, in order:

1. `data-cursor-label="…"` — the text you choose.
2. The element's `aria-label` — so icon-only controls (bag, search, account)
   already have a useful label.
3. Nothing — the chip shrinks to its dot.

`data-cursor="disabled"` and disabled controls hide the chip. Labels are also
suppressed inside `<form>`.

`data-tilt` and `.spotlight` elements still get the pointer position written to
`--px` / `--py` (and `--rx` / `--ry` for `data-tilt`).

## Copy

The strings live in `lib/chrome.ts` under `cursor`, in both `en` and `fa`.
Keep them short; the chip sits next to the cursor and cuts long text with an
ellipsis.

```tsx
<Link href={path("/product/x")} data-cursor="link" data-cursor-label={chrome.cursor.product}>
  …
</Link>
```

## Behaviour

- One `requestAnimationFrame` loop, stopped when the chip settles.
- A scroll or a route change re-reads the element under the last pointer
  position, so the chip does not vanish after a click.
- `pointerdown` scales the chip to 0.9 until the button is released.
