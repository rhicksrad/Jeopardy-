'use client';

import { useEffect, useMemo, useState } from 'react';
import { firstHalfGames, type Category, type Clue, type Game } from './game-data';
import { secondHalfGames } from './game-data-2';

const allGames = [...firstHalfGames, ...secondHalfGames];
const allCategories = allGames.flatMap((game) => game.categories.map((item) => ({ ...item, gameTitle: game.title })));

type Team = { name: string; score: number; color: string };
type OpenClue = { clue: Clue; category: Category; key: string; dailyDouble: boolean };

const initialTeams: Team[] = [
  { name: 'Team Blue', score: 0, color: '#45a5ff' },
  { name: 'Team Gold', score: 0, color: '#ffca3a' },
  { name: 'Team Coral', score: 0, color: '#ff6f61' },
];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const next = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[next]] = [copy[next], copy[index]];
  }
  return copy;
}

function makeMashup(): Game {
  const categories = shuffle(allCategories).slice(0, 6).map((item) => ({ title: item.title, source: item.source, clues: item.clues }));
  const finals = allGames.map((game) => game.final);
  return {
    id: `whole-book-${Date.now()}`,
    title: 'Whole Book Mashup',
    subtitle: 'Six random chapter units from across the complete ECC text',
    chapterRange: 'All 20 Parts · Randomized board',
    categories,
    final: finals[Math.floor(Math.random() * finals.length)],
  };
}

