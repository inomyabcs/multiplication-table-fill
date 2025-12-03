import React, { useState, useEffect } from 'react';
import './App.css';

interface MissingCell {
  row: number;
  col: number;
  value: number;
}

type Grid = (string | number)[][];

type FeedbackGrid = ('correct' | 'incorrect' | '')[][];

const App: React.FC = () => {
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [score, setScore] = useState<number>(0);
  const [totalScore, setTotalScore] = useState<number>(0); // Cumulative score across games
  const [timer, setTimer] = useState<number>(60);
  const [isGameActive, setIsGameActive] = useState<boolean>(false);
  const [missingCells, setMissingCells] = useState<MissingCell[]>([]);
  const [grid, setGrid] = useState<Grid>([]);
  const [feedbackGrid, setFeedbackGrid] = useState<FeedbackGrid>([]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isGameActive && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    } else if (timer === 0) {
      resetGame();
    }
    return () => clearInterval(interval);
  }, [isGameActive, timer]);

  useEffect(() => {
    if (isGameActive) {
      generateGrid();
    }
  }, [isGameActive, difficulty]);

  const generateGrid = (): void => {
    const maxNumber = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 12;
    const newGrid: Grid = [];
    const newFeedbackGrid: FeedbackGrid = [];
    let missing: MissingCell[] = [];

    for (let i = 1; i <= maxNumber; i++) {
      const row: (string | number)[] = [];
      const feedbackRow: ('correct' | 'incorrect' | '')[] = [];
      for (let j = 1; j <= maxNumber; j++) {
        const value = i * j;
        const isMissing = Math.random() < (difficulty === 'easy' ? 0.1 : difficulty === 'medium' ? 0.2 : 0.3);
        row.push(isMissing ? '' : value);
        feedbackRow.push('');
        if (isMissing) missing.push({ row: i - 1, col: j - 1, value });
      }
      newGrid.push(row);
      newFeedbackGrid.push(feedbackRow);
    }

    // Ensure at least one cell is missing
    if (missing.length === 0) {
      const randomRow = Math.floor(Math.random() * maxNumber);
      const randomCol = Math.floor(Math.random() * maxNumber);
      const value = (randomRow + 1) * (randomCol + 1);
      newGrid[randomRow][randomCol] = '';
      missing.push({ row: randomRow, col: randomCol, value });
    }

    setGrid(newGrid);
    setFeedbackGrid(newFeedbackGrid);
    setMissingCells(missing);
  };

  const handleCellBlur = (row: number, col: number, event: React.FocusEvent<HTMLInputElement>): void => {
    const value = event.target.value;
    if (!value) return; // Ensure the value is not empty

    const updatedGrid = [...grid];
    const updatedFeedbackGrid = [...feedbackGrid];
    updatedGrid[row][col] = value;

    const cellIndex = missingCells.findIndex((cell) => cell.row === row && cell.col === col);
    if (cellIndex !== -1 && parseInt(value) === missingCells[cellIndex].value) {
      setScore((prev) => prev + 1);
      const updatedMissing = [...missingCells];
      updatedMissing.splice(cellIndex, 1);
      setMissingCells(updatedMissing);
      updatedFeedbackGrid[row][col] = 'correct';
    } else {
      updatedFeedbackGrid[row][col] = 'incorrect';
    }

    setGrid(updatedGrid);
    setFeedbackGrid(updatedFeedbackGrid);

    // Reset feedback after a short delay
    setTimeout(() => {
      const resetFeedbackGrid = [...feedbackGrid];
      resetFeedbackGrid[row][col] = '';
      setFeedbackGrid(resetFeedbackGrid);
    }, 1000);
  };

  const resetGame = (): void => {
    setTotalScore((prev) => prev + score); // Add current score to total score
    setIsGameActive(false);
    setTimer(60);
    setScore(0);
    setGrid([]);
    setFeedbackGrid([]);
    setMissingCells([]);
  };

  const endGameEarly = (): void => {
    resetGame();
  };

  return (
    <div className="App">
      <h1>Multiplication Table</h1>
      <div>
        <label>
          Difficulty:
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
            disabled={isGameActive}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>
      </div>
      <div>
        <button onClick={() => setIsGameActive(true)} disabled={isGameActive}>
          Start Game
        </button>
        {isGameActive && (
          <button onClick={endGameEarly}>
            End Game
          </button>
        )}
      </div>
      <div>
        <p>Score: {score}</p>
        <p>Total Score: {totalScore}</p>
        <p>Time Left: {timer}s</p>
      </div>
      <table>
        <tbody>
          {grid.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, colIndex) => (
                <td
                  key={colIndex}
                  className={
                    feedbackGrid[rowIndex][colIndex] === 'correct'
                      ? 'cell-correct'
                      : feedbackGrid[rowIndex][colIndex] === 'incorrect'
                      ? 'cell-incorrect'
                      : ''
                  }
                >
                  {cell === '' ? (
                    <input
                      type="text"
                      placeholder="?"
                      size={5} // Set the input field size to 5
                      onBlur={(e) => handleCellBlur(rowIndex, colIndex, e)}
                      disabled={!isGameActive}
                      autoFocus
                    />
                  ) : (
                    cell
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default App;