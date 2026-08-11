// =============================================
// STUDYSYNC - SCRIPT.JS
// organized into sections para madali basahin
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
// SECTION 1: VARIABLES & CONFIG
// =============================================================

// timer stuff
let focusMinutes = 25;
let breakMinutes = 5;
let timeLeft = focusMinutes * 60;
let totalTime = focusMinutes * 60;
let timerRunning = false;
let timerInterval = null;
let onBreak = false;
let sessionCount = 0;

// tasks and notes arrays
let tasks = [];
let notes = [];

// for the edit modal
let editingNoteIndex = null;

// motivational quotes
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
    loadTasks();
    loadNotes();
    loadSessionHistory();
    loadStreak();
    loadWeeklyHistory();
    loadSpotifyPlaylist();
    showRandomQuote();
    checkFirstVisit();
    setupKeyboardShortcuts();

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
    // re-init icons after changing innerHTML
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
// SECTION 4: POMODORO TIMER
// =============================================================

function startTimer() {
    if (timerRunning) return;
    timerRunning = true;

    if (!onBreak) {
        showRandomQuote();
    }

    timerInterval = setInterval(function () {
        timeLeft--;
        updateTimerDisplay();
        updateProgressBar();

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerRunning = false;
            playSound();

            if (!onBreak) {
                // focus done, switch to break
                sessionCount++;
                saveSessionHistory();
                saveWeeklyHistory();
                updateSessionDisplay();
                updateStreak();
                loadWeeklyHistory();

                onBreak = true;
                timeLeft = breakMinutes * 60;
                totalTime = breakMinutes * 60;
                document.getElementById('timerLabel').textContent = 'Break Time';
                startTimer();
            } else {
                // break done, back to focus
                onBreak = false;
                timeLeft = focusMinutes * 60;
                totalTime = focusMinutes * 60;
                document.getElementById('timerLabel').textContent = 'Focus Time';
                updateTimerDisplay();
                updateProgressBar();
            }
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
    timerRunning = false;
}

function resetTimer() {
    clearInterval(timerInterval);
    timerRunning = false;
    onBreak = false;
    timeLeft = focusMinutes * 60;
    totalTime = focusMinutes * 60;
    document.getElementById('timerLabel').textContent = 'Focus Time';
    updateTimerDisplay();
    updateProgressBar();
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const display = String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
    document.getElementById('timerDisplay').textContent = display;
}

function updateProgressBar() {
    const elapsed = totalTime - timeLeft;
    const percent = (elapsed / totalTime) * 100;
    document.getElementById('progressBar').style.width = percent + '%';
}

function setCustomTime() {
    const customFocus = parseInt(document.getElementById('customFocus').value);
    const customBreak = parseInt(document.getElementById('customBreak').value);

    if (customFocus > 0 && customFocus <= 120) {
        focusMinutes = customFocus;
    }
    if (customBreak > 0 && customBreak <= 60) {
        breakMinutes = customBreak;
    }

    resetTimer();
}

function playSound() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        // soft bell-like tone
        oscillator.frequency.value = 660;
        oscillator.type = 'sine';
        gainNode.gain.value = 0.25;

        oscillator.start();
        // fade out
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
        setTimeout(function () {
            oscillator.stop();
            audioCtx.close();
        }, 800);
    } catch (e) {
        console.log('audio error:', e);
    }
}

function showRandomQuote() {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    document.getElementById('quoteText').textContent = quotes[randomIndex];
}


// =============================================================
// SECTION 5: SESSION HISTORY & STREAKS
// =============================================================

function loadSessionHistory() {
    const savedData = localStorage.getItem('sessionData');
    if (savedData) {
        const data = JSON.parse(savedData);
        const today = new Date().toDateString();

        if (data.date === today) {
            sessionCount = data.count;
        } else {
            sessionCount = 0;
            localStorage.setItem('sessionData', JSON.stringify({ date: today, count: 0 }));
        }
    }
    updateSessionDisplay();
}

function saveSessionHistory() {
    const today = new Date().toDateString();
    localStorage.setItem('sessionData', JSON.stringify({ date: today, count: sessionCount }));
}

function updateSessionDisplay() {
    document.getElementById('sessionCount').textContent = sessionCount;
    document.getElementById('historyText').innerHTML =
        'Today you completed <strong>' + sessionCount + '</strong> focus sessions';
}

// streak - counts consecutive days (tracked internally but not displayed)
function loadStreak() {
    // still tracking but no UI display
    const streakData = localStorage.getItem('streakData');
    if (!streakData) return;
}

function updateStreak() {
    const today = new Date().toDateString();
    const streakData = localStorage.getItem('streakData');

    if (streakData) {
        const data = JSON.parse(streakData);

        if (data.lastDate === today) return;

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        if (data.lastDate === yesterday.toDateString()) {
            data.streak++;
        } else {
            data.streak = 1;
        }

        data.lastDate = today;
        localStorage.setItem('streakData', JSON.stringify(data));
    } else {
        localStorage.setItem('streakData', JSON.stringify({ streak: 1, lastDate: today }));
    }
}


