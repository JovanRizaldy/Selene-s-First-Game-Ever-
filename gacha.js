

/* ============================= */
/* LOVE ROULETTE - REWARD DATA */
/* ============================= */


const rewards = [
    {
        name: "Miruku",
        rarity: "Common",
        probability: 12,
        emoji: "🥛"
    },
    {
        name: "Nobar Discord",
        rarity: "Rare",
        probability: 10,
        emoji: "🎮"
    },
    {
        name: "Tiket Jemput",
        rarity: "Epic",
        probability: 7,
        emoji: "🚗"
    },
    {
        name: "Cadbury",
        rarity: "Common",
        probability: 12,
        emoji: "🍫"
    },
    {
        name: "Plushie",
        rarity: "Legend",
        probability: 4,
        emoji: "🧸"
    },
    {
        name: "Request Cover Lagu",
        rarity: "Rare",
        probability: 10,
        emoji: "🎤"
    },
    {
        name: "Silverqueen",
        rarity: "Common",
        probability: 10,
        emoji: "🍬"
    },
    {
        name: "Nongki Cantik",
        rarity: "Epic",
        probability: 6,
        emoji: "☕"
    },
    {
        name: "Mystery Gift Box",
        rarity: "Legend",
        probability: 4,
        emoji: "🎁"
    },
    {
        name: "Makan Siang Date",
        rarity: "Rare",
        probability: 9,
        emoji: "🍽️"
    },
    {
        name: "Matcha",
        rarity: "Common",
        probability: 10,
        emoji: "🍵"
    },
    {
        name: "Matching Bracelets",
        rarity: "Epic",
        probability: 6,
        emoji: "💍"
    }
];

/* ============================= */
/* DUMMY TEST TOKENS */
/* ============================= */

// Load dummy gacha token balance
let gachaTokens = Math.max(
    0,
    Number(localStorage.getItem("seleneGachaTokens")) || 0
);

// Token balance display
const tokenBalanceDisplay = document.getElementById("gacha-token-balance");

// Update token balance on screen
function updateTokenDisplay() {
    tokenBalanceDisplay.textContent = gachaTokens;
}

// Display initial balance
updateTokenDisplay();

// Sync token balance when the puzzle updates it in another tab
window.addEventListener("storage", (event) => {
    if (event.key === "seleneGachaTokens") {
        gachaTokens = Math.max(
            0,
            Number(event.newValue) || 0
        );

        updateTokenDisplay();
    }
});

/* ============================= */
/* GENERATE ROULETTE WHEEL */
/* ============================= */

const rouletteWheel = document.getElementById("roulette-wheel");

const rarityColors = {
    Common: "#4CAF50",
    Rare: "#2196F3",
    Epic: "#8E24AA",
    Legend: "#E5B85C"
};

function generateRouletteWheel() {

    let currentAngle = 0;

    const gradientSections = [];
    
    rouletteWheel.innerHTML = "";

    rewards.forEach((reward, index) => {

        const sectionAngle = reward.probability * 3.6;

        const nextAngle = currentAngle + sectionAngle;

        const color = rarityColors[reward.rarity];

        // Generate wheel color section with separator
        const separatorSize = 1.2;

        gradientSections.push(
            `${color} ${currentAngle}deg ${nextAngle - separatorSize}deg`
        );

        gradientSections.push(
            `#F7D9EE ${nextAngle - separatorSize}deg ${nextAngle}deg`
        );

        // Generate rarity text marker
        const marker = document.createElement("div");

        marker.classList.add(
            "wheel-marker",
            `wheel-marker-${reward.rarity.toLowerCase()}`
        );

        marker.textContent = reward.rarity.toUpperCase();


        const middleAngle = currentAngle + sectionAngle / 2;

        // Keep labels readable on the lower half
        const flipText =
            middleAngle > 90 && middleAngle < 270;

        // Position and rotate text vertically
        marker.style.transform = `
            translate(-50%, -50%)
            rotate(${middleAngle}deg)
            translateY(-105px)
            rotate(${flipText ? 270 : 90}deg)
        `;


        rouletteWheel.appendChild(marker);

        currentAngle = nextAngle;

    });

    rouletteWheel.style.background = `
        conic-gradient(
            ${gradientSections.join(", ")}
        )
    `;
}

// Generate wheel on page load
generateRouletteWheel();


/* ============================= */
/* LOVE ROULETTE - SPIN SYSTEM */
/* ============================= */

const spinButton = document.getElementById("spin-button");

let currentRotation = 0;
let isSpinning = false;

// Gacha cost
const SPIN_COST = 1;

// Deduct tokens when spinning
function deductSpinCost() {

    if (gachaTokens < SPIN_COST) {
        return false;
    }

    gachaTokens -= SPIN_COST;

    localStorage.setItem(
        "seleneGachaTokens",
        gachaTokens
    );

    updateTokenDisplay();

    return true;
}

