
// Love Sliding Puzzle 💗

// Game settings
const SIZE = 3;
const EMPTY = 0;

 // Puzzle photo collection
const PUZZLE_IMAGES = [
    "assets/photo0.jpeg",
    "assets/photo1.jpeg",
    "assets/photo2.jpeg",
    "assets/photo3.jpeg",
    "assets/photo4.jpeg",
    "assets/photo5.jpeg",
    "assets/photo6.jpeg",
    "assets/photo7.jpeg",
    "assets/photo8.jpeg",
    "assets/photo9.jpeg",
    "assets/photo10.jpeg",
    "assets/photo11.jpeg",
    "assets/photo12.jpeg",
    "assets/photo13.jpeg",
    "assets/photo14.jpeg",
    "assets/photo15.jpeg",
    "assets/photo16.jpeg",
    "assets/photo17.jpeg",
    "assets/photo18.jpeg",
    "assets/photo19.jpeg",
    "assets/photo20.jpeg",
    "assets/photo21.jpeg",
    "assets/photo22.jpeg",
    "assets/photo23.jpeg",
    "assets/photo24.jpeg",
    "assets/photo25.jpeg"
];

// Photo rotation state
let currentPuzzleImage = "";
let photoDeck = [];
let lastSelectedPhoto = null;
let puzzleCompleted = false;

// Game state
let tiles = [];
let moves = 0;
let seconds = 0;
let timerInterval = null;
let gameStarted = false;
let shuffleCount = 0;
const MAX_SHUFFLES = 3;

// Animation settings
const ANIMATION_DURATION = 220;

// Animation state
let isAnimating = false;

// Store existing puzzle elements
const tileElements = new Map();
let emptyElement = null;

// HTML elements
const board = document.getElementById("puzzle-board");
const movesDisplay = document.getElementById("moves");
const timerDisplay = document.getElementById("timer");

// Puzzle Progress Elements
const progressCount = document.getElementById("progress-count");
const progressFill = document.getElementById("progress-fill");

const shuffleButton = document.getElementById("shuffle-btn");
const previewButton = document.getElementById("preview-btn");

// Puzzle start cover elements
const puzzleCover = document.getElementById("puzzle-cover");
const startPuzzleButton = document.getElementById("start-puzzle-btn");

// Victory popup elements
const victoryModal = document.getElementById("victory-modal");
const victoryStars = document.getElementById("victory-stars");
const completedPuzzleImage = document.getElementById(
    "completed-puzzle-image"
);
const victoryRatingText = document.getElementById("victory-rating-text");
const victoryMoves = document.getElementById("victory-moves");
const victoryTime = document.getElementById("victory-time");
const playAgainButton = document.getElementById("play-again-btn");

// Player reward system
const POINTS_PER_3_STAR_PUZZLE = 5;
const POINTS_PER_TOKEN = 100;

// Load saved progress
let totalPoints = Math.max(
    0,
    Number(localStorage.getItem("seleneTotalPoints")) || 0
);

let gachaTokens = Math.max(
    0,
    Number(localStorage.getItem("seleneGachaTokens")) || 0
);

// =================================
// LOVE ROULETTE REWARDS
// =================================

const ROULETTE_REWARDS = [
    { name: "Miruku", rarity: "C", chance: 12 },
    { name: "Cadbury", rarity: "C", chance: 12 },
    { name: "Silverqueen", rarity: "C", chance: 10 },
    { name: "Matcha", rarity: "C", chance: 10 },

    { name: "Nobar Discord", rarity: "R", chance: 10 },
    { name: "Request Cover Lagu", rarity: "R", chance: 10 },
    { name: "Makan Siang Date", rarity: "R", chance: 9 },

    { name: "Tiket Jemput", rarity: "E", chance: 7 },
    { name: "Nongki Cantik", rarity: "E", chance: 6 },
    { name: "Matching Bracelets", rarity: "E", chance: 6 },

    { name: "Plushie", rarity: "L", chance: 4 },
    { name: "Mystery Gift Box", rarity: "L", chance: 4 }
];

// Rarity colors
const ROULETTE_COLORS = {
    C: "#f5b6cc",
    R: "#a9d5f5",
    E: "#c7a5ed",
    L: "#f5d47c"
};

// Reward display elements
const totalPointsDisplay = document.getElementById("total-points");
const gachaTokensDisplay = document.getElementById("gacha-tokens");