// =============================================================
// SECTION 6: WEEKLY HISTORY CHART
// =============================================================

function loadWeeklyHistory() {
    const weekData = getWeekData();
    renderWeeklyChart(weekData);
}

function saveWeeklyHistory() {
    const today = new Date().toDateString();
    const weeklyRaw = localStorage.getItem('weeklyData');
    let weeklyData = weeklyRaw ? JSON.parse(weeklyRaw) : {};

    if (weeklyData[today]) {
        weeklyData[today]++;
    } else {
        weeklyData[today] = 1;
    }

    localStorage.setItem('weeklyData', JSON.stringify(weeklyData));
}

function getWeekData() {
    const weeklyRaw = localStorage.getItem('weeklyData');
    const weeklyData = weeklyRaw ? JSON.parse(weeklyRaw) : {};

    const days = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toDateString();
        days.push({
            label: dayNames[date.getDay()],
            count: weeklyData[dateStr] || 0,
            isToday: i === 0
        });
    }

    return days;
}

function renderWeeklyChart(days) {
    const container = document.getElementById('weeklyChart');
    container.innerHTML = '';

    const maxCount = Math.max(...days.map(d => d.count), 1);

    days.forEach(function (day) {
        const barHeight = (day.count / maxCount) * 60;
        const barDiv = document.createElement('div');
        barDiv.className = 'weekly-bar';
        barDiv.innerHTML = `
            <span class="bar-count">${day.count}</span>
            <div class="bar ${day.isToday ? 'today' : ''}" style="height: ${Math.max(barHeight, 4)}px"></div>
            <span class="day-label">${day.label}</span>
        `;
        container.appendChild(barDiv);
    });
}


// =============================================================
// SECTION 7: TASK CHECKLIST (with drag & drop)
// =============================================================

