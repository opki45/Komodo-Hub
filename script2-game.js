//game state variable
const animals = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🦁', '🐯'];
let cards = [...animals, ...animals]; // Create pairs
let flippedCards = [];
let matchedCount = 0;
let moves = 0;
let timer =0;
let timerInterval = null;
let lockBoard = false;
let gameRunning = false;

//build the board: called on page load, restart, and new game
function buildBoard() {
    const board = document.getElementById('gameBoard');
    board.innerHTML = '';

    //reset all values
    moves = 0;
    matchedCount = 0;
    flippedCards = [];
    timer = 0;
    lockBoard = true;
    gameRunning = false;
    stopTimer();
    updateStats();
    updateTime();

    //hide win modal and reset buttons
    document.getElementById('winModal').style.display = 'none';
    document.getElementById('startBtn').style.display = 'inline-block';
    document.getElementById('restartBtn').style.display = 'none';
    //shuffle the cards randomly
    cards.sort(() => Math.random() - 0.5);
    //create a card element for each animal
    cards.forEach(animal => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.animal = animal;
        card.innerHTML = '<span>' + animal + '</span><span class="corner-bl">🍃</span><span class="corner-br">🍃</span>';
        card.addEventListener('click', () => flipCard(card));
        board.appendChild(card);
    });
}

//start game: called when player clicks the start game button
function startGame() {
    lockBoard = false;
    gameRunning = true;
    // swap start game button for restart button
    document.getElementById('startBtn').style.display = 'none'; 
    document.getElementById('restartBtn').style.display = 'inline-block';  
}

//new game: called from the win modal new game button
function newGame() {
    document.getElementById('winModal').style.display = 'none';
    buildBoard();    
}

//exit game: sends player back to the games section of the website
//achala update this section
function exitGame() {
    window.location.href = 'games.html'
}

//flip card
function flipCard(card) {
    //ignore click if board is locked, game noot started,
    //already 2 cards flipped, or card already flipped/matched
    if (
        lockBoard ||
        !gameRunning ||
        flippedCards.length === 2 ||
        card.classList.contains('flipped') ||
        card.classList.contains('matched')
    ) return;

    //start timer on first card flip
    startTimer();
    card.classList.add('flipped');
    flippedCards.push(card);

    //check for the match once 2 cards are flipped
    if (flippedCards.length === 2) {
        moves++;
        updateStats();
        checkMatch();
    }
}

function updateStats() {
    document.getElementById('movesVal').innerText = moves;
    document.getElementById('matchesVal').innerText = matchedCount + '/' + animals.length
}

//start timer: only starts once, on first card flip
function startTimer() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
        timer++;
        updateTime();
    }, 1000);
}

//stop timer
function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

//update timer display
function updateTime() {
    const minutes = Math.floor(timer / 60);
    const seconds = timer % 60;
    document.getElementById('timeVal').innerText =
        minutes + ':' + seconds.toString().padStart(2, '0');
}

//check if two flipped cards match
function checkMatch() {
    const [card1, card2] = flippedCards;

    if (card1.dataset.animal === card2.dataset.animal) {
        //it's a match - mark both as matched
        card1.classList.add('matched')
        card2.classList.add('matched')
        matchedCount++;
        flippedCards = [];
        updateStats();

        //check if all pairs are found
        if (matchedCount === animals.length) {
            showWinModal();
        }
    } else {
        //not a match - flips both cards back after 1 second
        lockBoard = true; //  stop clicks
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            flippedCards = [];
            lockBoard = false; //  allow clicks again
        }, 1000);
    }
}

//calculate score
//starts at 1000, deducts for moves and time taken
//fewer moves + faster time = higher score
function calculateScore(moves, seconds) {
    const base = 1000;
    const movePenalty = moves * 10; // -10 per move
    const timePenalty = seconds * 2 // -2 per seconds
    return Math.max(0, base - movePenalty - timePenalty); //minimum score is 0
}

//score history
function loadScoreHistory() {
    try {return JSON.parse(localStorage.getItem('animalMemoryScores')) || [];}
    catch {return [];}
}

function saveScoreHistory(history) {
    localStorage.setItem('animalMemoryScores', JSON.stringify(history));
}

function loadBestScore() {
    return parseInt(localStorage.getItem('animalMemoryBest')) || 0;
}

//saves the highest score seperately in another storage
function saveBestScore(score) {
    const current = loadBestScore()
    if (score > current) {
        localStorage.setItem('animalMemoryBest', score);
    }
}

//show win modal: called when all matches are found
function showWinModal() {
    stopTimer();
    gameRunning = false;

    //displas final time and moves
    const timeText = document.getElementById('timeVal').innerText;
    document.getElementById('finalTime').innerText = timeText;
    document.getElementById('finalMoves').innerText = moves;

    //calculate and saves the score
    const score = calculateScore(moves, timer);
    const history = loadScoreHistory();
    history.push({score, moves, time: timeText});
    //keeps only last 10
    if (history.length > 10) history.shift();
    saveScoreHistory(history);

    //find the best score from all history 
    const previousBest = loadBestScore();
    saveBestScore(score);
    const isNewBest = score > previousBest;
    //saving the best score
    const best = loadBestScore()

    //updates the score display
    document.getElementById('currentScore').innerText = score;
    document.getElementById('bestScore').innerText = best;
    document.getElementById('newBestMsg').style.display = isNewBest ? 'block' : 'none';
    
    //builds the past scores list sorted highest first
    const sorted = [...history].sort((a, b) => b.score - a.score);
    const list = document.getElementById('pastScoresList');
    list.innerHTML = '';

    sorted.forEach((run, i) => {
        const isThis = run === history[history.length - 1]; //highlghts current game
        const li = document.createElement('li');
        if (isThis) li.classList.add('current-run');

        //rank number
        const rank = document.createElement('span');
        rank.className = 'run-rank';
        rank.textContent = '#' + (i + 1);
        //moves and time info
        const info = document.createElement('span');
        info.textContent = run.moves + ' moves · ' + run.time;
        //points
        const pts = document.createElement('span');
        pts.textContent = run.score + ' pts';
        li.appendChild(rank);
        li.appendChild(info);

        //add "This game" badge to current run
        if (isThis) {
            const badge = document.createElement('span');
            badge.className = 'run-badge';
            badge.textContent = 'This game';
            li.appendChild(badge);
        }

        li.appendChild(pts);
        list.appendChild(li);
    });

    //show the modal
    document.getElementById('winModal').style.display = 'flex'
}
// Initialize on load
buildBoard();