// Update reward displays
function updateRewards() {

    const gachaTokensDisplay =
        document.getElementById("gacha-tokens");

    if (gachaTokensDisplay) {
        gachaTokensDisplay.textContent = gachaTokens;
    }

    const rouletteTokenDisplay =
        document.getElementById("roulette-token-count");

    if (rouletteTokenDisplay) {
        rouletteTokenDisplay.textContent = gachaTokens;
    }

    updateProgress();
}

// =================================
// RENDER LOVE ROULETTE WHEEL
// =================================

function renderRouletteWheel() {

    const wheel = document.getElementById("roulette-wheel");

    if (!wheel) return;

    let currentAngle = 0;
    const gradientSections = [];

    // Remove previous reward labels
    wheel.querySelectorAll(".roulette-reward-label")
        .forEach(label => label.remove());

    ROULETTE_REWARDS.forEach(reward => {

        const sliceAngle = reward.chance * 3.6;

        const startAngle = currentAngle;
        const endAngle = currentAngle + sliceAngle;

        // Add wheel background section
        gradientSections.push(
            `${ROULETTE_COLORS[reward.rarity]} ${startAngle}deg ${endAngle}deg`
        );

        // Calculate label position
        const middleAngle = startAngle + sliceAngle / 2;

        const label = document.createElement("div");

        label.classList.add("roulette-reward-label");

        label.innerHTML = `
            <strong>${reward.name}</strong>
            <span>${reward.chance}%</span>
        `;

        label.style.transform = `
            translate(-50%, -50%)
            rotate(${middleAngle}deg)
            translateY(-105px)
            rotate(${-middleAngle}deg)
        `;

        wheel.appendChild(label);

        currentAngle = endAngle;
    });

    // Apply weighted wheel sections
    wheel.style.background = `
        conic-gradient(
            from 0deg,
            ${gradientSections.join(",")}
        )
    `;
}

// Save reward progress
function saveRewards() {
    localStorage.setItem("seleneTotalPoints", totalPoints);
    localStorage.setItem("seleneGachaTokens", gachaTokens);
}

 // Select a random photo without repeating
function getNextPuzzleImage() {

    // Refill and shuffle the collection when empty
    if (photoDeck.length === 0) {

        photoDeck = [...PUZZLE_IMAGES];

        // Fisher-Yates shuffle
        for (let i = photoDeck.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [photoDeck[i], photoDeck[j]] =
                [photoDeck[j], photoDeck[i]];
        }

        // Avoid repeating the last photo across cycles
        if (
            photoDeck.length > 1 &&
            photoDeck[photoDeck.length - 1] === lastSelectedPhoto
        ) {
            [photoDeck[0], photoDeck[photoDeck.length - 1]] =
                [photoDeck[photoDeck.length - 1], photoDeck[0]];
        }
    }

    const selectedPhoto = photoDeck.pop();

    lastSelectedPhoto = selectedPhoto;

    return selectedPhoto;
}

// Create solved puzzle
function createSolvedPuzzle() {
    tiles = [1, 2, 3, 4, 5, 6, 7, 8, EMPTY];
}

// Create individual puzzle tile
function createTileElement(tile) {
    const button = document.createElement("button");

    button.classList.add("puzzle-tile");

    button.style.backgroundImage =
        `url("${currentPuzzleImage}")`;

    button.style.backgroundSize = "300% 300%";

    const originalIndex = tile - 1;

    const row = Math.floor(originalIndex / SIZE);
    const col = originalIndex % SIZE;

    button.style.backgroundPosition =
        `${col * 50}% ${row * 50}%`;

    button.setAttribute(
        "aria-label",
        `Puzzle piece ${tile}`
    );

    button.addEventListener("click", () => {

        // Only allow tile movement during active Focus Mode
        if (!document.body.classList.contains("focus-mode")) {
            return;
        }

        // Prevent movement if the game hasn't started
        if (!gameStarted) {
            return;
        }

        const currentIndex = tiles.indexOf(tile);
        moveTile(currentIndex);
    });

    return button;
}


