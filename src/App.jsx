import { useEffect, useRef, useState } from "react";
import templeBackground from "./assets/temple-sunset.png";
import relaxLoopTrack from "./assets/wind-through-the-garden.mp3";

const BOARD_SIZE = 8;
const STARTING_SCORE = 5;
const STARTING_LIVES = 3;
const MATCH_SFX_DURATION_SECONDS = 0.33;
const RELAX_TRACK_VOLUME = 0.42;
const BEST_SCORE_STORAGE_KEY = "kanji-combo-best";
const LEGACY_BEST_SCORE_STORAGE_KEY = "kanji-crush-best";

const KANJI_POOL = [
  { char: "一", difficulty: "easy", points: 1, weight: 6 },
  { char: "二", difficulty: "easy", points: 1, weight: 6 },
  { char: "三", difficulty: "easy", points: 1, weight: 6 },
  { char: "四", difficulty: "easy", points: 1, weight: 6 },
  { char: "五", difficulty: "easy", points: 1, weight: 6 },
  { char: "六", difficulty: "easy", points: 1, weight: 6 },
  { char: "七", difficulty: "easy", points: 1, weight: 6 },
  { char: "八", difficulty: "easy", points: 1, weight: 6 },
  { char: "九", difficulty: "easy", points: 1, weight: 6 },
  { char: "十", difficulty: "easy", points: 1, weight: 6 },
  { char: "日", difficulty: "easy", points: 1, weight: 6 },
  { char: "月", difficulty: "easy", points: 1, weight: 6 },
  { char: "火", difficulty: "easy", points: 1, weight: 6 },
  { char: "水", difficulty: "easy", points: 1, weight: 6 },
  { char: "木", difficulty: "easy", points: 1, weight: 6 },
  { char: "金", difficulty: "easy", points: 1, weight: 6 },
  { char: "土", difficulty: "easy", points: 1, weight: 6 },
  { char: "山", difficulty: "easy", points: 1, weight: 6 },
  { char: "川", difficulty: "medium", points: 2, weight: 3 },
  { char: "田", difficulty: "medium", points: 2, weight: 3 },
  { char: "人", difficulty: "medium", points: 2, weight: 3 },
  { char: "口", difficulty: "medium", points: 2, weight: 3 },
  { char: "目", difficulty: "medium", points: 2, weight: 3 },
  { char: "耳", difficulty: "medium", points: 2, weight: 3 },
  { char: "手", difficulty: "medium", points: 2, weight: 3 },
  { char: "足", difficulty: "medium", points: 2, weight: 3 },
  { char: "心", difficulty: "medium", points: 2, weight: 3 },
  { char: "雨", difficulty: "medium", points: 2, weight: 3 },
  { char: "電", difficulty: "medium", points: 2, weight: 3 },
  { char: "車", difficulty: "medium", points: 2, weight: 3 },
  { char: "学", difficulty: "medium", points: 2, weight: 3 },
  { char: "校", difficulty: "medium", points: 2, weight: 3 },
  { char: "海", difficulty: "medium", points: 2, weight: 3 },
  { char: "森", difficulty: "medium", points: 2, weight: 3 },
  { char: "龍", difficulty: "hard", points: 4, weight: 1 },
  { char: "鬼", difficulty: "hard", points: 4, weight: 1 },
  { char: "魔", difficulty: "hard", points: 4, weight: 1 },
  { char: "夢", difficulty: "hard", points: 4, weight: 1 },
  { char: "鏡", difficulty: "hard", points: 4, weight: 1 },
  { char: "鷹", difficulty: "hard", points: 4, weight: 1 }
];

const weightedKanjiPool = KANJI_POOL.flatMap((kanji) =>
  Array.from({ length: kanji.weight }, () => kanji)
);
const kanjiByChar = new Map(KANJI_POOL.map((kanji) => [kanji.char, kanji]));

let tileCounter = 0;

function pickRandomKanji() {
  return weightedKanjiPool[Math.floor(Math.random() * weightedKanjiPool.length)];
}

function createTileFromKanji(kanji) {
  tileCounter += 1;
  return {
    id: tileCounter,
    char: kanji.char,
    difficulty: kanji.difficulty,
    points: kanji.points
  };
}

function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

function createBoard() {
  const totalTiles = BOARD_SIZE * BOARD_SIZE;
  const pairCount = totalTiles / 2;
  const pairedTiles = [];

  for (let index = 0; index < pairCount; index += 1) {
    const kanji = pickRandomKanji();
    pairedTiles.push(createTileFromKanji(kanji), createTileFromKanji(kanji));
  }

  const shuffled = shuffle(pairedTiles);
  const board = [];

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    const rowStart = row * BOARD_SIZE;
    board.push(shuffled.slice(rowStart, rowStart + BOARD_SIZE));
  }

  return board;
}

