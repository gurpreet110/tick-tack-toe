// Game State
let gameBoard = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameMode = null; // 'ai' or 'friend'
let gameActive = false;
let scores = { X: 0, O: 0, draw: 0 };
let playerNames = { X: 'Player X', O: 'Player O' };

// DOM Elements
const cells = document.querySelectorAll('.cell');
const turnDisplay = document.getElementById('turn');
const menuScreen = document.getElementById('menuScreen');
const gameScreen = document.getElementById('gameScreen');
const nameScreen = document.getElementById('nameScreen');
const aiBtn = document.getElementById('aiBtn');
const friendBtn = document.getElementById('friendBtn');
const restartBtn = document.getElementById('restartBtn');
const xScoreDisplay = document.getElementById('xScore');
const oScoreDisplay = document.getElementById('oScore');
const drawScoreDisplay = document.getElementById('drawScore');

// Player Names Elements
const playerXInput = document.getElementById('playerX');
const playerOInput = document.getElementById('playerO');
const playerOGroup = document.getElementById('playerOGroup');
const playerXDisplay = document.getElementById('playerXName');
const playerODisplay = document.getElementById('playerOName');
const startGameBtn = document.getElementById('startGameBtn');
const nameScreenTitle = document.getElementById('nameScreenTitle');
const scoreLabel1 = document.getElementById('scoreLabel1');
const scoreLabel2 = document.getElementById('scoreLabel2');

// Modal Elements
const winModal = document.getElementById('winModal');
const modalHeader = document.getElementById('modalHeader');
const winnerInfo = document.getElementById('winnerInfo');
const loserInfo = document.getElementById('loserInfo');
const playAgainBtn = document.getElementById('playAgainBtn');

// Initialize Event Listeners
aiBtn.addEventListener('click', () => goToNameScreen('ai'));
friendBtn.addEventListener('click', () => goToNameScreen('friend'));
startGameBtn.addEventListener('click', startGame);
cells.forEach((cell, index) => cell.addEventListener('click', () => playerMove(index)));
restartBtn.addEventListener('click', resetGame);
playAgainBtn.addEventListener('click', playAgain);

// Allow Enter key to start game
playerOInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') startGame();
});
playerXInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && gameMode === 'friend') playerOInput.focus();
    else if (e.key === 'Enter' && gameMode === 'ai') startGame();
});

// Go to Name Screen
function goToNameScreen(mode) {
    gameMode = mode;
    
    // Reset inputs
    playerXInput.value = '';
    playerOInput.value = '';
    
    // Update name screen based on mode
    if (mode === 'ai') {
        nameScreenTitle.textContent = 'What\'s your name?';
        playerOGroup.style.display = 'none';
        playerXInput.placeholder = 'Enter your name';
    } else {
        nameScreenTitle.textContent = 'Enter Player Names';
        playerOGroup.style.display = 'flex';
        playerXInput.placeholder = 'Player X name';
        playerOInput.placeholder = 'Player O name';
    }
    
    // Show name screen
    menuScreen.classList.add('hidden');
    nameScreen.classList.remove('hidden');
    gameScreen.classList.add('hidden');
    winModal.classList.add('hidden');
    
    playerXInput.focus();
}

// Start Game
function startGame() {
    let nameX = playerXInput.value.trim() || 'Player X';
    let nameO = gameMode === 'ai' ? 'AI' : (playerOInput.value.trim() || 'Player O');
    
    playerNames = { X: nameX, O: nameO };
    
    gameActive = true;
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    
    // Update UI
    playerXDisplay.textContent = playerNames.X;
    playerODisplay.textContent = playerNames.O;
    scoreLabel1.textContent = `${playerNames.X} Wins`;
    scoreLabel2.textContent = `${playerNames.O} Wins`;
    
    nameScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    menuScreen.classList.add('hidden');
    
    updateBoard();
    updateTurnDisplay();
}

// Player Move
function playerMove(index) {
    if (!gameActive || gameBoard[index] !== '' || (gameMode === 'ai' && currentPlayer !== 'X')) {
        return;
    }
    
    gameBoard[index] = currentPlayer;
    updateBoard();
    
    if (checkWinner()) {
        scores[currentPlayer]++;
        updateScores();
        gameActive = false;
        updateTurnDisplay();
        showWinModal(currentPlayer);
        return;
    }
    
    if (isBoardFull()) {
        scores.draw++;
        updateScores();
        gameActive = false;
        updateTurnDisplay();
        showDrawModal();
        return;
    }
    
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateTurnDisplay();
    
    // AI Move
    if (gameMode === 'ai' && currentPlayer === 'O') {
        setTimeout(aiMove, 500);
    }
}

// AI Move using Minimax Algorithm
function aiMove() {
    if (!gameActive) return;
    
    const bestMove = minimax(gameBoard, 'O').index;
    
    if (bestMove !== -1) {
        gameBoard[bestMove] = 'O';
        updateBoard();
        
        if (checkWinner()) {
            scores.O++;
            updateScores();
            gameActive = false;
            updateTurnDisplay();
            showWinModal('O');
            return;
        }
        
        if (isBoardFull()) {
            scores.draw++;
            updateScores();
            gameActive = false;
            updateTurnDisplay();
            showDrawModal();
            return;
        }
        
        currentPlayer = 'X';
        updateTurnDisplay();
    }
}