// Render puzzle with natural sliding animation
function renderBoard(animate = false) {

    const previousPositions = new Map();

    // Remember old tile positions
    if (animate) {
        tileElements.forEach((element, tile) => {
            previousPositions.set(
                tile,
                element.getBoundingClientRect()
            );
        });
    }

    // Create empty space
    if (!emptyElement) {
        emptyElement = document.createElement("div");
        emptyElement.classList.add("puzzle-tile", "empty");
    }

    // Create each tile only once
    tiles.forEach(tile => {
        if (tile === EMPTY) return;

        if (!tileElements.has(tile)) {
            tileElements.set(
                tile,
                createTileElement(tile)
            );
        }

    // Update existing tile with the current photo
    tileElements.get(tile).style.backgroundImage =
        `url("${currentPuzzleImage}")`;
    });

    // Update tile positions
    tiles.forEach((tile, index) => {

        const row = Math.floor(index / SIZE);
        const col = index % SIZE;

        const element = tile === EMPTY
            ? emptyElement
            : tileElements.get(tile);

        element.style.gridColumn = String(col + 1);
        element.style.gridRow = String(row + 1);

        board.appendChild(element);
    });

    if (!animate) return;

    // Animate tiles from their previous positions
    tileElements.forEach((element, tile) => {

        const oldPosition = previousPositions.get(tile);

        if (!oldPosition) return;

        const newPosition = element.getBoundingClientRect();

        const deltaX = oldPosition.left - newPosition.left;
        const deltaY = oldPosition.top - newPosition.top;

        if (deltaX === 0 && deltaY === 0) return;

        element.style.transition = "none";

        element.style.transform =
            `translate(${deltaX}px, ${deltaY}px)`;

        element.getBoundingClientRect();

        requestAnimationFrame(() => {
            element.style.transition = "";
            element.style.transform = "";
        });
    });
}

// Find empty tile
function findEmptyTile() {
    return tiles.indexOf(EMPTY);
}

// Check whether two tiles are next to each other
function isAdjacent(index1, index2) {
    const row1 = Math.floor(index1 / SIZE);
    const col1 = index1 % SIZE;

    const row2 = Math.floor(index2 / SIZE);
    const col2 = index2 % SIZE;

    const rowDistance = Math.abs(row1 - row2);
    const colDistance = Math.abs(col1 - col2);

    return rowDistance + colDistance === 1;
}

// Move a tile with natural animation
function moveTile(index) {

    console.log("Focus Mode:", document.body.classList.contains("focus-mode"));
    console.log("Game started:", gameStarted);

    // Prevent playing outside Focus Mode
    if (!document.body.classList.contains("focus-mode")) {
        return;
    }

    // Prevent playing when the game is paused or not started
    if (!gameStarted) {
        return;
    }

    console.log("Is animating:", isAnimating);
    console.log("Puzzle completed:", puzzleCompleted);

    if (isAnimating || puzzleCompleted) return;
    
    if (isAnimating) return;

    const emptyIndex = findEmptyTile();

    if (!isAdjacent(index, emptyIndex)) return;

    // Swap tiles
[tiles[index], tiles[emptyIndex]] =
    [tiles[emptyIndex], tiles[index]];

moves++;
updateMoves();
updateProgress();

// Check whether the moved tile is now in its correct position
const movedTile = tiles[emptyIndex];

const isCorrectPlacement =
    emptyIndex < SIZE * SIZE - 1 &&
    movedTile === emptyIndex + 1;

    // Start animation
    isAnimating = true;
    renderBoard(true);

    // Play correct placement effect
    if (isCorrectPlacement) {

        const correctTileElement = tileElements.get(movedTile);

        correctTileElement.classList.remove("correct-placement");

        // Restart the animation if necessary
        void correctTileElement.offsetWidth;

        correctTileElement.classList.add("correct-placement");

        correctTileElement.addEventListener(
            "animationend",
            () => {
                correctTileElement.classList.remove("correct-placement");
            },
            { once: true }
        );
    }

    // Finish animation
    setTimeout(() => {

        isAnimating = false;

    // Check if puzzle is solved
    if (checkWin()) {

        puzzleCompleted = true;

        stopTimer();

        // Start puzzle completion celebration
        board.classList.add("puzzle-complete");

        // Create heart explosion
        createHeartExplosion();

        // Show victory popup after celebration
        setTimeout(() => {

            board.classList.remove("puzzle-complete");

            showVictoryPopup();

        }, 1700);
    }

    }, ANIMATION_DURATION + 30);
}

