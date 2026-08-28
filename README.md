# Vet Jeopardy! — ECC Challenge

A classroom game for fourth-year veterinary students studying small-animal emergency and critical care. The site contains 12 full games, 360 clues, 72 chapter units, focused chapter drills, and randomized whole-book mashups.

## Teaching features

- Three-team scoring with selectable answering team
- Six-category, 30-clue boards with increasing values
- One Clinical Double and one Final Case per full game
- Chapter-unit focus mode for five-question reviews
- Randomized whole-book mashup boards
- Textbook chapter source shown after every response
- Fullscreen and responsive classroom display
- Keyboard escape support and reduced-motion accessibility

## Source

The question bank is an original educational synthesis based on *Small Animal Critical Care Medicine*, first edition (Silverstein and Hopper, 2009). It emphasizes foundational concepts and does not reproduce textbook passages. Because clinical standards evolve, instructors should verify current drug doses, resuscitation algorithms, and protocols against up-to-date primary guidance.

## Local development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Build the static GitHub Pages artifact with:

```bash
pnpm build
```

The output is written to `out/`.

## Deployment

Pushing to `main` runs `.github/workflows/deploy-pages.yml`, builds the static export, and publishes it through GitHub Pages.

This is an independent educational project and is not affiliated with Jeopardy Productions, Inc.