function getKanjiCounts(board) {
  const counts = new Map();
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const char = board[row][col].char;
      counts.set(char, (counts.get(char) || 0) + 1);
    }
  }
  return counts;
}

function boardHasLonelyKanji(board) {
  const counts = getKanjiCounts(board);
  for (const count of counts.values()) {
    if (count < 2) {
      return true;
    }
  }
  return false;
}

function tileHasPair(board, row, col) {
  const targetChar = board[row][col].char;
  let seen = 0;

  for (let boardRow = 0; boardRow < BOARD_SIZE; boardRow += 1) {
    for (let boardCol = 0; boardCol < BOARD_SIZE; boardCol += 1) {
      if (board[boardRow][boardCol].char === targetChar) {
        seen += 1;
        if (seen >= 2) {
          return true;
        }
      }
    }
  }

  return false;
}

function createSafeBoard() {
  while (true) {
    const candidate = createBoard();
    if (!boardHasLonelyKanji(candidate)) {
      return candidate;
    }
  }
}

function pickWeightedKanjiFromChars(allowedChars, excludedChar = null) {
  const eligible = KANJI_POOL.filter(
    (kanji) => allowedChars.has(kanji.char) && kanji.char !== excludedChar
  );

  if (eligible.length === 0) {
    return null;
  }

  const totalWeight = eligible.reduce(
    (currentWeight, kanji) => currentWeight + kanji.weight,
    0
  );

  let roll = Math.random() * totalWeight;

  for (const kanji of eligible) {
    roll -= kanji.weight;
    if (roll <= 0) {
      return kanji;
    }
  }

  return eligible[eligible.length - 1];
}

function chooseReplacementPair(board, firstPos, secondPos) {
  const firstTile = board[firstPos.row][firstPos.col];
  const secondTile = board[secondPos.row][secondPos.col];
  const counts = getKanjiCounts(board);

  counts.set(firstTile.char, (counts.get(firstTile.char) || 0) - 1);
  counts.set(secondTile.char, (counts.get(secondTile.char) || 0) - 1);

  if ((counts.get(firstTile.char) || 0) <= 0) {
    counts.delete(firstTile.char);
  }

  if ((counts.get(secondTile.char) || 0) <= 0) {
    counts.delete(secondTile.char);
  }

  const forcedChars = Array.from(counts.entries())
    .filter(([, count]) => count === 1)
    .map(([char]) => char);

  if (forcedChars.length > 2) {
    return null;
  }

  const allowedChars = new Set(
    Array.from(counts.entries())
      .filter(([, count]) => count >= 1)
      .map(([char]) => char)
  );

  if (allowedChars.size === 0) {
    const randomKanji = pickRandomKanji();
    return [randomKanji, randomKanji];
  }

  let replacementA = null;
  let replacementB = null;

  if (forcedChars.length === 2) {
    replacementA = kanjiByChar.get(forcedChars[0]) || null;
    replacementB = kanjiByChar.get(forcedChars[1]) || null;
  } else if (forcedChars.length === 1) {
    replacementA = kanjiByChar.get(forcedChars[0]) || null;
    replacementB =
      pickWeightedKanjiFromChars(allowedChars, forcedChars[0]) || replacementA;
  } else {
    replacementA = pickWeightedKanjiFromChars(allowedChars);
    replacementB =
      pickWeightedKanjiFromChars(allowedChars, replacementA?.char) ||
      replacementA;
  }

  if (!replacementA || !replacementB) {
    return null;
  }

  return Math.random() < 0.5
    ? [replacementA, replacementB]
    : [replacementB, replacementA];
}

function loadBestScore() {
  if (typeof window === "undefined") {
    return STARTING_SCORE;
  }

  const saved = Number(window.localStorage.getItem(BEST_SCORE_STORAGE_KEY));
  if (Number.isFinite(saved) && saved > 0) {
    return saved;
  }

  const legacySaved = Number(
    window.localStorage.getItem(LEGACY_BEST_SCORE_STORAGE_KEY)
  );
  if (Number.isFinite(legacySaved) && legacySaved > 0) {
    return legacySaved;
  }

  return STARTING_SCORE;
}