// Shuffle puzzle using valid moves
function shufflePuzzle(isInitialSetup = false) {

    // Select a new photo only after completing the previous puzzle
    if (puzzleCompleted) {
        currentPuzzleImage = getNextPuzzleImage();
        puzzleCompleted = false;

        // Reset shuffle allowance for the new puzzle
        shuffleCount = 0;
    }

    // Only count manual shuffle attempts
    if (!isInitialSetup) {

        // Stop if all shuffle attempts have been used
        if (shuffleCount >= MAX_SHUFFLES) {
            return;
        }

        shuffleCount++;
    }

    if (
        !document.body.classList.contains("focus-mode") &&
        !isInitialSetup
    ) {
        return;
    }

    createSolvedPuzzle();

    let previousEmptyIndex = -1;

    // Perform 150 random legal moves
    for (let i = 0; i < 150; i++) {
        const emptyIndex = findEmptyTile();

        const possibleMoves = [];

        for (let j = 0; j < tiles.length; j++) {
            if (
                isAdjacent(j, emptyIndex) &&
                j !== previousEmptyIndex
            ) {
                possibleMoves.push(j);
            }
        }

        const randomIndex = Math.floor(
            Math.random() * possibleMoves.length
        );

        const selectedIndex = possibleMoves[randomIndex];

        [tiles[selectedIndex], tiles[emptyIndex]] =
            [tiles[emptyIndex], tiles[selectedIndex]];

        previousEmptyIndex = emptyIndex;
    }

    // Remove previous completion animation
    board.classList.remove("puzzle-complete");

    // Reset game information
    moves = 0;
    seconds = 0;
    gameStarted = false;

    // Conceal puzzle until Start button is pressed
    puzzleCover.hidden = false;

    stopTimer();
    updateMoves();
    updateTimer();
    updateProgress();
    updateShuffleButton();
    renderBoard();
}

// Update move counter
function updateMoves() {
    movesDisplay.textContent = moves;
}

// Update Gacha Token Progress
function updateProgress() {

    const progressPoints = totalPoints % POINTS_PER_TOKEN;

    const percentage =
        (progressPoints / POINTS_PER_TOKEN) * 100;

    const progressCount =
        document.getElementById("progress-count");

    const progressFill =
        document.getElementById("progress-fill");

    if (progressCount) {
        progressCount.textContent =
            `${progressPoints} / ${POINTS_PER_TOKEN}`;
    }

    if (progressFill) {
        progressFill.style.width = percentage + "%";
    }
}

// Format time as MM:SS
function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0")
    );
}

// Update timer display
function updateTimer() {
    timerDisplay.textContent = formatTime(seconds);
}

function updateShuffleButton() {
    shuffleButton.disabled = shuffleCount >= MAX_SHUFFLES;

    shuffleButton.textContent =
        `Acak (${MAX_SHUFFLES - shuffleCount} tersisa)`;
}

// Start timer
function startTimer() {
    if (timerInterval !== null) return;

    timerInterval = setInterval(() => {
        seconds++;
        updateTimer();
    }, 1000);
}

// Stop timer
function stopTimer() {
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}


 // Calculate star rating based on moves
function calculateStars() {

    if (moves <= 47 && seconds <= 28) return 3;
    if (moves <= 60 && seconds <= 38) return 2;
    return 1;
}

// Award points after completing a puzzle

function awardPuzzlePoints(stars) {

    // Calculate token milestones before adding points
    const previousMilestone = Math.floor(
        totalPoints / POINTS_PER_TOKEN
    );

    let earnedPoints = 0;

    // Award points based on star rating
    if (stars === 3) {
        earnedPoints = 7;
    } else if (stars === 2) {
        earnedPoints = 3;
    } else if (stars === 1) {
        earnedPoints = 1;
    }

    // Add earned points
    totalPoints += earnedPoints;

    // Calculate token milestones after adding points
    const newMilestone = Math.floor(
        totalPoints / POINTS_PER_TOKEN
    );

    // Award tokens for newly reached milestones
    const earnedTokens = newMilestone - previousMilestone;

    if (earnedTokens > 0) {
        gachaTokens += earnedTokens;
    }

    // Save progress
    saveRewards();

    // Update screen
    updateRewards();

    return {
        earnedPoints: earnedPoints,
        earnedTokens: earnedTokens
    };
}

/* =================================
   HEART EXPLOSION
================================= */

function createHeartExplosion() {

    const hearts = ["💗", "💖", "💕", "💘", "❤️", "💝"];
    const heartCount = 24;

    for (let i = 0; i < heartCount; i++) {

        const heart = document.createElement("span");

        heart.classList.add("heart-particle");

        heart.textContent =
            hearts[Math.floor(Math.random() * hearts.length)];

        // Random explosion direction
        const angle = Math.random() * Math.PI * 2;
        const distance = 80 + Math.random() * 140;

        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;

        heart.style.setProperty("--heart-x", `${x}px`);
        heart.style.setProperty("--heart-y", `${y}px`);

        heart.style.setProperty(
            "--heart-rotation",
            `${Math.random() * 360 - 180}deg`
        );

        heart.style.setProperty(
            "--heart-size",
            `${16 + Math.random() * 18}px`
        );

        heart.style.setProperty(
            "--heart-duration",
            `${0.9 + Math.random() * 0.6}s`
        );

        heart.style.setProperty(
            "--heart-delay",
            `${Math.random() * 150}ms`
        );

        board.appendChild(heart);

        // Remove particle after animation
        heart.addEventListener("animationend", () => {
            heart.remove();
        }, { once: true });
    }
}


