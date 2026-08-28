'use client';

import { useEffect, useState } from 'react';
import { subscribeToRemoteSession, type RemoteGameState } from './remote-session';

function money(value: number) {
  const sign = value < 0 ? '−' : '';
  return `${sign}$${Math.abs(value).toLocaleString()}`;
}

export function RemoteDisplay({ code }: { code: string }) {
  const [state, setState] = useState<RemoteGameState | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    subscribeToRemoteSession(
      code,
      (next) => {
        if (!cancelled) {
          setState(next);
          setError('');
        }
      },
      (message) => !cancelled && setError(message),
    )
      .then((nextCleanup) => {
        if (cancelled) nextCleanup();
        else cleanup = nextCleanup;
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : 'Could not join this classroom.');
      });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [code]);

  if (!state) {
    return (
      <main className="remote-waiting">
        <div className="remote-waiting-card">
          <span className="remote-pulse">V</span>
          <p className="section-kicker">Projector display</p>
          <h1>{error ? 'Unable to join' : 'Connecting to class…'}</h1>
          <strong>{code}</strong>
          {error && <><p>{error}</p><button type="button" onClick={() => window.location.assign(window.location.pathname)}>Return to lobby</button></>}
        </div>
      </main>
    );
  }

  if (state.phase === 'setup') {
    return (
      <main className="projector-setup-shell">
        <header className="projector-setup-header">
          <div className="mini-brand"><span>V</span><strong>ECC Challenge</strong></div>
          <div className="display-session-chip"><span>Classroom connected</span><strong>{code}</strong></div>
        </header>
        <section className="projector-setup-hero">
          <p className="section-kicker">Team setup · live from the teacher’s phone</p>
          <h1>Meet today’s care teams</h1>
          <p>Team names and avatars will update here while the teacher finishes setup.</p>
          <div className="projector-game-chip"><span>Today’s game</span><strong>{state.game.title}</strong><small>{state.game.chapterRange}</small></div>
        </section>
        <section className="projector-team-grid" aria-label="Class teams">
          {state.teams.map((team, index) => (
            <article className="projector-team-card" key={team.color} style={{ '--team-color': team.color } as React.CSSProperties}>
              <span>{team.avatar}</span><small>Team {index + 1}{index === 0 ? ' · picks first' : ''}</small><strong>{team.name}</strong>
            </article>
          ))}
        </section>
        <footer className="projector-setup-footer"><span className="status-dot" /> Connected · the game board will appear automatically when the teacher taps Start Game</footer>
      </main>
    );
  }

  const activeTeam = state.teams[state.controllingTeam];

  return (
    <main className="game-shell remote-display-shell">
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true">V</div>
        <div className="game-title-block">
          <p className="eyebrow">{state.game.chapterRange}</p>
          <h1>{state.game.title}</h1>
          <p>{state.game.subtitle}</p>
        </div>
        <div className="display-session-chip"><span>Live classroom</span><strong>{code}</strong></div>
      </header>

      <section className="score-strip display-score-strip" aria-label="Team scores and board control">
        {state.teams.map((team, index) => (
          <div className={`team-score ${state.controllingTeam === index ? 'active' : ''}`} key={`${team.color}-${team.name}`} style={{ '--team-color': team.color } as React.CSSProperties}>
            <span className="score-team-name"><em>{team.avatar}</em>{state.controllingTeam === index ? 'Chooses next · ' : ''}{team.name}</span>
            <strong>{money(team.score)}</strong>
          </div>
        ))}
        <div className="final-button"><span>{state.final.open ? 'Final Case' : `${state.used.length}/${state.clueCount}`}</span><strong>{state.final.open ? '★' : 'CLUES'}</strong></div>
      </section>

      <section className="board" style={{ '--columns': state.game.categories.length } as React.CSSProperties} aria-label={`${state.game.title} game board`}>
        {state.game.categories.map((category, categoryIndex) => (
          <div className="category-column" key={`${category.title}-${categoryIndex}`}>
            <h2><span>{category.title}</span><small>{category.source.replace(/ · .*/, '')}</small></h2>
            {category.values.map((value, clueIndex) => {
              const key = `${categoryIndex}-${clueIndex}`;
              const wasUsed = state.used.includes(key);
              const daily = categoryIndex === 2 && clueIndex === 3;
              return <div className={`clue-tile display-tile ${wasUsed ? 'used' : ''}`} key={key}>{wasUsed ? <span className="used-mark">✓</span> : <><span>${value}</span>{daily && <small>✦</small>}</>}</div>;
            })}
          </div>
        ))}
      </section>

      <footer className="board-footer">
        <p><span className="status-dot" /> {activeTeam.avatar} <strong>{activeTeam.name}</strong> has board control and chooses next</p>
        <p>Teacher controls this board from their phone</p>
      </footer>

      {state.openClue && (
        <div className="modal-backdrop remote-clue-backdrop">
          <section className="clue-card" role="dialog" aria-modal="true" aria-labelledby="remote-clue-heading">
            <div className="clue-card-top"><p>{state.openClue.categoryTitle} <span>·</span> {state.openClue.dailyDouble ? 'Clinical Double' : `$${state.openClue.value}`}</p><div className="live-badge">LIVE</div></div>
            <div className="clue-body">
              <p className="clue-type">{state.openClue.revealed ? 'Correct response' : 'Clue'}</p>
              <h2 id="remote-clue-heading">{state.openClue.revealed ? state.openClue.response : state.openClue.clue}</h2>
              {!state.openClue.revealed && !state.openClue.dailyDouble && state.openClue.buzzerTeam === null && <div className="open-buzz-banner"><strong>Open buzz-in</strong><span>All 3 teams may whistle and answer</span></div>}
              {!state.openClue.revealed && state.openClue.dailyDouble && <div className="open-buzz-banner clinical-double-owner"><strong>Clinical Double</strong><span>{activeTeam.avatar} {activeTeam.name} answers alone</span></div>}
              {!state.openClue.revealed && state.openClue.buzzerTeam !== null && <div className="display-buzzer" style={{ '--team-color': state.teams[state.openClue.buzzerTeam].color } as React.CSSProperties}><span>{state.teams[state.openClue.buzzerTeam].avatar}</span><strong>{state.teams[state.openClue.buzzerTeam].name}</strong><small>buzzed first</small></div>}
              {state.openClue.resolutionNote && <div className={state.openClue.revealed ? 'resolution-banner' : 'rebound-note'}>{state.openClue.resolutionNote}</div>}
              {state.openClue.revealed && state.openClue.source && <div className="source-card"><span>Textbook source</span><strong>{state.openClue.source}</strong></div>}
            </div>
            <div className="projector-status">Waiting for the teacher’s next action…</div>
          </section>
        </div>
      )}

      {state.final.open && (
        <div className="modal-backdrop final-backdrop remote-clue-backdrop">
          <section className="clue-card final-card" role="dialog" aria-modal="true" aria-labelledby="remote-final-heading">
            <div className="clue-card-top"><p>★ Final Case · {state.game.title}</p><div className="live-badge">LIVE</div></div>
            <div className="clue-body">
              <p className="clue-type">{state.final.revealed ? 'Correct response' : 'Final clinical challenge'}</p>
              <h2 id="remote-final-heading">{state.final.revealed ? state.final.response : state.final.clue}</h2>
              {state.final.revealed && state.final.source && <div className="source-card"><span>Textbook source</span><strong>{state.final.source}</strong></div>}
            </div>
            <div className="projector-status">Teacher is scoring Final Case…</div>
          </section>
        </div>
      )}
    </main>
  );
}
