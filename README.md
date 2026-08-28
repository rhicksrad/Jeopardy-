# Vet Jeopardy! — ECC Challenge

A classroom game for fourth-year veterinary students studying small-animal emergency and critical care. The site contains 12 full chapter-block games, 360 clues, 72 chapter units, and randomized whole-book mashups.

## Teaching features

- Short setup for three custom team names and veterinary/ECC avatars
- Teacher-operated board control, first-buzzer selection, lockouts, and rebounds
- Optional phone controller with a private instructor key and realtime student-safe projector display
- Six-category, 30-clue boards with increasing values
- One Clinical Double and one Final Case per full game
- Twelve broad chapter-block options, each with a complete 30-clue board
- Randomized whole-book mashup boards
- Textbook chapter source shown after every response
- Fullscreen and responsive classroom display
- Keyboard escape support and reduced-motion accessibility

## Classroom rules

1. Team 1 begins with board control and chooses the first clue.
2. After the teacher reads the clue, any team may signal with a physical whistle. The teacher selects the first team to buzz in on screen.
3. A wrong response deducts the clue value and locks that team out for the clue. The remaining teams may signal for a rebound.
4. A correct response adds the clue value and transfers board control to that team, which chooses next.
5. A Clinical Double belongs only to the team with board control; no rebound is allowed. Final Case uses a separate wager for every team.

## Phone controller and projector

1. Open the live site on the teacher’s phone, choose a game, and select **Phone + projector**.
2. The phone creates a six-character classroom code before team naming. On the projector, open the same site and enter that code under **Join a teacher’s live game**.
3. The projector displays a student-facing team setup page. Names and avatars update live while the teacher edits them on the phone.
4. The teacher selects **Start game on phone + projector**. Both screens advance to the game board automatically.
5. During play, the phone privately displays the correct response and textbook source. The projector receives only the clue until the teacher marks it resolved.
6. Buzzer selection, lockouts, scores, board control, answer reveals, Clinical Doubles, and Final Case remain synchronized in realtime.

Classroom sessions use anonymous Supabase identities and expire after eight hours. Row Level Security permits active-session viewing but restricts inserts, updates, and deletion to the anonymous identity that created the session. The reproducible schema is in `supabase/migrations/`.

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
