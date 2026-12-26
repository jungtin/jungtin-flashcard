# Design system

Built on [shadcn-vue](https://www.shadcn-vue.com) with its default style, sizes, radius and
animations. We only change colours. There is one light theme and no dark mode.

## Colours

Surfaces, text and borders stay Neutral. Colour comes from the five shades of the
[Pinterest Palette 2026](https://advertisingvietnam.com/article/pinterest-palette-2026-bang-mau-duoc-chat-loc-tu-hanh-vi-tim-kiem-va-luu-tru-cua-hon-600-trieu-nguoi-dung-p27822).
The article gives no hex values, so these are our own reading of them.

| Token        | Hex       | Used for                                       |
| ------------ | --------- | ---------------------------------------------- |
| `plum-noir`  | `#4a1942` | `primary`: main buttons, flashcard, active item |
| `cool-blue`  | `#a9cfe8` | Course covers; a light tint is `secondary` and `accent` |
| `jade`       | `#1b7a5c` | `success`: correct answers                     |
| `persimmon`  | `#f0562b` | Progress                                       |
| `wasabi`     | `#d3e04a` | Course covers only                             |

The correct streak has two tokens of its own, used only for its flame and sparks: `flame`
(`persimmon`) and `flame-core` (`#ffd45c`, a warm yellow). They are decoration, never a status.

- Each word form has its own colour, set in `UIWordFormBadge.vue` from Tailwind's light shades. These
  are the only colours outside the five above. Keep red and green out of them.
- Correct is green (`success`), wrong is red (`destructive`). Always add an icon or text too,
  because not everyone can tell the two apart.
- Do not use `persimmon` for errors. It is too close to red.
- Do not put white text on `wasabi`, `cool-blue` or `persimmon`: the contrast is too low.
- Course covers show a still picture from GIPHY. Without one, they show the colour from
  `accentFor(id)` in `src/utils/palette.ts`.
- The owner chose not to show the "Powered By GIPHY" credit, although GIPHY's API terms ask for it.
- Use tokens such as `bg-primary`, never hex values in components. Tokens live in `src/style.css`.

## Buttons

| Variant            | Use                                 |
| ------------------ | ----------------------------------- |
| `default`          | The main action                     |
| `secondary`        | A supporting action                 |
| `outline`, `ghost` | Cancel, icon buttons                |
| `destructive`      | Confirming a removal                |

Icon-only buttons need an `aria-label`.

## Font

Geist, bundled with the app, covers English and Vietnamese. Japanese uses the fonts installed
on the device.

## Brand icon

Two flashcards, plum and persimmon (the flat 2D version). The navbar uses `src/assets/brand-icon.png`
and the browser tab `public/favicon.ico`. Both are small copies of the large artwork.

## Components

- `src/components/ui/` is generated. Do not edit it. Add more with
  `npx shadcn-vue@latest add <name>`.
- The command may add the `shadcn-vue` package. It is not needed at runtime: `src/shadcn.css`
  is our copy of the one file we use from it.
- Confirm a removal with `ConfirmDialog`, never `window.confirm()`.