function makeChapterFocus(item: Category): Game {
  return {
    id: `focus-${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    title: `${item.title} Focus`,
    subtitle: 'A five-clue chapter-unit drill for rapid teaching review',
    chapterRange: item.source,
    categories: [item],
    final: {
      clue: `Name one high-priority clinical principle from ${item.title} and explain why it changes patient care.`,
      response: 'What is a defensible principle supported by the chapter and the learner’s clinical reasoning?',
      source: item.source,
    },
  };
}

function money(value: number) {
  const sign = value < 0 ? '−' : '';
  return `${sign}$${Math.abs(value).toLocaleString()}`;
}

export default function Home() {
  const [screen, setScreen] = useState<'lobby' | 'board'>('lobby');
  const [currentGame, setCurrentGame] = useState<Game>(allGames[0]);
  const [selectedGameId, setSelectedGameId] = useState(allGames[0].id);
  const [selectedChapter, setSelectedChapter] = useState('0');
  const [used, setUsed] = useState<Set<string>>(new Set());
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [activeTeam, setActiveTeam] = useState(0);
  const [openClue, setOpenClue] = useState<OpenClue | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [wager, setWager] = useState(500);
  const [finalOpen, setFinalOpen] = useState(false);
  const [finalRevealed, setFinalRevealed] = useState(false);
  const [finalScored, setFinalScored] = useState<Set<number>>(new Set());

  const clueCount = useMemo(() => currentGame.categories.reduce((sum, item) => sum + item.clues.length, 0), [currentGame]);
  const completed = used.size;

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenClue(null);
        setFinalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const startGame = (game: Game) => {
    setCurrentGame(game);
    setUsed(new Set());
    setTeams(initialTeams);
    setActiveTeam(0);
    setOpenClue(null);
    setRevealed(false);
    setFinalOpen(false);
    setFinalRevealed(false);
    setFinalScored(new Set());
    setScreen('board');
  };

  const openTile = (categoryItem: Category, clue: Clue, categoryIndex: number, clueIndex: number) => {
    const key = `${categoryIndex}-${clueIndex}`;
    if (used.has(key)) return;
    const dailyDouble = currentGame.categories.length > 1 && categoryIndex === 2 && clueIndex === 3;
    setWager(Math.max(100, Math.min(1000, Math.max(teams[activeTeam].score, 500))));
    setOpenClue({ clue, category: categoryItem, key, dailyDouble });
    setRevealed(false);
  };

  const closeAndUse = () => {
    if (openClue) setUsed((previous) => new Set(previous).add(openClue.key));
    setOpenClue(null);
    setRevealed(false);
  };

  const scoreClue = (correct: boolean) => {
    if (!openClue) return;
    const points = openClue.dailyDouble ? Math.max(100, wager) : openClue.clue.value;
    setTeams((previous) => previous.map((team, index) => index === activeTeam ? { ...team, score: team.score + (correct ? points : -points) } : team));
    closeAndUse();
  };

  const scoreFinal = (teamIndex: number, correct: boolean) => {
    if (finalScored.has(teamIndex)) return;
    setTeams((previous) => previous.map((team, index) => index === teamIndex ? { ...team, score: team.score + (correct ? wager : -wager) } : team));
    setFinalScored((previous) => new Set(previous).add(teamIndex));
  };

  const resetBoard = () => startGame(currentGame);

  if (screen === 'lobby') {
    return (
      <main className="lobby-shell">
        <div className="lobby-glow glow-one" />
        <div className="lobby-glow glow-two" />
        <header className="lobby-nav">
          <div className="mini-brand"><span>V</span><strong>ECC Challenge</strong></div>
          <div className="nav-badge">Instructor-ready · 4th year DVM</div>
        </header>

        <section className="hero">
          <p className="eyebrow">Small Animal Emergency & Critical Care</p>
          <h1><span>VET</span> JEOPARDY!</h1>
          <p className="hero-copy">Turn the core ECC textbook into a room-filling clinical challenge. Pick a curated game, drill one chapter unit, or shuffle the whole book.</p>
          <div className="hero-stats" aria-label="Game statistics">
            <div><strong>12</strong><span>Full games</span></div>
            <div><strong>360</strong><span>Clinical clues</span></div>
            <div><strong>72</strong><span>Chapter units</span></div>
            <div><strong>3</strong><span>Ways to play</span></div>
          </div>
        </section>

        <section className="play-modes" aria-labelledby="play-heading">
          <div className="section-heading">
            <div><p className="section-kicker">Choose your round</p><h2 id="play-heading">How do you want to play?</h2></div>
            <p>Every response includes its textbook chapter source after reveal.</p>
          </div>

          <div className="mode-grid">
            <article className="mode-card featured-card">
              <span className="mode-number">01</span>
              <div className="mode-icon">▦</div>
              <p className="mode-label">Curated board</p>
              <h3>Play a full ECC game</h3>
              <p>Six related chapter units, 30 increasing-value clues, one Clinical Double, and a Final Case.</p>
              <select value={selectedGameId} onChange={(event) => setSelectedGameId(event.target.value)} aria-label="Choose a curated game">
                {allGames.map((game, index) => <option key={game.id} value={game.id}>{index + 1}. {game.title}</option>)}
              </select>
              <button type="button" className="launch-button" onClick={() => startGame(allGames.find((game) => game.id === selectedGameId) ?? allGames[0])}>Open game board <span>→</span></button>
            </article>

            <article className="mode-card">
              <span className="mode-number">02</span>
              <div className="mode-icon">◎</div>
              <p className="mode-label">Chapter focus</p>
              <h3>Drill one chapter unit</h3>
              <p>Run a quick five-clue review around a single high-yield topic from the book.</p>
              <select value={selectedChapter} onChange={(event) => setSelectedChapter(event.target.value)} aria-label="Choose a chapter unit">
                {allCategories.map((item, index) => <option key={`${item.gameTitle}-${item.title}`} value={index}>{item.title} — {item.source}</option>)}
              </select>
              <button type="button" className="outline-button" onClick={() => startGame(makeChapterFocus(allCategories[Number(selectedChapter)]))}>Start focused drill <span>→</span></button>
            </article>

            <article className="mode-card mashup-card">
              <span className="mode-number">03</span>
              <div className="mode-icon">✦</div>
              <p className="mode-label">Whole book mashup</p>
              <h3>Let the ICU decide</h3>
              <p>Draw six random chapter units from all 20 Parts. Every launch creates a fresh board.</p>
              <div className="mashup-orbit" aria-hidden="true"><span>20</span><small>BOOK<br/>PARTS</small></div>
              <button type="button" className="gold-button" onClick={() => startGame(makeMashup())}>Shuffle the whole book <span>↻</span></button>
            </article>
          </div>
        </section>

        <section className="catalog" aria-labelledby="catalog-heading">
          <div className="section-heading compact-heading">
            <div><p className="section-kicker">Curriculum map</p><h2 id="catalog-heading">12 complete teaching games</h2></div>
            <p>Organized by clinical workflow and the textbook’s chapter structure.</p>
          </div>
          <div className="game-catalog">
            {allGames.map((game, index) => (
              <button type="button" className="catalog-card" key={game.id} onClick={() => startGame(game)}>
                <span className="catalog-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="catalog-copy"><strong>{game.title}</strong><small>{game.subtitle}</small><em>{game.chapterRange}</em></span>
                <span className="catalog-arrow">↗</span>
              </button>
            ))}
          </div>
        </section>

        <footer className="lobby-footer">
          <p>Based on <em>Small Animal Critical Care Medicine</em>, 1st ed. · Foundational teaching review—not a substitute for current clinical protocols.</p>
          <p>Independent educational game · Not affiliated with Jeopardy Productions, Inc.</p>
        </footer>
      </main>
    );
  }

  return (
    <main className="game-shell">
      <header className="topbar">
        <button type="button" className="brand-mark" onClick={() => setScreen('lobby')} aria-label="Return to game lobby">V</button>
        <div className="game-title-block">
          <p className="eyebrow">{currentGame.chapterRange}</p>
          <h1>{currentGame.title}</h1>
          <p>{currentGame.subtitle}</p>
        </div>
        <div className="toolbar">
          <span className="progress-chip">{completed}/{clueCount} clues</span>
          <button type="button" onClick={() => document.documentElement.requestFullscreen?.()} aria-label="Enter fullscreen">⛶</button>
          <button type="button" onClick={resetBoard} aria-label="Reset scores and board">↻</button>
          <button type="button" onClick={() => setScreen('lobby')} aria-label="Choose another game">×</button>
        </div>
      </header>

      <section className="score-strip" aria-label="Team scores">
        {teams.map((team, index) => (
          <button type="button" key={team.name} className={`team-score ${activeTeam === index ? 'active' : ''}`} onClick={() => setActiveTeam(index)} style={{ '--team-color': team.color } as React.CSSProperties}>
            <span>{activeTeam === index ? 'Answering · ' : ''}{team.name}</span>
            <strong>{money(team.score)}</strong>
          </button>
        ))}
        <button type="button" className="final-button" onClick={() => { setFinalOpen(true); setFinalRevealed(false); setFinalScored(new Set()); setWager(500); }}>
          <span>Final Case</span><strong>★</strong>
        </button>
      </section>

      <section className={`board ${currentGame.categories.length === 1 ? 'focus-board' : ''}`} style={{ '--columns': currentGame.categories.length } as React.CSSProperties} aria-label={`${currentGame.title} game board`}>
        {currentGame.categories.map((categoryItem, categoryIndex) => (
          <div className="category-column" key={`${categoryItem.title}-${categoryIndex}`}>
            <h2><span>{categoryItem.title}</span><small>{categoryItem.source.replace(/ · .*/, '')}</small></h2>
            {categoryItem.clues.map((clue, clueIndex) => {
              const key = `${categoryIndex}-${clueIndex}`;
              const wasUsed = used.has(key);
              const daily = currentGame.categories.length > 1 && categoryIndex === 2 && clueIndex === 3;
              return (
                <button className={`clue-tile ${wasUsed ? 'used' : ''}`} key={key} type="button" onClick={() => openTile(categoryItem, clue, categoryIndex, clueIndex)} disabled={wasUsed} aria-label={`${categoryItem.title} for ${clue.value} dollars${daily ? ', clinical double' : ''}`}>
                  {wasUsed ? <span className="used-mark">✓</span> : <><span>${clue.value}</span>{daily && <small>✦</small>}</>}
                </button>
              );
            })}
          </div>
        ))}
      </section>

      <footer className="board-footer">
        <p><span className="status-dot" /> Select the answering team, then choose a clue</p>
        <p>Response sources appear after reveal · Esc closes a clue</p>
      </footer>

      {openClue && (
        <div className="modal-backdrop" role="presentation" onClick={() => setOpenClue(null)}>
          <section className="clue-card" role="dialog" aria-modal="true" aria-labelledby="clue-heading" onClick={(event) => event.stopPropagation()}>
            <div className="clue-card-top">
              <p>{openClue.category.title} <span>·</span> {openClue.dailyDouble ? 'Clinical Double' : `$${openClue.clue.value}`}</p>
              <button type="button" onClick={() => setOpenClue(null)} aria-label="Close clue">×</button>
            </div>
            {openClue.dailyDouble && !revealed && (
              <div className="double-wager">
                <span>✦ Clinical Double</span>
                <label>Wager <input type="number" min="100" step="100" value={wager} onChange={(event) => setWager(Math.max(100, Number(event.target.value)))} /></label>
              </div>
            )}
            <div className="clue-body">
              <p className="clue-type">{revealed ? 'Correct response' : 'Clue'}</p>
              <h2 id="clue-heading">{revealed ? openClue.clue.response : openClue.clue.clue}</h2>
              {revealed && <div className="source-card"><span>Textbook source</span><strong>{openClue.clue.source}</strong></div>}
            </div>
            <div className="clue-actions">
              {!revealed ? (
                <>
                  <button type="button" className="secondary-button" onClick={closeAndUse}>Skip clue</button>
                  <button type="button" className="primary-button" onClick={() => setRevealed(true)}>Reveal response</button>
                </>
              ) : (
                <>
                  <div className="scoring-team"><span>Scoring for</span><strong style={{ color: teams[activeTeam].color }}>{teams[activeTeam].name}</strong></div>
                  <button type="button" className="incorrect-button" onClick={() => scoreClue(false)}>Missed −{money(openClue.dailyDouble ? wager : openClue.clue.value).replace('$', '$')}</button>
                  <button type="button" className="correct-button" onClick={() => scoreClue(true)}>Correct +{money(openClue.dailyDouble ? wager : openClue.clue.value)}</button>
                </>
              )}
            </div>
          </section>
        </div>
      )}

      {finalOpen && (
        <div className="modal-backdrop final-backdrop" role="presentation">
          <section className="clue-card final-card" role="dialog" aria-modal="true" aria-labelledby="final-heading">
            <div className="clue-card-top">
              <p>★ Final Case · {currentGame.title}</p>
              <button type="button" onClick={() => setFinalOpen(false)} aria-label="Close final case">×</button>
            </div>
            <div className="clue-body">
              <p className="clue-type">{finalRevealed ? 'Correct response' : 'Final clinical challenge'}</p>
              <h2 id="final-heading">{finalRevealed ? currentGame.final.response : currentGame.final.clue}</h2>
              {finalRevealed ? <div className="source-card"><span>Textbook source</span><strong>{currentGame.final.source}</strong></div> : <label className="final-wager">Team wager used for scoring <input type="number" min="0" step="100" value={wager} onChange={(event) => setWager(Math.max(0, Number(event.target.value)))} /></label>}
            </div>
            <div className="final-actions">
              {!finalRevealed ? <button type="button" className="primary-button" onClick={() => setFinalRevealed(true)}>Reveal final response</button> : teams.map((team, index) => (
                <div className={`final-team-row ${finalScored.has(index) ? 'scored' : ''}`} key={team.name}>
                  <strong style={{ color: team.color }}>{team.name}</strong>
                  <span>{money(team.score)}</span>
                  <button type="button" onClick={() => scoreFinal(index, false)} disabled={finalScored.has(index)}>−</button>
                  <button type="button" onClick={() => scoreFinal(index, true)} disabled={finalScored.has(index)}>+</button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