// Select a reward based on its probability
function selectRandomReward() {

    const randomNumber = Math.random() * 100;

    let accumulatedProbability = 0;

    for (const reward of rewards) {

        accumulatedProbability += reward.probability;

        if (randomNumber < accumulatedProbability) {
            return reward;
        }

    }

    return rewards[rewards.length - 1];
}


// Spin the roulette wheel
function spinRoulette() {

    if (isSpinning) return;

    // Check and deduct spin cost
    if (!deductSpinCost()) {
        alert("Token kamu tidak cukup buat gacha 💔");
        return;
    }

    isSpinning = true;
    spinButton.disabled = true;

    // Select the winning reward
    const winningReward = selectRandomReward();

    // Find its position on the wheel
    let currentAngle = 0;

    for (const reward of rewards) {

        const sectionAngle = reward.probability * 3.6;

        if (reward === winningReward) {

            const middleAngle = currentAngle + sectionAngle / 2;

            // Calculate the rotation needed to point at this reward
            const adjustment =
                (360 - middleAngle - (currentRotation % 360) + 360) % 360;

            // Add five complete rotations
            currentRotation += (5 * 360) + adjustment;

            break;
        }

        currentAngle += sectionAngle;

    }
    // Animate the wheel
    rouletteWheel.style.transition =
        "transform 5s cubic-bezier(0.15, 0.85, 0.15, 1)";

    rouletteWheel.style.transform =
        `rotate(${currentRotation}deg)`;

    // Wait until the wheel stops
    rouletteWheel.addEventListener("transitionend", function handleSpinEnd(event) {

        if (event.propertyName !== "transform") return;

        rouletteWheel.removeEventListener("transitionend", handleSpinEnd);

        isSpinning = false;
        spinButton.disabled = false;

        // Display reward popup
        const rewardPopup = document.getElementById("reward-popup");
        const rewardEmoji = document.getElementById("reward-emoji");
        const rewardName = document.getElementById("reward-name");
        const rewardRarity = document.getElementById("reward-rarity");

        rewardEmoji.textContent = winningReward.emoji;
        rewardName.textContent = winningReward.name;
        rewardRarity.textContent = winningReward.rarity;

        // Apply rarity-specific styling
        rewardRarity.className =
            `rarity-${winningReward.rarity.toLowerCase()}`;

        rewardPopup.classList.remove("hidden");

        // Save winning reward to collection
        addRewardToCollection(winningReward);

    });

}

// Spin button interaction
spinButton.addEventListener("click", spinRoulette);

/* ============================= */
/* CLOSE REWARD POPUP */
/* ============================= */

const rewardCloseButton =
    document.getElementById("reward-close-button");

const rewardPopupElement =
    document.getElementById("reward-popup");

rewardCloseButton.addEventListener("click", () => {

    rewardPopupElement.classList.add("hidden");

});


/* ============================= */
/* REWARD COLLECTION SYSTEM */
/* ============================= */

// Load saved rewards from dummy storage
let rewardCollection = JSON.parse(
    localStorage.getItem("seleneRewards") || "{}"
);


// Save reward collection
function saveRewardCollection() {
    localStorage.setItem(
        "seleneRewards",
        JSON.stringify(rewardCollection)
    );
}

a

function addRewardToCollection(reward) {

    // Ignore rewards that are already owned
    if (rewardCollection[reward.name]) {
        return false;
    }

    // Add new reward to collection
    rewardCollection[reward.name] = {
        name: reward.name,
        rarity: reward.rarity,
        emoji: reward.emoji
    };

    saveRewardCollection();
    renderRewardCollection();

    return true;
}


// Display all collected rewards
function renderRewardCollection() {

    const collectionContainer =
        document.getElementById("reward-collection");

    collectionContainer.innerHTML = "";

    const collectedRewards = Object.values(rewardCollection);

    if (collectedRewards.length === 0) {

        collectionContainer.innerHTML = `
            <p class="empty-rewards">
                Belum ada hadiah. Ayo mulai spin! 💗
            </p>
        `;

        return;
    }

    collectedRewards.forEach(reward => {

        const rewardItem = document.createElement("div");

        rewardItem.classList.add("reward-item");
        rewardItem.classList.add(
            `collection-${reward.rarity.toLowerCase()}`
        );

        rewardItem.innerHTML = `
            <div class="collection-reward-emoji">
                ${reward.emoji}
            </div>

            <div class="collection-reward-info">
                <strong>${reward.name}</strong>
                <span>${reward.rarity}</span>
            </div>

            <div class="collection-reward-owned">
                <span>Owned</span>
            </div>
        `;

        collectionContainer.appendChild(rewardItem);

    });

}


// Load collection when page opens
renderRewardCollection();
