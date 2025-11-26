// =============================================================================
// PHASE 1: GAME STATE INITIALIZATION (Runs immediately when script loads)
// =============================================================================

//--- Game object to track all game variables
const gameState = {
  players: [
    { id: 1, name: "Player 1", score: 0, isActive: true }, // Player 1 data with initial state
    { id: 2, name: "Player 2", score: 0, isActive: false }, // Player 2 data with initial state
  ],
  currentPlayerIndex: 0, // Index of the current player (0 or 1) - starts with Player 1
  round: 1, // Current round number - starts at round 1
  timeLeft: 10, // Time left for current turn - 10 seconds per turn
  isPlaying: false, // Whether the game is currently active - starts as false
  timer: null, // Reference to the main game timer - will store interval ID
  targetColor: null, // The target color to match - will be set when game starts
  colorOptions: [], // Array of color options to choose from - empty initially
  roundTimer: null, // Reference to the round timer - will store interval ID
};

// =============================================================================
// PHASE 2: DOM ELEMENT REFERENCES (Runs immediately when script loads)
// =============================================================================

//--- Element references - these get DOM elements once when script loads
const welcomePage = document.getElementById("welcome-page");
// Used to display the game page when start and when clicked on go back menu
const gamePage = document.getElementById("game-page");
// Used to display the game container when clicked on start game from welcome page
const gameContainer = document.getElementById("game-container");
// Player name inputs - text fields where users enter their names
const player1NameInput = document.getElementById("player1-name");
const player2NameInput = document.getElementById("player2-name");
// Start game button initializing - the button that begins the game
const startGameBtn = document.getElementById("start-game-btn");
// Used to reset players status to default when reset is clicked
const player1Element = document.getElementById("player-1");
const player2Element = document.getElementById("player-2");
// Update and display player name - elements that show player names in game
const player1NameElement = document.getElementById("player-1-name");
const player2NameElement = document.getElementById("player-2-name");
// Used for updating and resetting player scores - display current scores
const player1ScoreElement = document.getElementById("player-1-score");
const player2ScoreElement = document.getElementById("player-2-score");
// Status after resetting like current turn(active) or waiting
const player1StatusElement = document.getElementById("player-1-status");
const player2StatusElement = document.getElementById("player-2-status");
// Rounds display - shows current round number
const roundElement = document.getElementById("round");
// Timing display - shows countdown timer
const timerElement = document.getElementById("timer");
// Target colors - the big circle showing color to match
const targetColorElement = document.getElementById("target-color");
// Sub colors - container for the 6 color options
const colorOptionsElement = document.getElementById("color-options");
// Messages - displays game instructions and feedback
const messageElement = document.getElementById("message");
// Reset button - restarts the game
const resetButton = document.getElementById("reset-btn");
// Back button - returns to welcome page
const backButton = document.getElementById("back-btn");
// Display winner message and name - popup overlay for winner
const winnerOverlay = document.getElementById("winner-overlay");
const winnerNameElement = document.getElementById("winner-name");
// Play again button - in winner overlay to restart game
const playAgainButton = document.getElementById("play-again-btn");
// Menu button - in winner overlay to return to menu
const menuButton = document.getElementById("menu-btn");

// =============================================================================
// PHASE 3: GAME INITIALIZATION (Runs when DOM content is loaded)
// =============================================================================

//--- Initialize the game when the page loads
function initGame() {
  // EXECUTION SEQUENCE: This runs FIRST when page finishes loading

  // Event listeners for buttons - connect buttons to their functions
  startGameBtn.addEventListener("click", startGameFromWelcome); // Start game from welcome page
  resetButton.addEventListener("click", resetGame); // Reset current game
  backButton.addEventListener("click", goBackToMenu); // Go back to welcome page
  playAgainButton.addEventListener("click", resetGame); // Play again after winning
  menuButton.addEventListener("click", goBackToMenu); // Back to menu after winning

  // Set initial display values - initialize UI elements
  player1ScoreElement.textContent = gameState.players[0].score; // Show Player 1 score as 0
  player2ScoreElement.textContent = gameState.players[1].score; // Show Player 2 score as 0
  // Game rounds display
  roundElement.textContent = gameState.round; // Show round 1
  timerElement.textContent = gameState.timeLeft; // Show 10 seconds
  messageElement.textContent = "Get ready to play!"; // Initial instruction message
}

// =============================================================================
// PHASE 4: WELCOME PAGE → GAME START SEQUENCE
// =============================================================================