// Minimax Algorithm with Alpha-Beta Pruning
function minimax(board, player, depth = 0, alpha = -Infinity, beta = Infinity) {
    const availableMoves = board
        .map((cell, index) => cell === '' ? index : null)
        .filter(val => val !== null);
    
    const winner = getWinner(board);
    
    // Terminal states
    if (winner === 'X') {
        return { score: -10 + depth, index: -1 };
    } else if (winner === 'O') {
        return { score: 10 - depth, index: -1 };
    } else if (availableMoves.length === 0) {
        return { score: 0, index: -1 };
    }
    
    let bestScore;
    let bestIndex = -1;
    
    if (player === 'O') {
        // Maximizing player (AI)
        bestScore = -Infinity;
        for (let index of availableMoves) {
            board[index] = 'O';
            const result = minimax(board, 'X', depth + 1, alpha, beta);
            board[index] = '';
            
            if (result.score > bestScore) {
                bestScore = result.score;
                bestIndex = index;
            }
            
            alpha = Math.max(alpha, bestScore);
            if (beta <= alpha) break; // Beta cutoff
        }
    } else {
        // Minimizing player (Human)
        bestScore = Infinity;
        for (let index of availableMoves) {
            board[index] = 'X';
            const result = minimax(board, 'O', depth + 1, alpha, beta);
            board[index] = '';
            
            if (result.score < bestScore) {
                bestScore = result.score;
                bestIndex = index;
            }
            
            beta = Math.min(beta, bestScore);
            if (beta <= alpha) break; // Alpha cutoff
        }
    }
    
    return { score: bestScore, index: bestIndex };
}

// Check Winner
function checkWinner() {
    return getWinner(gameBoard) !== null;
}

function getWinner(board) {
    const winPatterns = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
    ];
    
    for (let pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    
    return null;
}

// Check if Board is Full
function isBoardFull() {
    return gameBoard.every(cell => cell !== '');
}

// Update Board Display
function updateBoard() {
    cells.forEach((cell, index) => {
        cell.textContent = gameBoard[index];
        
        // Color coding
        if (gameBoard[index] === 'X') {
            cell.style.color = '#60a5fa'; // Blue for X
        } else if (gameBoard[index] === 'O') {
            cell.style.color = '#f87171'; // Red for O
        }
    });
}

// Update Turn Display
function updateTurnDisplay() {
    if (!gameActive) {
        const winner = getWinner(gameBoard);
        if (winner) {
            turnDisplay.textContent = `${playerNames[winner]} Wins! 🎉`;
        } else {
            turnDisplay.textContent = "It's a Draw! 🤝";
        }
    } else {
        turnDisplay.textContent = playerNames[currentPlayer];
    }
}

// Update Scores
function updateScores() {
    xScoreDisplay.textContent = scores.X;
    oScoreDisplay.textContent = scores.O;
    drawScoreDisplay.textContent = scores.draw;
}

// Reset Game
function resetGame() {
    gameMode = null;
    gameActive = false;
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    
    menuScreen.classList.remove('hidden');
    gameScreen.classList.add('hidden');
    nameScreen.classList.add('hidden');
    winModal.classList.add('hidden');
    
    updateBoard();
    updateTurnDisplay();
}

// Show Win Modal
function showWinModal(winner) {
    const loser = winner === 'X' ? 'O' : 'X';
    
    modalHeader.textContent = '🎉 GAME OVER 🎉';
    modalHeader.classList.add('winner');
    
    winnerInfo.innerHTML = `
        <div class="label">🏆 WINNER 🏆</div>
        <div class="player">
            <span class="emoji">${winner === 'X' ? '🟦' : '🔴'}</span>
            ${playerNames[winner]}
            <span class="emoji">${winner === 'X' ? '🟦' : '🔴'}</span>
        </div>
    `;
    
    loserInfo.innerHTML = `
        <div class="label">😢 Loser</div>
        <div class="player">
            ${loser === 'X' ? '🟦' : '🔴'} ${playerNames[loser]}
        </div>
    `;
    
    winModal.classList.remove('hidden');
}

// Show Draw Modal
function showDrawModal() {
    modalHeader.textContent = "It's a DRAW!";
    modalHeader.classList.remove('winner');
    modalHeader.classList.add('draw');
    
    winnerInfo.innerHTML = `
        <div class="draw-message">
            <div class="emoji">🤝</div>
            Both Players Tied!
        </div>
    `;
    
    loserInfo.innerHTML = '';
    
    winModal.classList.remove('hidden');
}

// Play Again - continues with same mode
function playAgain() {
    gameMode = null;
    gameActive = false;
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    
    modalHeader.classList.remove('winner', 'draw');
    winnerInfo.innerHTML = '';
    loserInfo.innerHTML = '';
    
    winModal.classList.add('hidden');
    menuScreen.classList.remove('hidden');
    gameScreen.classList.add('hidden');
    nameScreen.classList.add('hidden');
    
    updateBoard();
    updateTurnDisplay();
}

// Load Scores from Local Storage
function loadScores() {
    const saved = localStorage.getItem('ticTacToeScores');
    if (saved) {
        scores = JSON.parse(saved);
        updateScores();
    }
}

// Save Scores to Local Storage
function saveScores() {
    localStorage.setItem('ticTacToeScores', JSON.stringify(scores));
}

// Auto-save scores on change
setInterval(saveScores, 1000);

// Load scores on page load
window.addEventListener('load', loadScores);