// Show victory popup
function showVictoryPopup() {
    document.body.classList.remove("focus-mode");

    const stars = calculateStars();

    // Award points and tokens
    const rewards = awardPuzzlePoints(stars);
    const earnedPoints = rewards.earnedPoints;
    const earnedTokens = rewards.earnedTokens;

    // Display completed puzzle photo
    completedPuzzleImage.src = currentPuzzleImage;

    // Display earned stars
    victoryStars.textContent = "⭐".repeat(stars);

    // Display rating description
    victoryRatingText.textContent =
        "Bintang " +
        stars + " dari 3!";

    // Display game statistics
    victoryMoves.textContent = moves;
    victoryTime.textContent = formatTime(seconds);

   
    // Update personalized reward message
    const victoryMessage = document.querySelector(".victory-message");

    if (stars === 3) {

        victoryMessage.textContent =
            "Keren bangettttt honey! Kamu dapet +" +
            earnedPoints + " point!! 💗";

    } else if (stars === 2) {

        victoryMessage.textContent =
            "Yayyyyy good job, honey! Kamu dapet +" +
            earnedPoints + " point! 💕";

    } else {

        victoryMessage.textContent =
            "Not bad, honeyy! Kamu tetep dapet +" +
            earnedPoints + " point kok! 💖";
    }

    if (earnedTokens > 0) {
        victoryMessage.textContent +=
            " 🎉 Kamu juga dapet " +
            earnedTokens +
            " Token Gacha, good luck!!!";
    }

    // Show popup
    victoryModal.hidden = false;
}


// Check whether puzzle is solved
function checkWin() {
    for (let i = 0; i < 8; i++) {
        if (tiles[i] !== i + 1) {
            return false;
        }
    }

    return tiles[8] === EMPTY;
}

// Preview button
previewButton.addEventListener("click", () => {
    alert("IHHHHHHH GABOLEH CAPEK, LAMALOH AKU BIKINNYA 😭");

    if (!document.body.classList.contains("focus-mode")) {
        return;
    }    
});

// Shuffle button
shuffleButton.addEventListener("click", () => {
    shufflePuzzle();
});

startPuzzleButton.addEventListener("click", () => {

    // Activate Focus Mode
    document.body.classList.add("focus-mode");

    // Hide the puzzle cover
    puzzleCover.hidden = true;

    // Activate tile movement
    gameStarted = true;

    // Start the entrance animation again
    const focusArea = document.getElementById("focus-game-area");

    focusArea.classList.remove("focus-pop-in");
    void focusArea.offsetWidth;
    focusArea.classList.add("focus-pop-in");

    // Start timer
    updateTimer();
    startTimer();

});


const exitFocusButton = document.getElementById("exit-focus-btn");

exitFocusButton.addEventListener("click", () => {

    // Stop the timer
    stopTimer();

    // Pause the game
    gameStarted = false;
    console.log("Back clicked");
    console.log("Game started:", gameStarted);

    // Exit Focus Mode
    document.body.classList.remove("focus-mode");

    // Show the puzzle cover again
    puzzleCover.hidden = false;

});

// Start game with a random photo
currentPuzzleImage = getNextPuzzleImage();

// Initialize the first puzzle automatically
shufflePuzzle(true);

// Load saved reward progress into the progress bar
updateRewards();

// Initialize Love Roulette
renderRouletteWheel();

// Open Love Roulette
const openRouletteButton =
    document.getElementById("open-roulette-btn");

const rouletteSection =
    document.getElementById("love-roulette-section");

openRouletteButton.addEventListener("click", () => {

    rouletteSection.hidden = false;

    rouletteSection.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

});

// Play Again button
playAgainButton.addEventListener("click", () => {

    // Close victory popup
    victoryModal.hidden = true;

    // Stop the previous game
    gameStarted = false;

    // Generate a new shuffled puzzle
    shufflePuzzle(true);

});