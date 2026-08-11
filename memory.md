# StudySync - FINALS EXAM CHEAT SHEET

## How the System Works (Overview)

- **index.html** = structure/layout (what you see)
- **style.css** = design/look (colors, spacing, fonts)
- **script.js** = logic/behavior (what happens when you click stuff)
- Data is stored in **localStorage** (browser memory that persists)

---

## HTML STRUCTURE CHEAT SHEET

### Basic HTML Template (always the same)
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>StudySync</title>
    <link rel="stylesheet" href="style.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://unpkg.com/lucide@latest"></script>
</head>
<body>
    <!-- content goes here -->
    <script src="script.js"></script>
</body>
</html>
```

### Timer Section HTML
```html
<section class="timer-section card">
    <div class="section-header">
        <i data-lucide="timer" class="section-icon"></i>
        <h2>Pomodoro Timer</h2>
    </div>
    <div class="progress-bar-container">
        <div class="progress-bar" id="progressBar"></div>
    </div>
    <div class="timer-display" id="timerDisplay">25:00</div>
    <p class="timer-label" id="timerLabel">Focus Time</p>
    <div class="timer-buttons">
        <button id="startBtn" onclick="startTimer()" class="btn-start">
            <i data-lucide="play" class="btn-icon"></i>
            <span>Start</span>
        </button>
        <button id="pauseBtn" onclick="pauseTimer()" class="btn-pause">
            <i data-lucide="pause" class="btn-icon"></i>
            <span>Pause</span>
        </button>
        <button id="resetBtn" onclick="resetTimer()" class="btn-reset">
            <i data-lucide="rotate-ccw" class="btn-icon"></i>
            <span>Reset</span>
        </button>
    </div>
    <div class="custom-time">
        <div class="custom-input-group">
            <label for="customFocus">Focus</label>
            <div class="input-with-suffix">
                <input type="number" id="customFocus" min="1" max="120" value="25">
                <span class="suffix">min</span>
            </div>
        </div>
        <div class="custom-input-group">
            <label for="customBreak">Break</label>
            <div class="input-with-suffix">
                <input type="number" id="customBreak" min="1" max="60" value="5">
                <span class="suffix">min</span>
            </div>
        </div>
        <button onclick="setCustomTime()" class="btn-set">
            <i data-lucide="check" class="btn-icon"></i>
            Set
        </button>
    </div>
    <div class="session-count">
        <i data-lucide="target" class="small-icon"></i>
        <span>Sessions today: <strong id="sessionCount">0</strong></span>
    </div>
    <div class="quote-box" id="quoteBox">
        <i data-lucide="quote" class="quote-icon"></i>
        <p id="quoteText">Start where you are. Use what you have. Do what you can.</p>
    </div>
</section>
```

### Task Checklist HTML
```html
<section class="checklist-section card">
    <div class="section-header">
        <i data-lucide="check-square" class="section-icon"></i>
        <h2>Task Checklist</h2>
    </div>
    <div class="task-input-row">
        <input type="text" id="taskInput" placeholder="Add a task..." onkeypress="if(event.key==='Enter') addTask()">
        <button onclick="addTask()" class="btn-add">
            <i data-lucide="plus" class="btn-icon"></i>
        </button>
    </div>
    <ul id="taskList" class="task-list"></ul>
    <button id="clearAllTasksBtn" class="clear-all-btn" onclick="clearAllTasks()" style="display:none;">
        <i data-lucide="trash-2" class="btn-icon"></i>
        Clear All
    </button>
</section>
```

### Quick Notes HTML
```html
<section class="notes-section card">
    <div class="section-header">
        <i data-lucide="sticky-note" class="section-icon"></i>
        <h2>Quick Notes</h2>
    </div>
    <div class="search-wrapper">
        <i data-lucide="search" class="search-icon"></i>
        <input type="text" id="noteSearch" placeholder="Search notes..." oninput="filterNotes()">
    </div>
    <div class="note-input-area">
        <input type="text" id="noteInput" placeholder="Write a note..." onkeypress="if(event.key==='Enter') addNote()">
        <select id="noteCategory">
            <option value="School">School</option>
            <option value="Personal">Personal</option>
            <option value="Ideas">Ideas</option>
        </select>
        <button onclick="addNote()" class="btn-add-note">
            <i data-lucide="plus" class="btn-icon"></i>
            Add
        </button>
    </div>
    <div id="notesContainer" class="notes-container"></div>
