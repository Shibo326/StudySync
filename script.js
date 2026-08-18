// =============================================
// STUDYSYNC - SCRIPT.JS
// still working on this, will add features soon
// =============================================

// register service worker for PWA/offline support
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').then(function () {
        console.log('service worker registered');
    }).catch(function (err) {
        console.log('sw registration failed:', err);
    });
}


// =============================================================
// SECTION 1: VARIABLES
// =============================================================

let focusMinutes = 25;
let breakMinutes = 5;
let timeLeft = focusMinutes * 60;
let totalTime = focusMinutes * 60;
let timerRunning = false;
let timerInterval = null;
let onBreak = false;
let sessionCount = 0;

let tasks = [];
let notes = [];
let editingNoteIndex = null;

const quotes = [
    "Start where you are. Use what you have. Do what you can.",
    "It does not matter how slowly you go as long as you do not stop.",
    "The secret of getting ahead is getting started.",
    "You don't have to be great to start, but you have to start to be great.",
    "Believe you can and you're halfway there.",
    "Small progress is still progress.",
    "Done is better than perfect.",
    "Focus on being productive instead of busy.",
    "The harder you work for something, the greater you'll feel when you achieve it.",
    "Don't watch the clock; do what it does. Keep going."
];


// =============================================================
// SECTION 2: INITIALIZATION
// =============================================================

window.onload = function () {
    loadDarkMode();
    showRandomQuote();

    // initialize lucide icons
    lucide.createIcons();
};


// =============================================================
// SECTION 3: DARK MODE
// =============================================================

const darkModeBtn = document.getElementById('darkModeBtn');

darkModeBtn.addEventListener('click', function () {
    toggleDarkMode();
});

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('darkMode', 'on');
        darkModeBtn.innerHTML = '<i data-lucide="sun" class="icon"></i>';
    } else {
        localStorage.setItem('darkMode', 'off');
        darkModeBtn.innerHTML = '<i data-lucide="moon" class="icon"></i>';
    }
    lucide.createIcons();
}

function loadDarkMode() {
    const saved = localStorage.getItem('darkMode');
    if (saved === 'on') {
        document.body.classList.add('dark-mode');
        darkModeBtn.innerHTML = '<i data-lucide="sun" class="icon"></i>';
    }
}


// =============================================================
// SECTION 4: TIMER (basic display only for now)
// =============================================================

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const display = String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
    document.getElementById('timerDisplay').textContent = display;
}

// TODO: startTimer, pauseTimer, resetTimer
// will add these next week

function startTimer() {
    // todo
}

function pauseTimer() {
    // todo
}

function resetTimer() {
    // todo
}

function setCustomTime() {
    // todo
}


// =============================================================
// SECTION 5: QUOTE
// =============================================================

function showRandomQuote() {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    document.getElementById('quoteText').textContent = quotes[randomIndex];
}


// =============================================================
// SECTION 6: TASKS (placeholder)
// =============================================================

function addTask() {
    // todo - will add localStorage saving
}

function toggleTask(index) {
    // todo
}

function deleteTask(index) {
    // todo
}

function clearAllTasks() {
    // todo
}


// =============================================================
// SECTION 7: NOTES (placeholder)
// =============================================================

function addNote() {
    // todo - will add localStorage saving
}

function deleteNote(index) {
    // todo
}

function editNote(index) {
    // todo
}

function saveEditNote() {
    // todo
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
}

function filterNotes() {
    // todo
}


// =============================================================
// SECTION 8: SPOTIFY
// =============================================================

function setSpotifyPlaylist() {
    // todo - will parse link and set iframe
}
