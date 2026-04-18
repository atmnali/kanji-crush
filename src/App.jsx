import { useEffect, useState } from "react";
import templeBackground from "./assets/temple-sunset.png";

const BOARD_SIZE = 8;
const STARTING_SCORE = 5;
const STARTING_LIVES = 3;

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

  const saved = Number(window.localStorage.getItem("kanji-crush-best"));
  return Number.isFinite(saved) && saved > 0 ? saved : STARTING_SCORE;
}

function getMissionForLevel(level) {
  return {
    targetKanji: 5 + (level - 1) * 2,
    timeLimit: Math.max(4, 10 - Math.floor((level - 1) / 2))
  };
}

export default function App() {
  const [board, setBoard] = useState(() => createSafeBoard());
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(STARTING_SCORE);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [bestScore, setBestScore] = useState(() => loadBestScore());
  const [gameMode, setGameMode] = useState("freeplay");
  const [missionLevel, setMissionLevel] = useState(1);
  const [missionProgress, setMissionProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState(getMissionForLevel(1).timeLimit);
  const [status, setStatus] = useState(
    "Freeplay: match identical kanji and build score."
  );
  const [gameOver, setGameOver] = useState(false);
  const currentMission = getMissionForLevel(missionLevel);

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
    }
  }, [score, bestScore]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("kanji-crush-best", String(bestScore));
    }
  }, [bestScore]);

  useEffect(() => {
    if (gameMode !== "missions" || gameOver) {
      return;
    }

    if (timeLeft <= 0) {
      setGameOver(true);
      setStatus(`Mission ${missionLevel} failed. Time is up.`);
      return;
    }

    const timer = window.setTimeout(() => {
      setTimeLeft((previousTime) => Math.max(previousTime - 1, 0));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [gameMode, gameOver, missionLevel, timeLeft]);

  function startMode(mode) {
    const firstMission = getMissionForLevel(1);
    setGameMode(mode);
    setBoard(createSafeBoard());
    setSelected(null);
    setScore(STARTING_SCORE);
    setLives(STARTING_LIVES);
    setGameOver(false);
    setMissionLevel(1);
    setMissionProgress(0);
    setTimeLeft(firstMission.timeLimit);

    if (mode === "missions") {
      setStatus(
        `Mission 1: Match ${firstMission.targetKanji} kanji in ${firstMission.timeLimit}s.`
      );
    } else {
      setStatus("Freeplay: match identical kanji and build score.");
    }
  }

  function restartGame() {
    startMode(gameMode);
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
          if (gameMode === "missions") {
            setStatus(`Mission ${missionLevel} failed. No lives left.`);
          } else {
            setStatus(
              `Wrong match: ${firstTile.char} then ${clickedTile.char}. No lives left.`
            );
          }
          return 0;
        }

        if (gameMode === "missions") {
          setStatus(
            `Wrong match. ${nextLives} lives left. Mission ${missionLevel}: ${missionProgress}/${currentMission.targetKanji}.`
          );
        } else {
          setStatus(
            `Wrong match: ${firstTile.char} then ${clickedTile.char}. ${nextLives} lives left.`
          );
        }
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

    if (gameMode === "missions") {
      const progressAfterMatch = missionProgress + 2;

      if (progressAfterMatch >= currentMission.targetKanji) {
        const nextLevel = missionLevel + 1;
        const nextMission = getMissionForLevel(nextLevel);
        setMissionLevel(nextLevel);
        setMissionProgress(0);
        setTimeLeft(nextMission.timeLimit);
        setStatus(
          `Mission ${missionLevel} complete! Mission ${nextLevel}: match ${nextMission.targetKanji} kanji in ${nextMission.timeLimit}s.`
        );
      } else {
        setMissionProgress(progressAfterMatch);
        setStatus(
          `Mission ${missionLevel}: ${progressAfterMatch}/${currentMission.targetKanji} kanji. ${timeLeft}s left.`
        );
      }
    } else {
      setStatus(`Matched ${firstTile.char}: +${gainedPoints} points.`);
    }
  }

  return (
    <main className="app-shell">
      <div className="temple-backdrop" aria-hidden="true">
        <img src={templeBackground} alt="" />
      </div>

      <section className="game-card">
        <header className="title-area">
          <p className="game-tag">Phone Mode</p>
          <h1>Kanji Crush</h1>
          <p className="subtitle">
            {gameMode === "missions"
              ? `Mission ${missionLevel}: ${missionProgress}/${currentMission.targetKanji} kanji`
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
            className={`mode-btn ${gameMode === "missions" ? "active" : ""}`}
            onClick={() => startMode("missions")}
          >
            Missions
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
            <span className="metric-label">
              {gameMode === "missions" ? "Timer" : "Best"}
            </span>
            <strong>{gameMode === "missions" ? `${timeLeft}s` : bestScore}</strong>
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
              <p>
                {gameMode === "missions" && timeLeft === 0
                  ? "Mission timer ended."
                  : "You ran out of lives."}
              </p>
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