</section>
```

### Weekly Chart HTML
```html
<section class="weekly-section card">
    <div class="section-header">
        <i data-lucide="bar-chart-3" class="section-icon"></i>
        <h2>This Week</h2>
    </div>
    <div class="weekly-chart" id="weeklyChart"></div>
</section>
```

### Spotify Section HTML
```html
<section class="spotify-section card">
    <div class="section-header">
        <i data-lucide="music" class="section-icon"></i>
        <h2>Study Beats</h2>
    </div>
    <div class="spotify-input-row">
        <input type="text" id="spotifyInput" placeholder="Paste Spotify playlist link...">
        <button onclick="setSpotifyPlaylist()" class="btn-set">
            <i data-lucide="check" class="btn-icon"></i>
            Set
        </button>
    </div>
    <div id="spotifyEmbed">
        <iframe id="spotifyIframe" style="border-radius:10px"
            src="https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator"
            width="100%" height="152" frameBorder="0" allowfullscreen=""
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy">
        </iframe>
    </div>
</section>
```

### Session History HTML
```html
<section class="history-section card">
    <div class="history-content">
        <i data-lucide="award" class="history-icon"></i>
        <p id="historyText">Today you completed <strong>0</strong> focus sessions</p>
    </div>
</section>
```

### Dark Mode Toggle HTML
```html
<button id="darkModeBtn" class="dark-toggle" title="Toggle Dark Mode">
    <i data-lucide="moon" class="icon"></i>
</button>
```

### Edit Note Modal HTML
```html
<div class="modal-overlay" id="editModal">
    <div class="modal-content card">
        <div class="modal-header">
            <i data-lucide="edit-3" class="section-icon"></i>
            <h3>Edit Note</h3>
        </div>
        <textarea id="editNoteText" rows="4"></textarea>
        <select id="editNoteCategory">
            <option value="School">School</option>
            <option value="Personal">Personal</option>
            <option value="Ideas">Ideas</option>
        </select>
        <div class="modal-buttons">
            <button onclick="saveEditNote()" class="btn-save">
                <i data-lucide="check" class="btn-icon"></i>
                Save
            </button>
            <button class="cancel-btn" onclick="closeEditModal()">
                <i data-lucide="x" class="btn-icon"></i>
                Cancel
            </button>
        </div>
    </div>
</div>
```

### Full Page Layout Structure
```html
<body>
    <button id="darkModeBtn" class="dark-toggle">...</button>

    <header>
        <div class="logo">
            <i data-lucide="layers" class="logo-icon"></i>
            <h1>StudySync</h1>
        </div>
        <p class="subtitle">stay focused, get stuff done</p>
    </header>

    <main class="main-grid">
        <div class="left-col">
            <!-- Timer Section -->
            <!-- Task Checklist -->
            <!-- Weekly Chart -->
        </div>
        <div class="right-col">
            <!-- Quick Notes -->
        </div>
    </main>

    <div class="bottom-grid">
        <!-- Spotify -->
        <!-- Session History -->
    </div>

    <!-- Edit Modal (hidden by default) -->

    <script src="script.js"></script>
</body>
```

---

## CSS CHEAT SHEET - COMMON THINGS PROF MIGHT DELETE

### Bento Grid Layout
```css
.main-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    max-width: 960px;
    margin: 0 auto;
    align-items: start;
}