function createNoiseBuffer(audioContext, durationSeconds) {
  const frameCount = Math.ceil(audioContext.sampleRate * durationSeconds);
  const noiseBuffer = audioContext.createBuffer(
    1,
    frameCount,
    audioContext.sampleRate
  );
  const data = noiseBuffer.getChannelData(0);

  for (let index = 0; index < frameCount; index += 1) {
    const decay = 1 - index / frameCount;
    data[index] = (Math.random() * 2 - 1) * decay;
  }

  return noiseBuffer;
}

export default function App() {
  const [board, setBoard] = useState(() => createSafeBoard());
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(STARTING_SCORE);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [bestScore, setBestScore] = useState(() => loadBestScore());
  const [gameMode, setGameMode] = useState("freeplay");
  const [status, setStatus] = useState("Match identical kanji and build score.");
  const [gameOver, setGameOver] = useState(false);
  const audioContextRef = useRef(null);
  const whipNoiseBufferRef = useRef(null);
  const relaxAudioRef = useRef(null);

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
    }
  }, [score, bestScore]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(bestScore));
    }
  }, [bestScore]);

  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const relaxAudio = new Audio(relaxLoopTrack);
    relaxAudio.loop = true;
    relaxAudio.preload = "auto";
    relaxAudio.volume = RELAX_TRACK_VOLUME;
    relaxAudioRef.current = relaxAudio;

    return () => {
      relaxAudio.pause();
      relaxAudio.currentTime = 0;
      relaxAudioRef.current = null;
    };
  }, []);

  function setRelaxMusicPlaying(shouldPlay) {
    const relaxAudio = relaxAudioRef.current;
    if (!relaxAudio) {
      return;
    }

    if (!shouldPlay) {
      relaxAudio.pause();
      relaxAudio.currentTime = 0;
      return;
    }

    const playPromise = relaxAudio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  }

  function playMatchWhipSound() {
    if (typeof window === "undefined") {
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContextClass();
    }

    const audioContext = audioContextRef.current;
    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }

    if (
      !whipNoiseBufferRef.current ||
      whipNoiseBufferRef.current.sampleRate !== audioContext.sampleRate
    ) {
      whipNoiseBufferRef.current = createNoiseBuffer(
        audioContext,
        MATCH_SFX_DURATION_SECONDS
      );
    }

    const startAt = audioContext.currentTime;
    const stopAt = startAt + MATCH_SFX_DURATION_SECONDS;

    const masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(0.16, startAt);
    masterGain.connect(audioContext.destination);

    const noiseSource = audioContext.createBufferSource();
    noiseSource.buffer = whipNoiseBufferRef.current;

    const noiseFilter = audioContext.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.Q.setValueAtTime(1.2, startAt);
    noiseFilter.frequency.setValueAtTime(3400, startAt);
    noiseFilter.frequency.exponentialRampToValueAtTime(650, stopAt);

    const noiseGain = audioContext.createGain();
    noiseGain.gain.setValueAtTime(0.0001, startAt);
    noiseGain.gain.exponentialRampToValueAtTime(0.8, startAt + 0.016);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

    const bladeTone = audioContext.createOscillator();
    bladeTone.type = "triangle";
    bladeTone.frequency.setValueAtTime(1200, startAt);
    bladeTone.frequency.exponentialRampToValueAtTime(140, stopAt);

    const toneGain = audioContext.createGain();
    toneGain.gain.setValueAtTime(0.0001, startAt);
    toneGain.gain.exponentialRampToValueAtTime(0.2, startAt + 0.009);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);

    bladeTone.connect(toneGain);
    toneGain.connect(masterGain);

    noiseSource.start(startAt);
    bladeTone.start(startAt);
    noiseSource.stop(stopAt);
    bladeTone.stop(stopAt);

    window.setTimeout(() => {
      masterGain.disconnect();
    }, Math.ceil((MATCH_SFX_DURATION_SECONDS + 0.05) * 1000));
  }

  function resetRun(mode = gameMode) {
    setBoard(createSafeBoard());
    setSelected(null);
    setScore(STARTING_SCORE);
    setLives(STARTING_LIVES);
    setGameOver(false);
    if (mode === "relax") {
      setStatus("Relax mode: looping garden wind soundtrack is active.");
    } else {
      setStatus("Match identical kanji and build score.");
    }
  }

  function startMode(mode) {
    setGameMode(mode);
    setRelaxMusicPlaying(mode === "relax");
    resetRun(mode);
  }

  function restartGame() {
    resetRun(gameMode);
  }

  function handleTileClick(row, col) {
    if (gameOver) {
      return;
    }

    const clickedTile = board[row][col];

    if (!selected) {
      if (!tileHasPair(board, row, col)) {
        setBoard(createSafeBoard());
        setSelected(null);
        setStatus("Board refreshed. Every kanji now has a pair.");
        return;
      }

      setSelected({ row, col });
      setStatus(`Selected ${clickedTile.char}. Now click the same kanji.`);
      return;
    }

    if (selected.row === row && selected.col === col) {
      setSelected(null);
      setStatus("Selection cleared.");
      return;
    }

    const firstTile = board[selected.row][selected.col];

    if (firstTile.char !== clickedTile.char) {
      setSelected(null);
      setLives((previousLives) => {
        const nextLives = previousLives - 1;

        if (nextLives <= 0) {
          setGameOver(true);
          setStatus(
            `Wrong match: ${firstTile.char} then ${clickedTile.char}. No lives left.`
          );
          return 0;
        }

        setStatus(
          `Wrong match: ${firstTile.char} then ${clickedTile.char}. ${nextLives} lives left.`
        );
        return nextLives;
      });
      return;
    }

    const gainedPoints = firstTile.points + clickedTile.points;
    const firstSelection = { row: selected.row, col: selected.col };
    const secondSelection = { row, col };

    setBoard((previousBoard) => {
      const nextBoard = previousBoard.map((boardRow) => boardRow.slice());
      const replacements = chooseReplacementPair(
        previousBoard,
        firstSelection,
        secondSelection
      );

      if (!replacements) {
        return createSafeBoard();
      }

      const [replacementA, replacementB] = replacements;
      nextBoard[firstSelection.row][firstSelection.col] =
        createTileFromKanji(replacementA);
      nextBoard[secondSelection.row][secondSelection.col] =
        createTileFromKanji(replacementB);
      return boardHasLonelyKanji(nextBoard) ? createSafeBoard() : nextBoard;
    });
    setScore((previousScore) => previousScore + gainedPoints);
    setSelected(null);
    playMatchWhipSound();
    setStatus(`Matched ${firstTile.char}: +${gainedPoints} points.`);
  }

  return (
    <main className="app-shell">
      <div className="temple-backdrop" aria-hidden="true">
        <img src={templeBackground} alt="" />
      </div>

      <section className="game-card">
        <header className="title-area">
          <p className="game-tag">Phone Mode</p>
          <h1>Kanji Combo</h1>
          <p className="subtitle">
            {gameMode === "relax"
              ? "Relax mode: looped soundtrack + steady matching."
              : "Tap one kanji, then tap the same one."}
          </p>
        </header>

        <section className="mode-switch" aria-label="Game mode">
          <button
            type="button"
            className={`mode-btn ${gameMode === "freeplay" ? "active" : ""}`}
            onClick={() => startMode("freeplay")}
          >
            Freeplay
          </button>
          <button
            type="button"
            className={`mode-btn ${gameMode === "relax" ? "active" : ""}`}
            onClick={() => startMode("relax")}
          >
            Relax
          </button>
        </section>

        <section className="hud">
          <div className="metric">
            <span className="metric-label">Score</span>
            <strong>{score}</strong>
          </div>
          <div className="metric">
            <span className="metric-label">Lives</span>
            <strong>{lives}</strong>
          </div>
          <div className="metric">
            <span className="metric-label">Best</span>
            <strong>{bestScore}</strong>
          </div>
          <button type="button" className="restart-btn" onClick={restartGame}>
            New Run
          </button>
        </section>

        <p className={`status ${gameOver ? "danger" : ""}`}>{status}</p>

        <section className="board-wrap">
          <div className="board" role="grid" aria-label="Kanji match board">
            {board.map((row, rowIndex) =>
              row.map((tile, colIndex) => {
                const isSelected =
                  selected &&
                  selected.row === rowIndex &&
                  selected.col === colIndex;

                return (
                  <button
                    key={tile.id}
                    type="button"
                    aria-label={`${tile.char} ${tile.difficulty} kanji`}
                    className={`tile ${tile.difficulty} ${
                      isSelected ? "selected" : ""
                    }`}
                    onClick={() => handleTileClick(rowIndex, colIndex)}
                  >
                    {tile.char}
                  </button>
                );
              })
            )}
          </div>

          {gameOver ? (
            <div className="game-over-panel">
              <h2>Game Over</h2>
              <p>You ran out of lives.</p>
              <p>Try again and match identical symbols.</p>
              <button type="button" className="restart-btn" onClick={restartGame}>
                Restart
              </button>
            </div>
          ) : null}
        </section>
      </section>
    </main>
  );
}