//--- Start the game from the welcome page
function startGameFromWelcome() {
  // EXECUTION SEQUENCE: Runs when user clicks "Start Game" on welcome page

  // Get player names from input fields
  const player1Name = player1NameInput.value.trim() || "Player 1"; // Get input or use default
  const player2Name = player2NameInput.value.trim() || "Player 2"; // Get input or use default

  // Update game state with player names - store names in game state
  gameState.players[0].name = player1Name; // Update Player 1 name in game state
  gameState.players[1].name = player2Name; // Update Player 2 name in game state

  // Update player name displays - show names in game UI
  player1NameElement.textContent = player1Name; // Display Player 1 name in game
  player2NameElement.textContent = player2Name; // Display Player 2 name in game

  // Hide welcome page and show game page - switch views
  welcomePage.style.display = "none"; // Hide the welcome page completely
  gamePage.style.display = "block"; // Show the game page
  gameContainer.style.display = "block"; // Ensure game container is visible

  // Start the actual game - begin game logic
  startGame();
}

//--- Start the game (core game logic)
function startGame() {
  // EXECUTION SEQUENCE: Runs after welcome page processing

  // Set game state to playing - mark game as active
  gameState.isPlaying = true;

  // Reset player scores - clear previous scores
  gameState.players[0].score = 0; // Reset Player 1 score to 0
  gameState.players[1].score = 0; // Reset Player 2 score to 0
  gameState.round = 1; // Reset to round 1
  gameState.currentPlayerIndex = 0; // Start with Player 1 (index 0)

  // Update score displays - refresh UI with reset scores
  player1ScoreElement.textContent = gameState.players[0].score; // Show 0 for Player 1
  player2ScoreElement.textContent = gameState.players[1].score; // Show 0 for Player 2
  roundElement.textContent = gameState.round; // Show round 1

  // Update button states - enable/disable appropriate buttons
  resetButton.disabled = false; // Enable reset button since game is active

  // Activate the first player - set up Player 1's turn
  activatePlayer(0);

  // Generate the first color challenge - create initial color matching puzzle
  generateColorChallenge();
}

// =============================================================================
// PHASE 5: PLAYER TURN MANAGEMENT
// =============================================================================

// Activate a player (set as current player)
function activatePlayer(playerIndex) {
  // EXECUTION SEQUENCE: Runs at start of each player's turn

  // Update all players' active states - loop through both players
  gameState.players.forEach((player, index) => {
    player.isActive = index === playerIndex; // Set active status (true/false)

    // Get DOM elements for this player - find UI elements for current player
    const playerElement = document.getElementById(`player-${index + 1}`);
    const statusElement = document.getElementById(`player-${index + 1}-status`);

    // Update visual state based on whether player is active
    if (index === playerIndex) {
      playerElement.classList.add("active"); // Add highlight to active player
      statusElement.textContent = "Current Turn"; // Show "Current Turn" status
    } else {
      playerElement.classList.remove("active"); // Remove highlight from inactive player
      statusElement.textContent = "Waiting"; // Show "Waiting" status
    }
  });

  // Update current player index - track whose turn it is
  gameState.currentPlayerIndex = playerIndex;

  // Update message to show whose turn it is - inform user
  messageElement.textContent = `${gameState.players[playerIndex].name}'s turn! Find the matching color!`;

  // Start the round timer for this player - begin countdown
  startRoundTimer();
}

// Start the countdown timer for the current round
function startRoundTimer() {
  // EXECUTION SEQUENCE: Runs every time a new turn starts

  // Reset time for new round - give player full 10 seconds
  gameState.timeLeft = 10;
  timerElement.textContent = gameState.timeLeft; // Display 10 seconds

  // Clear any existing timer thus preventing multiple timers running
  clearInterval(gameState.roundTimer);

  // Set up new timer that ticks every second and create countdown interval
  gameState.roundTimer = setInterval(() => {
    // Decrement time left - count down by 1 second
    gameState.timeLeft--;
    timerElement.textContent = gameState.timeLeft; // Update display

    // Change timer color based on time left for visual urgency
    if (gameState.timeLeft <= 3) {
      timerElement.style.color = "#e74c3c"; // Red for low time (urgent)
    } else if (gameState.timeLeft <= 6) {
      timerElement.style.color = "#f39c12"; // Orange for medium time (warning)
    } else {
      timerElement.style.color = "white"; // White for plenty of time (normal)
    }

    // Check if time has run out
    if (gameState.timeLeft <= 0) {
      clearInterval(gameState.roundTimer); // Stop the timer
      // Time's up - switch to next player
      switchPlayer();
    }
  }, 1000); // Run every 1000ms (1 second)
}

// =============================================================================
// PHASE 6: GAME LOGIC - COLOR GENERATION & MATCHING
// =============================================================================