.bottom-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 12px;
    max-width: 960px;
    margin: 12px auto 0 auto;
}
```

### Card Style
```css
.card {
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 22px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
```

### Flexbox Row (inputs + button)
```css
.task-input-row {
    display: flex;
    gap: 8px;
}
.task-input-row input {
    flex: 1;
    padding: 9px 12px;
    border: 1px solid var(--border);
    border-radius: 8px;
    font-family: 'Inter', sans-serif;
    font-size: 0.82rem;
    background: var(--input-bg);
    color: var(--text);
}
```

### Button Styles
```css
/* Primary button (purple filled) */
.btn-start {
    background: var(--primary);  /* #6c5ce7 */
    color: white;
    border: none;
    border-radius: 8px;
    padding: 9px 18px;
    cursor: pointer;
    font-family: 'Inter', sans-serif;
}

/* Light button */
.btn-pause {
    background: var(--primary-light);  /* #ede9fe */
    color: var(--primary);
}

/* Outline button */
.btn-reset {
    background: var(--input-bg);
    color: var(--text-secondary);
    border: 1px solid var(--border);
}
```

### Dark Mode CSS Variables
```css
body.dark-mode {
    --bg: #0d0d15;
    --card-bg: #1a1a2e;
    --text: #f1f1f1;
    --text-secondary: #9ca3af;
    --border: #2a2a40;
    --input-bg: #141425;
}
```

### Note Card Colors
```css
.note-card.School { background: #ede9fe; border-left: 3px solid #c4b5fd; }
.note-card.Personal { background: #fef3c7; border-left: 3px solid #fbbf24; }
.note-card.Ideas { background: #d1fae5; border-left: 3px solid #6ee7b7; }
```

### Responsive (Mobile)
```css
@media (max-width: 768px) {
    .main-grid { grid-template-columns: 1fr; }
    .bottom-grid { grid-template-columns: 1fr; }
}
```

### Progress Bar
```css
.progress-bar-container {
    width: 100%;
    height: 4px;
    background: var(--border);
    border-radius: 2px;
    overflow: hidden;
}
.progress-bar {
    height: 100%;
    width: 0%;
    background: linear-gradient(90deg, #6c5ce7, #e84393);
    transition: width 1s linear;
}
```

### Search Input with Icon Inside
```css
.search-wrapper { position: relative; }
.search-wrapper .search-icon {
    position: absolute;
    left: 11px;
    top: 50%;
    transform: translateY(-50%);
}
#noteSearch {
    padding-left: 34px;  /* space for the icon */
}
```

---

## HTML PATTERNS TO REMEMBER

### Pattern: Input + Button Row
```html
<div class="some-input-row">
    <input type="text" id="someInput" placeholder="...">
    <button onclick="someFunction()">Action</button>
</div>
```

### Pattern: Section with Icon Header
```html
<section class="some-section card">
    <div class="section-header">
        <i data-lucide="icon-name" class="section-icon"></i>
        <h2>Section Title</h2>
    </div>
    <!-- content -->
</section>
```

### Pattern: Button with Icon
```html
<button onclick="doSomething()" class="btn-primary">
    <i data-lucide="icon-name" class="btn-icon"></i>
    <span>Button Text</span>
</button>
```

### Pattern: Select Dropdown
```html
<select id="someSelect">
    <option value="Option1">Option1</option>
    <option value="Option2">Option2</option>
</select>
```

### Pattern: Checkbox in List Item
```html
<li>
    <input type="checkbox" onchange="toggleTask(0)">
    <span>Task text here</span>
    <button class="delete-btn" onclick="deleteTask(0)">
        <i data-lucide="x" class="small-icon"></i>
    </button>
</li>
```

---

## LUCIDE ICON NAMES USED
```
timer, play, pause, rotate-ccw, check, target, quote
check-square, plus, trash-2, x
sticky-note, search, pencil, download
bar-chart-3, music, award, layers
moon, sun, keyboard, edit-3, flame
```
Use: `<i data-lucide="icon-name" class="section-icon"></i>`
After adding icons dynamically: call `lucide.createIcons();`

---

## KEY CONCEPTS YOUR PROF MIGHT TEST

### 1. localStorage (Saving Data)
```js
// SAVE data
localStorage.setItem('key', JSON.stringify(data));

// LOAD data
const data = JSON.parse(localStorage.getItem('key'));

// REMOVE data
localStorage.removeItem('key');
```

### 2. DOM Manipulation (Changing what's on screen)
```js
// Get element
document.getElementById('elementId')

// Change text
element.textContent = 'new text';
element.innerHTML = '<strong>bold</strong>';

// Create element
const div = document.createElement('div');
div.className = 'note-card';
div.innerHTML = `<p>Hello</p>`;
container.appendChild(div);

// Remove element
element.remove();
```

### 3. Event Listeners
```js
// Click
button.addEventListener('click', function() { ... });

// Keyboard
document.addEventListener('keydown', function(e) {
    if (e.code === 'Space') { ... }
});

// Inline in HTML
onkeypress="if(event.key==='Enter') addTask()"
onclick="addTask()"
onchange="toggleTask(0)"
oninput="filterNotes()"
```

### 4. setInterval / clearInterval (Timer)
```js
// Start repeating every 1 second
timerInterval = setInterval(function() {
    timeLeft--;
    // update display
}, 1000);

// Stop it
clearInterval(timerInterval);
```

### 5. Audio (Beep Sound)
```js
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const oscillator = audioCtx.createOscillator();
const gainNode = audioCtx.createGain();
oscillator.connect(gainNode);
gainNode.connect(audioCtx.destination);
oscillator.frequency.value = 660;
oscillator.type = 'sine';
gainNode.gain.value = 0.25;
oscillator.start();
setTimeout(function() { oscillator.stop(); audioCtx.close(); }, 800);
```

---

## FUNCTION-BY-FUNCTION BREAKDOWN (script.js)

### Timer Functions
| Function | What it does |
|----------|-------------|
| `startTimer()` | Starts the countdown, decrements `timeLeft` every second |
| `pauseTimer()` | Stops the interval (clearInterval) |
| `resetTimer()` | Stops interval + resets timeLeft to focusMinutes * 60 |
| `updateTimerDisplay()` | Converts seconds to MM:SS and updates the DOM |
| `updateProgressBar()` | Calculates percentage elapsed and sets bar width |
| `setCustomTime()` | Reads custom input values and calls resetTimer() |
| `playSound()` | Creates AudioContext oscillator beep |
| `showRandomQuote()` | Picks random index from quotes array, sets textContent |

### Session & Streak Functions
| Function | What it does |
|----------|-------------|
| `loadSessionHistory()` | Loads today's session count from localStorage |
| `saveSessionHistory()` | Saves current count with today's date |
| `updateSessionDisplay()` | Updates the DOM with session count |
| `loadStreak()` | Checks if streak is still valid |
| `updateStreak()` | Increments streak if consecutive day |

### Weekly Chart Functions
| Function | What it does |
|----------|-------------|
| `loadWeeklyHistory()` | Gets week data and renders chart |
| `saveWeeklyHistory()` | Adds +1 to today's count in localStorage |
| `getWeekData()` | Returns array of last 7 days with counts |
| `renderWeeklyChart(days)` | Creates bar divs for each day |

### Task Functions
| Function | What it does |
|----------|-------------|
| `loadTasks()` | Gets tasks array from localStorage |
| `saveTasks()` | Saves tasks array to localStorage |
| `addTask()` | Pushes new task object to array, re-renders |
| `toggleTask(index)` | Flips done boolean at index |
| `deleteTask(index)` | Splices task from array at index |
| `clearAllTasks()` | Sets tasks = [], saves, re-renders |
| `renderTasks()` | Loops tasks array, creates li elements |

### Note Functions
| Function | What it does |
|----------|-------------|
| `loadNotes()` | Gets notes array from localStorage |
| `saveNotes()` | Saves notes array to localStorage |
| `addNote()` | Pushes new note with text, category, timestamp |
| `deleteNote(index)` | Splices note at index |
| `editNote(index)` | Opens modal, fills in current values |
| `saveEditNote()` | Updates note at editingNoteIndex |
| `closeEditModal()` | Hides modal, resets editingNoteIndex |
| `filterNotes()` | Hides/shows cards based on search input |
| `renderNotes()` | Loops notes array, creates card elements |

### Other Functions
| Function | What it does |
|----------|-------------|
| `toggleDarkMode()` | Toggles 'dark-mode' class on body, saves to localStorage |
| `loadDarkMode()` | Checks localStorage, applies dark mode if saved |
| `setSpotifyPlaylist()` | Parses Spotify URL, sets iframe src, saves to localStorage |
| `loadSpotifyPlaylist()` | Loads saved Spotify URL from localStorage |
| `setupKeyboardShortcuts()` | Adds keydown listener for Space, R, D |
| `checkFirstVisit()` | Shows/hides shortcut hint based on localStorage |
| `dismissShortcuts()` | Hides the hint banner |

---

## COMMON THINGS PROF MIGHT DELETE + HOW TO FIX

### Scenario 1: Timer doesn't count down
**Missing:** The `setInterval` inside `startTimer()`
```js
timerInterval = setInterval(function() {
    timeLeft--;
    updateTimerDisplay();
    updateProgressBar();
    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        timerRunning = false;
        playSound();
        // handle switch between focus/break
    }
}, 1000);
```

### Scenario 2: Tasks don't save on refresh
**Missing:** `saveTasks()` call or the localStorage line
```js
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}
```
Make sure `saveTasks()` is called inside `addTask()`, `deleteTask()`, `toggleTask()`, `clearAllTasks()`

### Scenario 3: Notes don't render
**Missing:** The `renderNotes()` function body
```js
function renderNotes() {
    const container = document.getElementById('notesContainer');
    container.innerHTML = '';
    notes.forEach(function(note, index) {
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
    lucide.createIcons();
}
```

### Scenario 4: Dark mode toggle doesn't work
**Missing:** The toggle logic
```js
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
```

### Scenario 5: Timer display shows NaN or wrong format
**Missing:** `updateTimerDisplay()` function
```js
function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const display = String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
    document.getElementById('timerDisplay').textContent = display;
}
```

### Scenario 6: Checkbox doesn't mark task as done
**Missing:** `toggleTask()` function
```js
function toggleTask(index) {
    tasks[index].done = !tasks[index].done;
    saveTasks();
    renderTasks();
}
```

### Scenario 7: Search/filter notes doesn't work
**Missing:** `filterNotes()` function
```js
function filterNotes() {
    const searchTerm = document.getElementById('noteSearch').value.toLowerCase();
    const container = document.getElementById('notesContainer');
    const cards = container.querySelectorAll('.note-card');
    cards.forEach(function(card) {
        const text = card.querySelector('.note-text').textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}
```

### Scenario 8: Session counter doesn't increment
**Missing:** The increment + save in startTimer's completion block
```js
sessionCount++;
saveSessionHistory();
updateSessionDisplay();
```

### Scenario 9: Weekly chart doesn't show bars
**Missing:** `renderWeeklyChart()` function
```js
function renderWeeklyChart(days) {
    const container = document.getElementById('weeklyChart');
    container.innerHTML = '';
    const maxCount = Math.max(...days.map(d => d.count), 1);
    days.forEach(function(day) {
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
```

### Scenario 10: Drag and drop doesn't reorder
**Missing:** `handleDrop()` function
```js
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
```

---

## IMPORTANT VARIABLE NAMES TO REMEMBER
```
focusMinutes = 25 (default focus duration)
breakMinutes = 5 (default break duration)
timeLeft = seconds remaining
totalTime = total seconds for progress bar calc
timerRunning = boolean, is timer active
timerInterval = the setInterval reference
onBreak = boolean, are we on break
sessionCount = number of sessions today
tasks = array of {text, done}
notes = array of {text, category, timestamp}
editingNoteIndex = which note is being edited
quotes = array of 10 strings
```

## HTML IDs TO REMEMBER
```
timerDisplay, timerLabel, progressBar
sessionCount, historyText
taskInput, taskList, clearAllTasksBtn
noteInput, noteSearch, noteCategory, notesContainer
darkModeBtn
customFocus, customBreak
weeklyChart
spotifyIframe, spotifyInput
editModal, editNoteText, editNoteCategory
quoteText, shortcutsHint
```

---

## QUICK TIPS FOR THE EXAM
1. If something doesn't show up → check if `render___()` function is being called
2. If data disappears on refresh → check `localStorage.setItem` and `JSON.stringify`
3. If timer doesn't work → check `setInterval` and `clearInterval`
4. If buttons don't work → check `onclick` attributes match function names exactly
5. If icons disappear → make sure `lucide.createIcons()` is called after DOM changes
6. Always check: is the function DEFINED + is it being CALLED somewhere?
