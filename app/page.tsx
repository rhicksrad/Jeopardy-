'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { firstHalfGames, type Category, type Clue, type Game } from './game-data';
import { secondHalfGames } from './game-data-2';
import { RemoteDisplay } from './remote-display';
import { createRemoteSession, updateRemoteSession, type RemoteGameState } from './remote-session';

const allGames = [...firstHalfGames, ...secondHalfGames];
const allCategories = allGames.flatMap((game) => game.categories.map((item) => ({ ...item, gameTitle: game.title })));

type Team = { name: string; score: number; color: string; avatar: string };
type OpenClue = { clue: Clue; category: Category; key: string; dailyDouble: boolean };

const initialTeams: Team[] = [
  { name: 'Blue Boluses', score: 0, color: '#45a5ff', avatar: '🐕' },
  { name: 'Gold Gauze', score: 0, color: '#ffca3a', avatar: '🐈' },
  { name: 'Coral Crash Cart', score: 0, color: '#ff6f61', avatar: '🩺' },
];

const avatarChoices = ['🐕', '🐈', '🩺', '🚑', '🫀', '🐾'];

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

function money(value: number) {
  const sign = value < 0 ? '−' : '';
  return `${sign}$${Math.abs(value).toLocaleString()}`;
}

export default function Home() {
  const [screen, setScreen] = useState<'lobby' | 'setup' | 'board'>('lobby');
  const [setupMode, setSetupMode] = useState<'choose' | 'local' | 'remote'>('choose');
  const [currentGame, setCurrentGame] = useState<Game>(allGames[0]);
  const [selectedGameId, setSelectedGameId] = useState(allGames[0].id);
  const [used, setUsed] = useState<Set<string>>(new Set());
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [controllingTeam, setControllingTeam] = useState(0);
  const [buzzerTeam, setBuzzerTeam] = useState<number | null>(null);
  const [lockedOut, setLockedOut] = useState<Set<number>>(new Set());
  const [resolutionNote, setResolutionNote] = useState('');
  const [openClue, setOpenClue] = useState<OpenClue | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [wager, setWager] = useState(500);
  const [finalOpen, setFinalOpen] = useState(false);
  const [finalRevealed, setFinalRevealed] = useState(false);
  const [finalScored, setFinalScored] = useState<Set<number>>(new Set());
  const [finalWagers, setFinalWagers] = useState([500, 500, 500]);
  const [displayCode, setDisplayCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [remoteSessionCode, setRemoteSessionCode] = useState('');
  const [remoteStarting, setRemoteStarting] = useState(false);
  const [remoteError, setRemoteError] = useState('');
  const remoteSyncTimer = useRef<number | null>(null);

  const clueCount = useMemo(() => currentGame.categories.reduce((sum, item) => sum + item.clues.length, 0), [currentGame]);
  const completed = used.size;

  const remoteState = useMemo<RemoteGameState>(() => ({
    version: 1,
    phase: screen === 'setup' ? 'setup' : 'game',
    game: {
      title: currentGame.title,
      subtitle: currentGame.subtitle,
      chapterRange: currentGame.chapterRange,
      categories: currentGame.categories.map((categoryItem) => ({
        title: categoryItem.title,
        source: categoryItem.source,
        values: categoryItem.clues.map((clue) => clue.value),
      })),
    },
    teams,
    controllingTeam,
    used: Array.from(used),
    clueCount,
    openClue: openClue ? {
      key: openClue.key,
      categoryTitle: openClue.category.title,
      value: openClue.dailyDouble ? wager : openClue.clue.value,
      dailyDouble: openClue.dailyDouble,
      clue: openClue.clue.clue,
      revealed,
      response: revealed ? openClue.clue.response : undefined,
      source: revealed ? openClue.clue.source : undefined,
      resolutionNote,
      buzzerTeam,
      lockedOut: Array.from(lockedOut),
    } : null,
    final: {
      open: finalOpen,
      revealed: finalRevealed,
      clue: finalOpen ? currentGame.final.clue : undefined,
      response: finalOpen && finalRevealed ? currentGame.final.response : undefined,
      source: finalOpen && finalRevealed ? currentGame.final.source : undefined,
    },
    updatedAt: new Date().toISOString(),
  }), [buzzerTeam, clueCount, controllingTeam, currentGame, finalOpen, finalRevealed, lockedOut, openClue, resolutionNote, revealed, screen, teams, used, wager]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedDisplay = params.get('display')?.trim().toUpperCase();
    const displayTimer = requestedDisplay && /^[A-HJ-NP-Z2-9]{6}$/.test(requestedDisplay)
      ? window.setTimeout(() => setDisplayCode(requestedDisplay), 0)
      : null;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenClue(null);
        setFinalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      if (displayTimer !== null) window.clearTimeout(displayTimer);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    if (!remoteSessionCode || (screen !== 'setup' && screen !== 'board')) return;
    if (remoteSyncTimer.current) window.clearTimeout(remoteSyncTimer.current);
    remoteSyncTimer.current = window.setTimeout(() => {
      updateRemoteSession(remoteSessionCode, remoteState).catch((caught: unknown) => {
        setRemoteError(caught instanceof Error ? caught.message : 'The projector could not be updated.');
      });
    }, 120);
    return () => {
      if (remoteSyncTimer.current) window.clearTimeout(remoteSyncTimer.current);
    };
  }, [remoteSessionCode, remoteState, screen]);

  const openSetup = (game: Game) => {
    setCurrentGame(game);
    setTeams(initialTeams);
    setRemoteSessionCode('');
    setRemoteError('');
    setSetupMode('choose');
    setScreen('setup');
  };

  const startGame = () => {
    setRemoteSessionCode('');
    setRemoteError('');
    setUsed(new Set());
    setTeams((previous) => previous.map((team, index) => ({ ...team, name: team.name.trim() || `Team ${index + 1}`, score: 0 })));
    setControllingTeam(0);
    setBuzzerTeam(null);
    setLockedOut(new Set());
    setResolutionNote('');
    setOpenClue(null);
    setRevealed(false);
    setFinalOpen(false);
    setFinalRevealed(false);
    setFinalScored(new Set());
    setFinalWagers([500, 500, 500]);
    setScreen('board');
  };

  const startRemoteSetup = async () => {
    setRemoteStarting(true);
    setRemoteError('');
    const normalizedTeams = teams.map((team, index) => ({ ...team, name: team.name.trim() || `Team ${index + 1}`, score: 0 }));
    const initialRemoteState: RemoteGameState = {
      ...remoteState,
      phase: 'setup',
      teams: normalizedTeams,
      controllingTeam: 0,
      used: [],
      openClue: null,
      final: { open: false, revealed: false },
      updatedAt: new Date().toISOString(),
    };

    try {
      const code = await createRemoteSession(initialRemoteState);
      setTeams(normalizedTeams);
      setUsed(new Set());
      setControllingTeam(0);
      setBuzzerTeam(null);
      setLockedOut(new Set());
      setResolutionNote('');
      setOpenClue(null);
      setRevealed(false);
      setFinalOpen(false);
      setFinalRevealed(false);
      setFinalScored(new Set());
      setFinalWagers([500, 500, 500]);
      setRemoteSessionCode(code);
      window.history.replaceState({}, '', `${window.location.pathname}?host=${code}`);
      setSetupMode('remote');
    } catch (caught: unknown) {
      setRemoteError(caught instanceof Error ? caught.message : 'Could not create the classroom session.');
    } finally {
      setRemoteStarting(false);
    }
  };

  const startConnectedGame = () => {
    setUsed(new Set());
    setTeams((previous) => previous.map((team, index) => ({ ...team, name: team.name.trim() || `Team ${index + 1}`, score: 0 })));
    setControllingTeam(0);
    setBuzzerTeam(null);
    setLockedOut(new Set());
    setResolutionNote('');
    setOpenClue(null);
    setRevealed(false);
    setFinalOpen(false);
    setFinalRevealed(false);
    setFinalScored(new Set());
    setFinalWagers([500, 500, 500]);
    setScreen('board');
  };

  const returnToLobby = () => {
    setRemoteSessionCode('');
    setRemoteError('');
    setSetupMode('choose');
    window.history.replaceState({}, '', window.location.pathname);
    setScreen('lobby');
  };

  const joinProjector = () => {
    const code = joinCode.trim().toUpperCase();
    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) {
      setRemoteError('Enter the six-character classroom code shown on the teacher’s phone.');
      return;
    }
    window.location.assign(`${window.location.pathname}?display=${code}`);
  };

  const openTile = (categoryItem: Category, clue: Clue, categoryIndex: number, clueIndex: number) => {
    const key = `${categoryIndex}-${clueIndex}`;
    if (used.has(key)) return;
    const dailyDouble = currentGame.categories.length > 1 && categoryIndex === 2 && clueIndex === 3;
    setWager(Math.max(100, Math.min(1000, Math.max(teams[controllingTeam].score, 500))));
    setOpenClue({ clue, category: categoryItem, key, dailyDouble });
    setBuzzerTeam(dailyDouble ? controllingTeam : null);
    setLockedOut(new Set());
    setResolutionNote('');
    setRevealed(false);
  };

  const closeResolved = () => {
    setOpenClue(null);
    setBuzzerTeam(null);
    setLockedOut(new Set());
    setResolutionNote('');
    setRevealed(false);
  };

  const resolveClue = (note: string) => {
    if (!openClue) return;
    setUsed((previous) => new Set(previous).add(openClue.key));
    setResolutionNote(note);
    setRevealed(true);
  };

  const scoreClue = (correct: boolean) => {
    if (!openClue || buzzerTeam === null) return;
    const answeringTeam = buzzerTeam;
    const points = openClue.dailyDouble ? Math.max(100, wager) : openClue.clue.value;
    setTeams((previous) => previous.map((team, index) => index === answeringTeam ? { ...team, score: team.score + (correct ? points : -points) } : team));

    if (correct) {
      if (!openClue.dailyDouble) setControllingTeam(answeringTeam);
      resolveClue(openClue.dailyDouble
        ? `${teams[answeringTeam].name} is correct and keeps board control.`
        : `${teams[answeringTeam].name} is correct and chooses the next clue.`);
      return;
    }

    const nextLockedOut = new Set(lockedOut).add(answeringTeam);
    setLockedOut(nextLockedOut);
    if (openClue.dailyDouble) {
      resolveClue(`${teams[answeringTeam].name} missed the Clinical Double but keeps board control.`);
    } else if (nextLockedOut.size === teams.length) {
      resolveClue(`All three teams missed. ${teams[controllingTeam].name} keeps board control.`);
    } else {
      setBuzzerTeam(null);
      setResolutionNote(`${teams[answeringTeam].name} missed and is locked out. Rebound is open to the remaining teams.`);
    }
  };

  const scoreFinal = (teamIndex: number, correct: boolean) => {
    if (finalScored.has(teamIndex)) return;
    const teamWager = Math.max(0, finalWagers[teamIndex]);
    setTeams((previous) => previous.map((team, index) => index === teamIndex ? { ...team, score: team.score + (correct ? teamWager : -teamWager) } : team));
    setFinalScored((previous) => new Set(previous).add(teamIndex));
  };

  const resetBoard = () => {
    setUsed(new Set());
    setTeams((previous) => previous.map((team) => ({ ...team, score: 0 })));
    setControllingTeam(0);
    setBuzzerTeam(null);
    setLockedOut(new Set());
    setResolutionNote('');
    setOpenClue(null);
    setRevealed(false);
    setFinalOpen(false);
    setFinalRevealed(false);
    setFinalScored(new Set());
  };

  const confirmResetBoard = () => {
    if (window.confirm('Reset this game? This will clear every score and reopen every clue.')) resetBoard();
  };

  const confirmReturnToLobby = () => {
    const gameHasStarted = remoteSessionCode || used.size > 0 || teams.some((team) => team.score !== 0);
    if (gameHasStarted && !window.confirm('Leave this game? The phone controller will close and the current scores will not be saved.')) return;
    returnToLobby();
  };

  if (displayCode) return <RemoteDisplay code={displayCode} />;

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
          <p className="hero-copy">Turn the core ECC textbook into a room-filling clinical challenge. Play a complete chapter-block game or shuffle the whole book.</p>
          <div className="hero-stats" aria-label="Game statistics">
            <div><strong>12</strong><span>Full games</span></div>
            <div><strong>360</strong><span>Clinical clues</span></div>
            <div><strong>72</strong><span>Chapter units</span></div>
            <div><strong>2</strong><span>Full-game modes</span></div>
          </div>
        </section>

        <section className="play-modes" aria-labelledby="play-heading">
          <div className="section-heading">
            <div><p className="section-kicker">Choose your round</p><h2 id="play-heading">Choose a complete game</h2></div>
            <p>Every response includes its textbook chapter source after reveal.</p>
          </div>

          <div className="mode-grid">
            <article className="mode-card featured-card">
              <span className="mode-number">01</span>
              <div className="mode-icon">▦</div>
              <p className="mode-label">Chapter-block game</p>
              <h3>Choose a full ECC unit</h3>
              <p>Every option includes six related chapter categories, 30 increasing-value clues, one Clinical Double, and a Final Case.</p>
              <select value={selectedGameId} onChange={(event) => setSelectedGameId(event.target.value)} aria-label="Choose a curated game">
                {allGames.map((game, index) => <option key={game.id} value={game.id}>{index + 1}. {game.title}</option>)}
              </select>
              <button type="button" className="launch-button" onClick={() => openSetup(allGames.find((game) => game.id === selectedGameId) ?? allGames[0])}>Set up teams <span>→</span></button>
            </article>

            <article className="mode-card mashup-card">
              <span className="mode-number">02</span>
              <div className="mode-icon">✦</div>
              <p className="mode-label">Whole book mashup</p>
              <h3>Let the ICU decide</h3>
              <p>Draw six random chapter units from all 20 Parts. Every launch creates a fresh board.</p>
              <div className="mashup-orbit" aria-hidden="true"><span>20</span><small>BOOK<br/>PARTS</small></div>
              <button type="button" className="gold-button" onClick={() => openSetup(makeMashup())}>Shuffle &amp; set up <span>↻</span></button>
            </article>
          </div>
        </section>

        <section className="remote-join" aria-labelledby="remote-join-heading">
          <div className="remote-join-copy">
            <span className="phone-orbit" aria-hidden="true">📱</span>
            <div><p className="section-kicker">Phone + projector</p><h2 id="remote-join-heading">Join a teacher’s live game</h2><p>Enter the code shown on the teacher’s phone. This screen becomes the student-safe projector board.</p></div>
          </div>
          <div className="remote-code-entry">
            <label htmlFor="class-code">Class code</label>
            <input id="class-code" value={joinCode} maxLength={6} placeholder="ABC234" onChange={(event) => { setJoinCode(event.target.value.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, '')); setRemoteError(''); }} onKeyDown={(event) => event.key === 'Enter' && joinProjector()} />
            <button type="button" onClick={joinProjector}>Open projector display <span>→</span></button>
          </div>
          {remoteError && <p className="remote-error" role="alert">{remoteError}</p>}
        </section>

        <section className="teacher-flow" aria-labelledby="flow-heading">
          <div className="section-heading compact-heading">
            <div><p className="section-kicker">Teacher-led play</p><h2 id="flow-heading">How a classroom round works</h2></div>
            <p>The website tracks board control, buzz order, lockouts, rebounds, and scoring while students use physical whistles.</p>
          </div>
          <div className="flow-grid">
            <article className="flow-step"><span className="flow-number">1</span><div><strong>Control only picks</strong><p>The highlighted team selects the next clue, but does not own the answer. Team 1 starts the game.</p></div></article>
            <article className="flow-step"><span className="flow-number">2</span><div><strong>Everyone can whistle</strong><p>After the clue is read, the teacher clicks the team that buzzed first.</p></div></article>
            <article className="flow-step"><span className="flow-number">3</span><div><strong>Correct takes control</strong><p>A miss locks that team out for the clue; remaining teams may rebound.</p></div></article>
          </div>
          <p className="rule-callout"><strong>Special rounds:</strong> only the team with board control answers a Clinical Double. In Final Case, all three teams make separate wagers.</p>
        </section>

        <section className="catalog" aria-labelledby="catalog-heading">
          <div className="section-heading compact-heading">
            <div><p className="section-kicker">Curriculum map</p><h2 id="catalog-heading">12 complete chapter-block games</h2></div>
            <p>Organized by clinical workflow and the textbook’s chapter structure.</p>
          </div>
          <div className="game-catalog">
            {allGames.map((game, index) => (
              <button type="button" className="catalog-card" key={game.id} onClick={() => openSetup(game)}>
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

  if (screen === 'setup') {
    if (setupMode === 'choose') {
      return (
        <main className="setup-shell">
          <section className="setup-card setup-choice-card" aria-labelledby="setup-choice-heading">
            <button type="button" className="setup-back" onClick={returnToLobby}>← Back to games</button>
            <p className="section-kicker">Step 1 · Choose your screens</p>
            <h1 id="setup-choice-heading">How will the class play?</h1>
            <p className="setup-intro">For a classroom, connect the projector first. Team naming happens next and appears live for the students.</p>
            <div className="setup-game"><span>Selected game</span><strong>{currentGame.title}</strong><small>{currentGame.chapterRange}</small></div>
            {remoteError && <p className="remote-error setup-error" role="alert">{remoteError}</p>}
            <div className="setup-mode-grid">
              <button type="button" className="setup-mode-button recommended" onClick={startRemoteSetup} disabled={remoteStarting}><span className="setup-mode-icon">📱</span><span><small>Recommended for class</small><strong>{remoteStarting ? 'Creating classroom…' : 'Phone + projector'}</strong><em>Create the projector code first, then name teams on the phone.</em></span><b>→</b></button>
              <button type="button" className="setup-mode-button" onClick={() => setSetupMode('local')}><span className="setup-mode-icon">▣</span><span><small>Simple option</small><strong>One screen only</strong><em>Name teams and run everything from this device.</em></span><b>→</b></button>
            </div>
          </section>
        </main>
      );
    }

    return (
      <main className={`setup-shell ${setupMode === 'remote' ? 'remote-team-setup' : ''}`}>
        <section className="setup-card" aria-labelledby="setup-heading">
          <button type="button" className="setup-back" onClick={setupMode === 'remote' ? confirmReturnToLobby : () => setSetupMode('choose')}>{setupMode === 'remote' ? '← Leave classroom' : '← Change screen setup'}</button>
          {setupMode === 'remote' && remoteSessionCode && (
            <section className="setup-projector-stage" aria-label="Connect the projector">
              <div className="setup-stage-copy"><p className="section-kicker">Step 1 · Connect projector</p><h2>Enter code <strong>{remoteSessionCode}</strong></h2><p>On the projector, open this website and enter the code under “Join a teacher’s live game.” Students will then see the team setup update live.</p><a href={`${window.location.pathname}?display=${remoteSessionCode}`} target="_blank" rel="noreferrer">Test projector view ↗</a></div>
              <QRCodeSVG value={`${window.location.origin}${window.location.pathname}?display=${remoteSessionCode}`} size={132} bgColor="#ffffff" fgColor="#03143f" level="M" />
            </section>
          )}
          <p className="section-kicker">{setupMode === 'remote' ? 'Step 2 · Build the teams' : 'Step 1 · Build the teams'}</p>
          <h1 id="setup-heading">Name your care teams</h1>
          <p className="setup-intro">Choose a name and avatar for each student group. {setupMode === 'remote' ? 'The projector updates as you type. ' : ''}Team 1 begins by picking the first clue.</p>
          <div className="setup-game"><span>Playing</span><strong>{currentGame.title}</strong><small>{currentGame.chapterRange}</small></div>
          <div className="team-setup-grid">
            {teams.map((team, teamIndex) => (
              <article className="team-setup-card" key={team.color} style={{ '--team-color': team.color } as React.CSSProperties}>
                <div className="setup-team-heading"><span className="setup-avatar-preview">{team.avatar}</span><div><small>Team {teamIndex + 1}{teamIndex === 0 ? ' · starts' : ''}</small><strong>{team.name || `Team ${teamIndex + 1}`}</strong></div></div>
                <label>Team name<input value={team.name} maxLength={24} onChange={(event) => setTeams((previous) => previous.map((item, index) => index === teamIndex ? { ...item, name: event.target.value } : item))} /></label>
                <fieldset><legend>Choose an avatar</legend><div className="avatar-options">{avatarChoices.map((avatar) => <button type="button" key={avatar} className={team.avatar === avatar ? 'selected' : ''} onClick={() => setTeams((previous) => previous.map((item, index) => index === teamIndex ? { ...item, avatar } : item))} aria-label={`Use ${avatar} for ${team.name || `Team ${teamIndex + 1}`}`} aria-pressed={team.avatar === avatar}>{avatar}</button>)}</div></fieldset>
              </article>
            ))}
          </div>
          <div className="setup-rules"><span>① Control team picks a clue</span><span>② All teams may answer</span><span>③ Correct team picks next</span></div>
          {remoteError && <p className="remote-error setup-error" role="alert">{remoteError}</p>}
          <button type="button" className={`start-game-button ${setupMode === 'remote' ? 'remote-start-button' : 'local-start-button'}`} onClick={setupMode === 'remote' ? startConnectedGame : startGame}><span><small>{setupMode === 'remote' ? 'Step 3 · Projector advances automatically' : 'Step 2'}</small>{setupMode === 'remote' ? 'Start game on phone + projector' : 'Start game on this device'}</span><b>→</b></button>
        </section>
      </main>
    );
  }

  return (
    <main className={`game-shell ${remoteSessionCode ? 'remote-host-shell' : ''}`}>
      {remoteSessionCode && (
        <section className="remote-host-bar" aria-label="Phone controller connection">
          <div className="remote-host-status"><span className="status-dot" /><div><small>Phone controller · live</small><strong>Projector code {remoteSessionCode}</strong></div></div>
          <details>
            <summary>Set up projector</summary>
            <div className="projector-connect-card">
              <QRCodeSVG value={`${window.location.origin}${window.location.pathname}?display=${remoteSessionCode}`} size={126} bgColor="#ffffff" fgColor="#03143f" level="M" />
              <div><span>On the projector</span><strong>{remoteSessionCode}</strong><ol><li>Open this same website.</li><li>Enter this code under “Join a teacher’s live game.”</li></ol><a href={`${window.location.pathname}?display=${remoteSessionCode}`} target="_blank" rel="noreferrer">Test the projector view ↗</a></div>
            </div>
          </details>
          {remoteError && <p className="remote-host-error" role="alert">{remoteError}</p>}
        </section>
      )}
      <header className="topbar">
        <button type="button" className="brand-mark" onClick={confirmReturnToLobby} aria-label="Leave game and return to lobby" title="Leave game">V</button>
        <div className="game-title-block">
          <p className="eyebrow">{currentGame.chapterRange}</p>
          <h1>{currentGame.title}</h1>
          <p>{currentGame.subtitle}</p>
        </div>
        <div className="toolbar">
          <span className="progress-chip">{completed}/{clueCount} clues</span>
          <button type="button" onClick={() => document.documentElement.requestFullscreen?.()} aria-label="Enter fullscreen" title="Fullscreen">⛶</button>
          <button type="button" onClick={confirmResetBoard} aria-label="Reset scores and board" title="Reset game">↻</button>
          <button type="button" onClick={confirmReturnToLobby} aria-label="Leave game and choose another game" title="Leave game">×</button>
        </div>
      </header>

      <section className="score-strip" aria-label="Team scores and board control">
        {teams.map((team, index) => (
          <button type="button" key={`${team.color}-${team.name}`} className={`team-score ${controllingTeam === index ? 'active' : ''}`} onClick={() => setControllingTeam(index)} style={{ '--team-color': team.color } as React.CSSProperties} aria-label={`Give board control to ${team.name}`}>
            <span className="score-team-name"><em>{team.avatar}</em>{controllingTeam === index ? (remoteSessionCode ? 'Picks next · ' : 'Chooses next · ') : ''}{team.name}</span>
            <strong>{money(team.score)}</strong>
          </button>
        ))}
        <button type="button" className="final-button" onClick={() => { setFinalOpen(true); setFinalRevealed(false); setFinalScored(new Set()); setFinalWagers(teams.map((team) => Math.max(0, Math.min(team.score, 500)))); }}>
          <span>Final Case</span><strong>★</strong>
        </button>
      </section>

      {remoteSessionCode && <section className="phone-answer-rule" aria-label="Teacher's next step"><span className="teacher-step-number">1</span><div><small>Teacher’s next step</small><strong>Ask {teams[controllingTeam].avatar} {teams[controllingTeam].name} to pick any clue</strong><b>They pick only—all 3 teams may answer.</b></div></section>}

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
        <p><span className="status-dot" /> {teams[controllingTeam].avatar} <strong>{teams[controllingTeam].name}</strong> has board control and chooses next</p>
        <p>All teams may whistle after the clue opens · teacher clicks the first buzzer</p>
      </footer>

      {openClue && (
        <div className="modal-backdrop" role="presentation" onClick={() => revealed ? closeResolved() : setOpenClue(null)}>
          <section className={`clue-card ${remoteSessionCode ? 'phone-clue-card' : ''}`} role="dialog" aria-modal="true" aria-labelledby="clue-heading" onClick={(event) => event.stopPropagation()}>
            <div className="clue-card-top">
              <p>{openClue.category.title} <span>·</span> {openClue.dailyDouble ? 'Clinical Double' : `$${openClue.clue.value}`}</p>
              <button type="button" onClick={() => revealed ? closeResolved() : setOpenClue(null)} aria-label="Close clue">×</button>
            </div>
            {openClue.dailyDouble && !revealed && (
              <div className="double-wager">
                <span>✦ {teams[controllingTeam].avatar} {teams[controllingTeam].name} only</span>
                <label>Wager <input type="number" min="100" step="100" value={wager} onChange={(event) => setWager(Math.max(100, Number(event.target.value)))} /></label>
              </div>
            )}
            <div className="clue-body">
              {remoteSessionCode && <div className="teacher-action-card" aria-live="polite"><span>{revealed ? '4' : openClue.dailyDouble ? '2' : buzzerTeam === null ? '2' : '3'}</span><div><small>Teacher’s next step</small><strong>{revealed ? 'Read the response aloud, then return to the board.' : openClue.dailyDouble ? `Enter the wager, read the clue, then score ${teams[controllingTeam].name}.` : buzzerTeam === null ? (lockedOut.size > 0 ? 'Rebound is open. Tap the next eligible team that whistles.' : 'Read the clue aloud. Tap whichever team whistles first.') : `Listen to ${teams[buzzerTeam].name}’s response, then mark it below.`}</strong></div></div>}
              <p className="clue-type">{revealed ? 'Correct response' : 'Clue'}</p>
              <h2 id="clue-heading">{revealed ? openClue.clue.response : openClue.clue.clue}</h2>
              {remoteSessionCode && !revealed && <div className="instructor-key"><span>Private teacher key · not sent to projector</span><strong>{openClue.clue.response}</strong><small>{openClue.clue.source}</small></div>}
              {!revealed && !openClue.dailyDouble && (
                <div className="buzz-panel" aria-label="Select the first team to buzz">
                  <p><strong>Open buzz-in · all 3 teams may answer</strong><span>The control team only picked the clue. Tap whichever team whistles first.</span></p>
                  <div className="buzz-options">
                    {teams.map((team, index) => {
                      const isLocked = lockedOut.has(index);
                      return <button type="button" key={team.color} className={`buzz-team-button ${buzzerTeam === index ? 'selected' : ''} ${isLocked ? 'locked' : ''}`} disabled={isLocked} onClick={() => setBuzzerTeam(index)} style={{ '--team-color': team.color } as React.CSSProperties}><span>{team.avatar}</span><strong>{team.name}</strong><small>{isLocked ? 'Locked out' : buzzerTeam === index ? 'Buzzed first' : 'Eligible · tap on whistle'}</small></button>;
                    })}
                  </div>
                </div>
              )}
              {!revealed && openClue.dailyDouble && <p className="dd-owner">Only the team with board control answers. Other teams cannot rebound.</p>}
              {!revealed && resolutionNote && <div className="rebound-note" role="status">{resolutionNote}</div>}
              {revealed && resolutionNote && <div className="resolution-banner" role="status">{resolutionNote}</div>}
              {revealed && <div className="source-card"><span>Textbook source</span><strong>{openClue.clue.source}</strong></div>}
            </div>
            <div className="clue-actions">
              {!revealed ? (
                <>
                  <button type="button" className="secondary-button" onClick={() => resolveClue(`No team answered. ${teams[controllingTeam].name} keeps board control.`)}>No more answers · reveal response</button>
                  <div className="scoring-team"><span>{openClue.dailyDouble ? 'Answering team' : buzzerTeam === null ? 'Waiting for a whistle' : 'First buzzer'}</span><strong style={{ color: buzzerTeam === null ? '#91a4cd' : teams[buzzerTeam].color }}>{buzzerTeam === null ? 'Select a team above' : `${teams[buzzerTeam].avatar} ${teams[buzzerTeam].name}`}</strong></div>
                  <button type="button" className="incorrect-button" onClick={() => scoreClue(false)} disabled={buzzerTeam === null}>Mark missed −{money(openClue.dailyDouble ? wager : openClue.clue.value)}</button>
                  <button type="button" className="correct-button" onClick={() => scoreClue(true)} disabled={buzzerTeam === null}>Mark correct +{money(openClue.dailyDouble ? wager : openClue.clue.value)}</button>
                </>
              ) : <button type="button" className="primary-button return-board-button" onClick={closeResolved}>Done · return to board</button>}
            </div>
          </section>
        </div>
      )}

      {finalOpen && (
        <div className="modal-backdrop final-backdrop" role="presentation">
          <section className={`clue-card final-card ${remoteSessionCode ? 'phone-clue-card' : ''}`} role="dialog" aria-modal="true" aria-labelledby="final-heading">
            <div className="clue-card-top">
              <p>★ Final Case · {currentGame.title}</p>
              <button type="button" onClick={() => setFinalOpen(false)} aria-label="Close final case">×</button>
            </div>
            <div className="clue-body">
              {remoteSessionCode && <div className="teacher-action-card"><span>★</span><div><small>Final Case</small><strong>{finalRevealed ? 'Read the response, then mark each team Missed or Correct below.' : 'Enter each wager, read the clue, then reveal the response when time is up.'}</strong></div></div>}
              <p className="clue-type">{finalRevealed ? 'Correct response' : 'Final clinical challenge'}</p>
              <h2 id="final-heading">{finalRevealed ? currentGame.final.response : currentGame.final.clue}</h2>
              {remoteSessionCode && !finalRevealed && <div className="instructor-key final-instructor-key"><span>Private teacher key · not sent to projector</span><strong>{currentGame.final.response}</strong><small>{currentGame.final.source}</small></div>}
              {finalRevealed ? <div className="source-card"><span>Textbook source</span><strong>{currentGame.final.source}</strong></div> : <div className="final-wagers"><p>Enter each team’s private wager</p>{teams.map((team, index) => <label key={team.color}><span style={{ color: team.color }}>{team.avatar} {team.name}</span><input type="number" min="0" max={Math.max(0, team.score)} step="100" value={finalWagers[index]} onChange={(event) => setFinalWagers((previous) => previous.map((item, wagerIndex) => wagerIndex === index ? Math.max(0, Math.min(Math.max(0, team.score), Number(event.target.value))) : item))} /></label>)}</div>}
            </div>
            <div className="final-actions">
              {!finalRevealed ? <button type="button" className="primary-button" onClick={() => setFinalRevealed(true)}>Reveal final response</button> : <>
                {teams.map((team, index) => (
                  <div className={`final-team-row ${finalScored.has(index) ? 'scored' : ''}`} key={team.name}>
                    <strong style={{ color: team.color }}>{team.avatar} {team.name}</strong>
                    <span>{money(team.score)} · wager {money(finalWagers[index])}</span>
                    <button type="button" onClick={() => scoreFinal(index, false)} disabled={finalScored.has(index)} aria-label={`Mark ${team.name} missed Final Case`}>Missed</button>
                    <button type="button" onClick={() => scoreFinal(index, true)} disabled={finalScored.has(index)} aria-label={`Mark ${team.name} correct in Final Case`}>Correct</button>
                  </div>
                ))}
                <button type="button" className="secondary-button" onClick={() => setFinalOpen(false)}>Done · show final scores</button>
              </>}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