function loadTasks() {
    const saved = localStorage.getItem('tasks');
    if (saved) {
        tasks = JSON.parse(saved);
    }
    renderTasks();
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function addTask() {
    const input = document.getElementById('taskInput');
    const taskText = input.value.trim();
    if (taskText === '') return;

    tasks.push({ text: taskText, done: false });
    saveTasks();
    renderTasks();
    input.value = '';
}

function toggleTask(index) {
    tasks[index].done = !tasks[index].done;
    saveTasks();
    renderTasks();
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

function clearAllTasks() {
    if (tasks.length === 0) return;
    tasks = [];
    saveTasks();
    renderTasks();
}

function renderTasks() {
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = '';

    tasks.forEach(function (task, index) {
        const li = document.createElement('li');
        if (task.done) li.classList.add('done');

        li.draggable = true;
        li.dataset.index = index;

        li.innerHTML = `
            <input type="checkbox" ${task.done ? 'checked' : ''} onchange="toggleTask(${index})">
            <span>${task.text}</span>
            <button class="delete-btn" onclick="deleteTask(${index})" title="Delete task">
                <i data-lucide="x" class="small-icon"></i>
            </button>
        `;

        // drag events
        li.addEventListener('dragstart', handleDragStart);
        li.addEventListener('dragover', handleDragOver);
        li.addEventListener('drop', handleDrop);
        li.addEventListener('dragend', handleDragEnd);

        taskList.appendChild(li);
    });

    // show/hide clear all
    const clearBtn = document.getElementById('clearAllTasksBtn');
    clearBtn.style.display = tasks.length > 0 ? 'inline-flex' : 'none';

    // re-init icons
    lucide.createIcons();
}

// drag and drop handlers
let draggedIndex = null;

function handleDragStart(e) {
    draggedIndex = parseInt(e.target.dataset.index);
    e.target.classList.add('dragging');
}

function handleDragOver(e) {
    e.preventDefault();
}

function handleDrop(e) {
    e.preventDefault();
    const targetLi = e.target.closest('li');
    if (!targetLi) return;

    const targetIndex = parseInt(targetLi.dataset.index);
    if (draggedIndex === targetIndex) return;

    const draggedTask = tasks.splice(draggedIndex, 1)[0];
    tasks.splice(targetIndex, 0, draggedTask);

    saveTasks();
    renderTasks();
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    draggedIndex = null;
}


// =============================================================
// SECTION 8: QUICK NOTES (edit, export, search)
// =============================================================

function loadNotes() {
    const saved = localStorage.getItem('notes');
    if (saved) {
        notes = JSON.parse(saved);
    }
    renderNotes();
}

function saveNotes() {
    localStorage.setItem('notes', JSON.stringify(notes));
}

function addNote() {
    const input = document.getElementById('noteInput');
    const noteText = input.value.trim();
    const category = document.getElementById('noteCategory').value;
    if (noteText === '') return;

    const now = new Date();
    const timestamp = now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    notes.push({ text: noteText, category: category, timestamp: timestamp });
    saveNotes();
    renderNotes();
    input.value = '';
}

function deleteNote(index) {
    notes.splice(index, 1);
    saveNotes();
    renderNotes();
}

function editNote(index) {
    editingNoteIndex = index;
    const note = notes[index];

    document.getElementById('editNoteText').value = note.text;
    document.getElementById('editNoteCategory').value = note.category;
    document.getElementById('editModal').classList.add('active');
}

function saveEditNote() {
    if (editingNoteIndex === null) return;

    const newText = document.getElementById('editNoteText').value.trim();
    const newCategory = document.getElementById('editNoteCategory').value;

    if (newText === '') return;

    notes[editingNoteIndex].text = newText;
    notes[editingNoteIndex].category = newCategory;

    saveNotes();
    renderNotes();
    closeEditModal();
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
    editingNoteIndex = null;
}

function filterNotes() {
    const searchTerm = document.getElementById('noteSearch').value.toLowerCase();
    const container = document.getElementById('notesContainer');
    const cards = container.querySelectorAll('.note-card');

    cards.forEach(function (card) {
        const text = card.querySelector('.note-text').textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function exportNotes() {
    if (notes.length === 0) {
        alert('No notes to export.');
        return;
    }

    let content = '=== StudySync Notes Export ===\n\n';

    notes.forEach(function (note) {
        content += '[' + note.category + '] ' + note.text + '\n';
        content += 'Created: ' + (note.timestamp || 'N/A') + '\n';
        content += '---\n';
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'studysync-notes.txt';
    a.click();
    URL.revokeObjectURL(url);
}

function renderNotes() {
    const container = document.getElementById('notesContainer');
    container.innerHTML = '';

    notes.forEach(function (note, index) {
        const card = document.createElement('div');
        card.className = 'note-card ' + note.category;

        card.innerHTML = `
            <div class="note-category-tag">${note.category}</div>
            <div class="note-timestamp">${note.timestamp || ''}</div>
            <div class="note-text">${note.text}</div>
            <div class="note-actions">
                <button onclick="editNote(${index})" title="Edit">
                    <i data-lucide="pencil" class="small-icon"></i>
                </button>
                <button onclick="deleteNote(${index})" title="Delete">
                    <i data-lucide="x" class="small-icon"></i>
                </button>
            </div>
        `;

        container.appendChild(card);
    });

    // re-apply search filter
    const searchTerm = document.getElementById('noteSearch').value;
    if (searchTerm) {
        filterNotes();
    }

    // re-init icons
    lucide.createIcons();
}


// =============================================================
// SECTION 9: KEYBOARD SHORTCUTS
// =============================================================

function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function (e) {
        const tag = e.target.tagName.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

        switch (e.code) {
            case 'Space':
                e.preventDefault();
                if (timerRunning) {
                    pauseTimer();
                } else {
                    startTimer();
                }
                break;
            case 'KeyR':
                resetTimer();
                break;
            case 'KeyD':
                toggleDarkMode();
                break;
        }
    });
}


// =============================================================
// SECTION 9.5: SPOTIFY PLAYLIST
// =============================================================

// let users set their own spotify playlist
function setSpotifyPlaylist() {
    const input = document.getElementById('spotifyInput');
    const link = input.value.trim();

    if (link === '') return;

    // extract the playlist/track/album ID from the link
    // supports links like:
    // https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn
    // https://open.spotify.com/track/xyz
    // https://open.spotify.com/album/xyz
    let embedUrl = '';

    if (link.includes('open.spotify.com')) {
        // convert normal link to embed link
        const url = link.replace('open.spotify.com/', 'open.spotify.com/embed/');
        // remove any query params and add our own
        const cleanUrl = url.split('?')[0];
        embedUrl = cleanUrl + '?utm_source=generator';
    } else {
        // if they just pasted an embed url already
        embedUrl = link;
    }

    if (embedUrl) {
        document.getElementById('spotifyIframe').src = embedUrl;
        localStorage.setItem('spotifyUrl', embedUrl);
    }
}

// load saved spotify playlist on startup
function loadSpotifyPlaylist() {
    const saved = localStorage.getItem('spotifyUrl');
    if (saved) {
        document.getElementById('spotifyIframe').src = saved;
    }
}


// =============================================================
// SECTION 10: FIRST VISIT / ONBOARDING
// =============================================================

function checkFirstVisit() {
    const visited = localStorage.getItem('hasVisited');
    if (!visited) {
        localStorage.setItem('hasVisited', 'true');
    } else {
        document.getElementById('shortcutsHint').classList.add('hidden');
    }
}

function dismissShortcuts() {
    document.getElementById('shortcutsHint').classList.add('hidden');
}