// Generate a new color matching challenge
function generateColorChallenge() {
  // EXECUTION SEQUENCE: Runs at start of each turn and after correct answers

  // Clear previous color options - remove old color circles from display
  colorOptionsElement.innerHTML = "";

  // Generate random RGB values for target color - create base color
  const targetR = Math.floor(Math.random() * 256); // Random red (0-255)
  const targetG = Math.floor(Math.random() * 256); // Random green (0-255)
  const targetB = Math.floor(Math.random() * 256); // Random blue (0-255)

  // Create RGB string for target color - format as CSS color like rgb(150, 75, 200)
  gameState.targetColor = `rgb(${targetR}, ${targetG}, ${targetB})`;

  // Set target color display - show the color to match
  targetColorElement.style.backgroundColor = gameState.targetColor;

  // Generate color options - create 6 choices (1 correct + 5 similar)
  const numOptions = 6; // Total number of color options
  gameState.colorOptions = []; // Clear previous options

  // Add the correct color to options - include the target color
  gameState.colorOptions.push(gameState.targetColor);

  // Generate similar but incorrect colors - create 5 similar colors
  for (let i = 1; i < numOptions; i++) {
    // Calculate color similarity based on round (gets harder as rounds increase)
    // Math.max ensures minimum similarity of 10 (very hard) prevents impossible color matching
    const similarity = Math.max(10, 50 - gameState.round * 2); //2 for gradual noticeable progression 50 wide color variation for early rounds

    // Generate similar colors by varying RGB values within similarity range
    const r = Math.max(
      0, // Ensure doesn't go below 0
      Math.min(
        255, // Ensure doesn't go above 255
        targetR + Math.floor(Math.random() * similarity * 2) - similarity // Random variation
      )
    );
    const g = Math.max(
      0,
      Math.min(
        255,
        targetG + Math.floor(Math.random() * similarity * 2) - similarity
      )
    );
    const b = Math.max(
      0,
      Math.min(
        255,
        targetB + Math.floor(Math.random() * similarity * 2) - similarity
      )
    );

    // Add the similar color to options
    gameState.colorOptions.push(`rgb(${r}, ${g}, ${b})`);
  }

  // Shuffle the color options so correct answer isn't always in same position
  shuffleArray(gameState.colorOptions);

  // Create DOM elements for each color option - display the color circles
  gameState.colorOptions.forEach((color) => {
    const colorOption = document.createElement("div"); // Create new div element
    colorOption.className = "color-option"; // Apply CSS class for styling
    colorOption.style.backgroundColor = color; // Set the background color

    // Add click event listener to check answer when clicked
    colorOption.addEventListener("click", () => checkAnswer(color));

    // Add the color option to the display - show in game UI
    colorOptionsElement.appendChild(colorOption);
  });
}

// Check if the selected color matches the target
function checkAnswer(selectedColor) {
  // EXECUTION SEQUENCE: Runs EVERY TIME player clicks a color circle

  // Ignore clicks if game is not active - prevent actions when game over
  if (!gameState.isPlaying) return;

  // Get reference to current player - who is playing now
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];

  // Check if selected color matches target - compare colors
  if (selectedColor === gameState.targetColor) {
    // CORRECT ANSWER PATH

    // Correct answer - calculate points based on time left (faster = more points)
    const points = Math.max(1, gameState.timeLeft); // At least 1 point, max 10 points

    currentPlayer.score += points; // Add points to current player's score

    // Update score display for current player - refresh UI
    document.getElementById(
      `player-${gameState.currentPlayerIndex + 1}-score`
    ).textContent = currentPlayer.score;

    // Show success message - provide feedback to player
    messageElement.textContent = `Correct! ${currentPlayer.name} earned ${points} points!`;

    // Check for win condition 50 points to win
    if (currentPlayer.score >= 50) {
      endGame(currentPlayer);
      return;
    }

    // Switch to next player after a short delay - allow player to see success message
    setTimeout(() => {
      switchPlayer(); // Move to next player after 1.5 seconds
    }, 1500);
  } else {
    // WRONG ANSWER

    // Wrong answer - show message and apply time penalty
    messageElement.textContent = "Wrong! Try again."; // Provide feedback

    // Apply time penalty (minimum 1 second left) - deduct 2 seconds
    gameState.timeLeft = Math.max(1, gameState.timeLeft - 2);
    timerElement.textContent = gameState.timeLeft; // Update timer display
  }
}

// =============================================================================
// PHASE 7: GAME FLOW CONTROL
// =============================================================================

// Switch to the next player
function switchPlayer() {
  // EXECUTION SEQUENCE: Runs after correct answers or timer expiration

  // Increment round if both players have played - when Player 2 finishes turn
  if (gameState.currentPlayerIndex === 1) {
    gameState.round++; // Increase round number
    roundElement.textContent = gameState.round; // Update round display
  }

  // Calculate next player index (0 or 1) - toggle between players
  const nextPlayerIndex = (gameState.currentPlayerIndex + 1) % 2;

  // Activate the next player - set up their turn
  activatePlayer(nextPlayerIndex);

  // Generate a new color challenge - create new puzzle for next player
  generateColorChallenge();
}

// =============================================================================
// PHASE 8: GAME END & RESET
// =============================================================================

// End the game and declare a winner
function endGame(winningPlayer) {
  // EXECUTION SEQUENCE: Runs when player reaches 50 points

  // Clear any active timers - stop all countdowns
  clearInterval(gameState.timer);
  clearInterval(gameState.roundTimer);

  // Set game state to not playing - mark game as finished
  gameState.isPlaying = false;

  // Show winner overlay with winner's name - display victory screen
  winnerNameElement.textContent = `${winningPlayer.name} Wins!`;
  winnerOverlay.style.display = "flex"; // Show the overlay

  // Update message - show final result
  messageElement.textContent = `Game Over! ${winningPlayer.name} wins with ${winningPlayer.score} points!`;

  // Update button states - enable reset functionality
  resetButton.disabled = false;
}

// Reset the game to initial state
function resetGame() {
  // EXECUTION SEQUENCE: Runs when user clicks "Reset Game" or "Play Again"

  // Clear any active timers - stop all running intervals
  clearInterval(gameState.timer);
  clearInterval(gameState.roundTimer);

  // Reset game state - restore initial values
  gameState.isPlaying = false; // Mark game as not playing
  gameState.players[0].score = 0; // Reset Player 1 score
  gameState.players[1].score = 0; // Reset Player 2 score
  gameState.round = 1; // Back to round 1
  gameState.currentPlayerIndex = 0; // Start with Player 1

  // Update display elements - refresh all UI elements
  player1ScoreElement.textContent = gameState.players[0].score; // Show 0
  player2ScoreElement.textContent = gameState.players[1].score; // Show 0
  roundElement.textContent = gameState.round; // Show round 1
  messageElement.textContent = "Game reset. Get ready!"; // Reset message
  timerElement.textContent = "10"; // Reset timer display
  timerElement.style.color = "white"; // Reset timer color to white

  // Update button states
  resetButton.disabled = false; // Keep reset enabled

  // Clear color options from display - remove color circles
  colorOptionsElement.innerHTML = "";
  targetColorElement.style.backgroundColor = ""; // Clear target color

  // Reset player visual states - update UI to show Player 1 active
  player1Element.classList.add("active"); // Highlight Player 1
  player2Element.classList.remove("active"); // Remove highlight from Player 2
  player1StatusElement.textContent = "Waiting"; // Reset status texts
  player2StatusElement.textContent = "Waiting";

  // Hide winner overlay - close victory screen if visible
  winnerOverlay.style.display = "none";

  // Start a new game - begin fresh game session
  startGame();
}

// Go back to the welcome menu
function goBackToMenu() {
  // EXECUTION SEQUENCE: Runs when user clicks "Back to Menu"

  // Clear any active timers - stop game timers
  clearInterval(gameState.timer);
  clearInterval(gameState.roundTimer);

  // Reset game state - mark game as inactive
  gameState.isPlaying = false;

  // Hide game page and show welcome page - switch views
  welcomePage.style.display = "block"; // Show welcome page
  gamePage.style.display = "none"; // Hide game page

  // Hide winner overlay if it's visible - ensure clean transition
  winnerOverlay.style.display = "none";
}

// =============================================================================
// PHASE 9: UTILITY FUNCTIONS
// =============================================================================

// Utility function to shuffle an array (Fisher-Yates algorithm)
function shuffleArray(array) {
  // EXECUTION SEQUENCE: Runs every time new colors are generated

  // Start from the last element and swap with random earlier element
  for (let i = array.length - 1; i > 0; i--) {
    // Pick a random index from 0 to i
    const j = Math.floor(Math.random() * (i + 1));

    // Swap elements at positions i and j - ES6 array destructuring
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array; // Return the shuffled array
}

// =============================================================================
// FINAL INITIALIZATION
// =============================================================================

// Initialize the game when the page loads
// This is the ENTRY POINT - everything starts here when page is ready
window.addEventListener("DOMContentLoaded", initGame);
