// =============================================
// STUDYSYNC - SCRIPT.JS
// Full feature implementation:
// timer, tasks, notes, weekly chart, spotify,
// session history, keyboard shortcuts. All with
// localStorage persistence.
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
let dragSrcIndex = null;

// localStorage keys (namespaced to avoid collisions)
const LS = {
    tasks: 'studysync_tasks',
    notes: 'studysync_notes',
    focus: 'studysync_focus',
    break: 'studysync_break',
    sessions: 'studysync_sessions',   // { 'YYYY-MM-DD': count }
    spotify: 'studysync_spotify',
    hint: 'studysync_hint_dismissed',
    sound: 'studysync_sound'          // 'beep' | 'chime' | 'off'
};

let timerSound = 'beep';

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
    loadSettings();
    loadSound();
    loadTasks();
    loadNotes();
    loadSpotify();
    loadHint();

    showRandomQuote();
    updateTimerDisplay();
    updateProgressBar();
    renderTasks();
    renderNotes();
    renderWeeklyChart();
    updateSessionCountDisplay();
    updateHistoryDisplay();
    updateStreakDisplay();

    setupKeyboardShortcuts();

    // randomize initial priority selection
    const prioEl = document.getElementById('taskPriority');
    if (prioEl) prioEl.value = randomPriority();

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
// SECTION 4: TIMER
// =============================================================

function loadSettings() {
    const f = parseInt(localStorage.getItem(LS.focus), 10);
    const b = parseInt(localStorage.getItem(LS.break), 10);
    if (!isNaN(f) && f > 0) focusMinutes = f;
    if (!isNaN(b) && b > 0) breakMinutes = b;

    timeLeft = focusMinutes * 60;
    totalTime = focusMinutes * 60;

    const cf = document.getElementById('customFocus');
    const cb = document.getElementById('customBreak');
    if (cf) cf.value = focusMinutes;
    if (cb) cb.value = breakMinutes;
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const display = String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
    document.getElementById('timerDisplay').textContent = display;

    // keep the tab title in sync so users see progress while multitasking
    document.title = display + (onBreak ? ' · Break' : ' · Focus') + ' — StudySync';

    const label = document.getElementById('timerLabel');
    if (label) label.textContent = onBreak ? 'Break Time' : 'Focus Time';
}

function updateProgressBar() {
    const bar = document.getElementById('progressBar');
    if (!bar) return;
    const elapsed = totalTime - timeLeft;
    const pct = totalTime > 0 ? (elapsed / totalTime) * 100 : 0;
    bar.style.width = pct + '%';
}

function toggleTimer() {
    if (timerRunning) {
        pauseTimer();
        var btn = document.getElementById('timerToggleBtn');
        if (btn) {
            btn.innerHTML = '<i data-lucide="play" class="btn-icon" aria-hidden="true"></i><span>Start</span>';
            btn.setAttribute('aria-label', 'Start timer');
            btn.className = 'btn-start';
        }
        lucide.createIcons();
    } else {
        startTimer();
        var btn = document.getElementById('timerToggleBtn');
        if (btn) {
            btn.innerHTML = '<i data-lucide="pause" class="btn-icon" aria-hidden="true"></i><span>Pause</span>';
            btn.setAttribute('aria-label', 'Pause timer');
            btn.className = 'btn-pause';
        }
        lucide.createIcons();
    }
}

function startTimer() {
    if (timerRunning) return;
    timerRunning = true;
    const bar = document.getElementById('progressBar');
    if (bar) bar.classList.add('running');

    timerInterval = setInterval(function () {
        if (timeLeft > 0) {
            timeLeft--;
            updateTimerDisplay();
            updateProgressBar();
        } else {
            handleTimerComplete();
        }
    }, 1000);
}

function pauseTimer() {
    timerRunning = false;
    clearInterval(timerInterval);
    timerInterval = null;
    const bar = document.getElementById('progressBar');
    if (bar) bar.classList.remove('running');
}

function resetTimer() {
    pauseTimer();
    onBreak = false;
    timeLeft = focusMinutes * 60;
    totalTime = focusMinutes * 60;
    updateTimerDisplay();
    updateProgressBar();
    var toggleBtn = document.getElementById('timerToggleBtn');
    if (toggleBtn) {
        toggleBtn.innerHTML = '<i data-lucide="play" class="btn-icon" aria-hidden="true"></i><span>Start</span>';
        toggleBtn.setAttribute('aria-label', 'Start timer');
        toggleBtn.className = 'btn-start';
        lucide.createIcons();
    }
}

function handleTimerComplete() {
    pauseTimer();
    notifyTimerDone();

    if (!onBreak) {
        sessionCount++;
        updateSessionCountDisplay();
        recordSession();
        renderWeeklyChart();
        updateHistoryDisplay();
        updateStreakDisplay();
        showToast('Focus session done — take a break!', 'success', 'check-circle');

        onBreak = true;
        timeLeft = breakMinutes * 60;
        totalTime = breakMinutes * 60;
    } else {
        showToast('Break over — back to focus!', 'info', 'zap');
        onBreak = false;
        timeLeft = focusMinutes * 60;
        totalTime = focusMinutes * 60;
    }

    // toggle break-mode colour on the timer display
    const disp = document.getElementById('timerDisplay');
    if (disp) {
        if (onBreak) { disp.classList.add('break-mode'); }
        else         { disp.classList.remove('break-mode'); }
    }

    updateTimerDisplay();
    updateProgressBar();
    startTimer();
    var toggleBtn = document.getElementById('timerToggleBtn');
    if (toggleBtn) {
        toggleBtn.innerHTML = '<i data-lucide="pause" class="btn-icon" aria-hidden="true"></i><span>Pause</span>';
        toggleBtn.setAttribute('aria-label', 'Pause timer');
        toggleBtn.className = 'btn-pause';
        lucide.createIcons();
    }
}

function loadSound() {
    const saved = localStorage.getItem(LS.sound);
    if (saved === 'beep' || saved === 'chime' || saved === 'off') {
        timerSound = saved;
    }
    const sel = document.getElementById('soundSelect');
    if (sel) sel.value = timerSound;
}

function setSound() {
    const sel = document.getElementById('soundSelect');
    if (!sel) return;
    timerSound = sel.value;
    localStorage.setItem(LS.sound, timerSound);
    // give instant feedback so the user hears their choice
    playSound(timerSound);
}

function playSound(kind) {
    if (kind === 'off') return;
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();

        if (kind === 'chime') {
            // three ascending notes for a gentle chime
            const freqs = [523.25, 659.25, 783.99]; // C5, E5, G5
            freqs.forEach(function (f, i) {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.value = f;
                const start = ctx.currentTime + i * 0.18;
                gain.gain.setValueAtTime(0.0001, start);
                gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.4);
                osc.start(start);
                osc.stop(start + 0.4);
            });
        } else {
            // default single beep
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sine';
            osc.frequency.value = 880;
            gain.gain.setValueAtTime(0.15, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
            osc.start();
            osc.stop(ctx.currentTime + 0.6);
        }
    } catch (e) {
        // audio not available, ignore
    }
}

function notifyTimerDone() {
    const msg = onBreak ? 'Break over — back to focus!' : 'Focus session done — take a break!';

    playSound(timerSound);

    // browser notification if permitted
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('StudySync', { body: msg });
    }
}

function setCustomTime() {
    const cf = parseInt(document.getElementById('customFocus').value, 10);
    const cb = parseInt(document.getElementById('customBreak').value, 10);

    if (isNaN(cf) || cf < 1 || cf > 120) {
        alert('Focus time must be between 1 and 120 minutes.');
        return;
    }
    if (isNaN(cb) || cb < 1 || cb > 60) {
        alert('Break time must be between 1 and 60 minutes.');
        return;
    }

    focusMinutes = cf;
    breakMinutes = cb;
    localStorage.setItem(LS.focus, focusMinutes);
    localStorage.setItem(LS.break, breakMinutes);

    // request notification permission on first meaningful interaction
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }

    resetTimer();
}

function updateSessionCountDisplay() {
    const el = document.getElementById('sessionCount');
    if (el) el.textContent = sessionCount;
}


// =============================================================
// SECTION 5: QUOTE
// =============================================================

function showRandomQuote() {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    document.getElementById('quoteText').textContent = quotes[randomIndex];
}


// =============================================================
// SECTION 6: TASKS
// =============================================================

function loadTasks() {
    try {
        const raw = localStorage.getItem(LS.tasks);
        tasks = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(tasks)) tasks = [];
    } catch (e) {
        tasks = [];
    }
}

function saveTasks() {
    localStorage.setItem(LS.tasks, JSON.stringify(tasks));
}

function randomPriority() {
    const priorities = ['hard', 'medium', 'easy'];
    return priorities[Math.floor(Math.random() * priorities.length)];
}

function addTask() {
    const input = document.getElementById('taskInput');
    const prioEl = document.getElementById('taskPriority');
    const dueEl = document.getElementById('taskDue');
    const text = input.value.trim();
    if (!text) {
        shakeEl(input);
        return;
    }

    tasks.push({
        text: text,
        done: false,
        priority: prioEl ? prioEl.value : 'medium',
        due: dueEl && dueEl.value ? dueEl.value : ''
    });
    saveTasks();
    input.value = '';
    if (dueEl) dueEl.value = '';
    if (prioEl) prioEl.value = randomPriority();
    renderTasks();
    document.getElementById('taskInput').focus();
    showToast('Task added!', 'success', 'check');
}

// difficulty rank for sorting: hard first
const PRIORITY_RANK = { hard: 0, medium: 1, easy: 2 };

function sortTasks() {
    // stable-ish sort: incomplete before done, then priority, then due date
    tasks.sort(function (a, b) {
        if (a.done !== b.done) return a.done ? 1 : -1;
        const pa = PRIORITY_RANK[a.priority] != null ? PRIORITY_RANK[a.priority] : 1;
        const pb = PRIORITY_RANK[b.priority] != null ? PRIORITY_RANK[b.priority] : 1;
        if (pa !== pb) return pa - pb;
        if (a.due && b.due) return a.due.localeCompare(b.due);
        if (a.due) return -1;
        if (b.due) return 1;
        return 0;
    });
}

function toggleTask(index) {
    if (!tasks[index]) return;
    tasks[index].done = !tasks[index].done;
    saveTasks();
    renderTasks();
    // brief "just-done" bounce on the newly toggled item
    const list = document.getElementById('taskList');
    const items = list.querySelectorAll('li');
    if (items[index]) {
        items[index].classList.add('just-done');
        setTimeout(function () { items[index].classList.remove('just-done'); }, 420);
    }
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

function clearAllTasks() {
    if (tasks.length === 0) return;
    showClearConfirm();
}

function showClearConfirm() {
    const div = document.getElementById('clearConfirm');
    if (div) div.classList.remove('hidden');
}

function dueLabel(due) {
    // returns { text, overdue } for a YYYY-MM-DD string
    const today = dateKey(new Date());
    const d = new Date(due + 'T00:00:00');
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const diffDays = Math.round((d - now) / 86400000);

    let text;
    if (due === today) text = 'Today';
    else if (diffDays === 1) text = 'Tomorrow';
    else if (diffDays === -1) text = 'Yesterday';
    else text = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

    return { text: text, overdue: diffDays < 0 };
}

function renderTasks() {
    const list = document.getElementById('taskList');
    const clearBtn = document.getElementById('clearAllTasksBtn');
    list.innerHTML = '';

    sortTasks();

    var taskBadge = document.getElementById('taskCountBadge');
    if (taskBadge) taskBadge.textContent = tasks.length + (tasks.length === 1 ? ' task' : ' tasks');
    var doneCount = tasks.filter(function(t) { return t.done; }).length;
    var progressLabel = document.getElementById('taskProgressLabel');
    if (progressLabel) progressLabel.textContent = tasks.length > 0 ? doneCount + ' / ' + tasks.length + ' done' : '';

    tasks.forEach(function (task, index) {
        const li = document.createElement('li');
        li.className = task.done ? 'done' : '';
        li.setAttribute('draggable', 'true');
        li.dataset.index = index;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.done;
        checkbox.addEventListener('change', function () { toggleTask(index); });

        // difficulty dot
        const prio = task.priority || 'medium';
        const dot = document.createElement('span');
        dot.className = 'priority-dot priority-' + prio;
        dot.title = prio.charAt(0).toUpperCase() + prio.slice(1) + ' difficulty';

        const span = document.createElement('span');
        span.textContent = task.text;
        span.style.flex = '1';

        // due date badge
        if (task.due) {
            const info = dueLabel(task.due);
            const badge = document.createElement('span');
            badge.className = 'due-badge' + (info.overdue && !task.done ? ' overdue' : '');
            badge.textContent = info.text;
            span.appendChild(document.createTextNode(' '));
            span.appendChild(badge);
        }

        const delBtn = document.createElement('button');
        delBtn.className = 'delete-btn';
        delBtn.title = 'Delete task';
        delBtn.setAttribute('aria-label', 'Delete task');
        delBtn.innerHTML = '<i data-lucide="x" class="small-icon"></i>';
        delBtn.addEventListener('click', function () { deleteTask(index); });

        // drag-and-drop reordering
        li.addEventListener('dragstart', function () {
            dragSrcIndex = index;
            li.classList.add('dragging');
        });
        li.addEventListener('dragend', function () {
            li.classList.remove('dragging');
        });
        li.addEventListener('dragover', function (e) { e.preventDefault(); });
        li.addEventListener('drop', function (e) {
            e.preventDefault();
            reorderTasks(dragSrcIndex, index);
        });

        li.appendChild(checkbox);
        li.appendChild(dot);
        li.appendChild(span);
        li.appendChild(delBtn);
        list.appendChild(li);
    });

    if (clearBtn) clearBtn.style.display = tasks.length > 0 ? 'inline-flex' : 'none';
    if (tasks.length === 0) hideClearConfirm();
    lucide.createIcons();
}

function reorderTasks(from, to) {
    if (from === null || to === null || from === to) return;
    const moved = tasks.splice(from, 1)[0];
    tasks.splice(to, 0, moved);
    dragSrcIndex = null;
    saveTasks();
    renderTasks();
}


// =============================================================
// SECTION 7: NOTES
// =============================================================

function loadNotes() {
    try {
        const raw = localStorage.getItem(LS.notes);
        notes = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(notes)) notes = [];
    } catch (e) {
        notes = [];
    }
}

function saveNotes() {
    localStorage.setItem(LS.notes, JSON.stringify(notes));
}

function addNote() {
    const input = document.getElementById('noteInput');
    const category = document.getElementById('noteCategory').value;
    const text = input.value.trim();
    if (!text) {
        shakeEl(input);
        return;
    }

    notes.unshift({
        text: text,
        category: category,
        timestamp: Date.now(),
        pinned: false
    });
    saveNotes();
    input.value = '';
    renderNotes();
    showToast('Note added!', 'success', 'sticky-note');
}

function togglePin(index) {
    if (!notes[index]) return;
    notes[index].pinned = !notes[index].pinned;
    saveNotes();
    renderNotes();
}

function deleteNote(index) {
    notes.splice(index, 1);
    saveNotes();
    renderNotes();
}

function editNote(index) {
    if (!notes[index]) return;
    editingNoteIndex = index;
    document.getElementById('editNoteText').value = notes[index].text;
    document.getElementById('editNoteCategory').value = notes[index].category;
    document.getElementById('editModal').classList.add('active');
}

function saveEditNote() {
    if (editingNoteIndex === null || !notes[editingNoteIndex]) {
        closeEditModal();
        return;
    }
    const text = document.getElementById('editNoteText').value.trim();
    const category = document.getElementById('editNoteCategory').value;
    if (!text) {
        shakeEl(document.getElementById('editNoteText'));
        return;
    }
    notes[editingNoteIndex].text = text;
    notes[editingNoteIndex].category = category;
    saveNotes();
    closeEditModal();
    renderNotes();
    showToast('Note saved!', 'success', 'check-circle');
}

function closeEditModal() {
    editingNoteIndex = null;
    document.getElementById('editModal').classList.remove('active');
}

function filterNotes() {
    renderNotes();
}

function formatTimestamp(ts) {
    const d = new Date(ts);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) +
        ' · ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function renderNotes() {
    const container = document.getElementById('notesContainer');
    const searchEl = document.getElementById('noteSearch');
    const query = searchEl ? searchEl.value.trim().toLowerCase() : '';
    container.innerHTML = '';

    let anyShown = false;

    // build display order: pinned first, keeping original indices for actions
    const order = notes.map(function (_, i) { return i; });
    order.sort(function (a, b) {
        const pa = notes[a].pinned ? 0 : 1;
        const pb = notes[b].pinned ? 0 : 1;
        return pa - pb;
    });

    order.forEach(function (index) {
        const note = notes[index];
        if (query && note.text.toLowerCase().indexOf(query) === -1) return;
        anyShown = true;

        const card = document.createElement('div');
        card.className = 'note-card ' + note.category + (note.pinned ? ' pinned' : '');

        const tag = document.createElement('div');
        tag.className = 'note-category-tag';
        tag.textContent = note.category;

        const time = document.createElement('div');
        time.className = 'note-timestamp';
        time.textContent = note.timestamp ? formatTimestamp(note.timestamp) : '';

        const textEl = document.createElement('div');
        textEl.className = 'note-text';
        textEl.textContent = note.text;

        const actions = document.createElement('div');
        actions.className = 'note-actions';

        const pinBtn = document.createElement('button');
        pinBtn.title = note.pinned ? 'Unpin note' : 'Pin note';
        pinBtn.setAttribute('aria-label', pinBtn.title);
        if (note.pinned) pinBtn.classList.add('active');
        pinBtn.innerHTML = '<i data-lucide="pin" class="small-icon"></i>';
        pinBtn.addEventListener('click', function () { togglePin(index); });

        const editBtn = document.createElement('button');
        editBtn.title = 'Edit note';
        editBtn.setAttribute('aria-label', 'Edit note');
        editBtn.innerHTML = '<i data-lucide="edit-3" class="small-icon"></i>';
        editBtn.addEventListener('click', function () { editNote(index); });

        const delBtn = document.createElement('button');
        delBtn.title = 'Delete note';
        delBtn.setAttribute('aria-label', 'Delete note');
        delBtn.innerHTML = '<i data-lucide="trash-2" class="small-icon"></i>';
        delBtn.addEventListener('click', function () { deleteNote(index); });

        actions.appendChild(pinBtn);
        actions.appendChild(editBtn);
        actions.appendChild(delBtn);

        card.appendChild(tag);
        card.appendChild(time);
        card.appendChild(textEl);
        card.appendChild(actions);
        container.appendChild(card);
    });

    if (!anyShown) {
        const empty = document.createElement('div');
        empty.style.gridColumn = '1 / -1';
        empty.style.textAlign = 'center';
        empty.style.padding = '24px 8px';
        empty.style.color = 'var(--text-secondary)';
        empty.style.fontSize = '0.8rem';
        empty.textContent = query
            ? 'No notes match your search.'
            : 'No notes yet. Write your first one above.';
        container.appendChild(empty);
    }

    lucide.createIcons();
}

function exportNotes() {
    if (notes.length === 0) {
        alert('No notes to export.');
        return;
    }
    let out = 'StudySync Notes\n===============\n\n';
    notes.forEach(function (note) {
        const stamp = note.timestamp ? formatTimestamp(note.timestamp) : '';
        out += '[' + note.category + '] ' + stamp + '\n' + note.text + '\n\n';
    });

    const blob = new Blob([out], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'studysync-notes.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function triggerImport() {
    const fileInput = document.getElementById('importFile');
    if (fileInput) fileInput.click();
}

function importNotes(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        const text = e.target.result;
        const imported = parseNotesFile(text);
        if (imported.length === 0) {
            alert('No notes found in that file.');
        } else {
            // newest imported notes go on top
            notes = imported.concat(notes);
            saveNotes();
            renderNotes();
            alert('Imported ' + imported.length + ' note' + (imported.length === 1 ? '' : 's') + '.');
        }
        event.target.value = ''; // allow re-importing the same file
    };
    reader.readAsText(file);
}

function parseNotesFile(text) {
    // parses the format produced by exportNotes():
    // [Category] Mon 5 · 09:30 AM
    // note body...
    // (blank line separates entries)
    const validCats = { School: true, Personal: true, Ideas: true };
    const lines = text.split(/\r?\n/);
    const result = [];
    let i = 0;

    // skip the header block if present
    if (lines[0] && lines[0].indexOf('StudySync Notes') !== -1) {
        i = 2; // header + underline
    }

    while (i < lines.length) {
        const line = lines[i];
        const headerMatch = line && line.match(/^\[([^\]]+)\]/);
        if (headerMatch) {
            const cat = validCats[headerMatch[1]] ? headerMatch[1] : 'Personal';
            // collect body lines until a blank line or next header
            const body = [];
            i++;
            while (i < lines.length && lines[i].trim() !== '' && !/^\[[^\]]+\]/.test(lines[i])) {
                body.push(lines[i]);
                i++;
            }
            const bodyText = body.join('\n').trim();
            if (bodyText) {
                result.push({
                    text: bodyText,
                    category: cat,
                    timestamp: Date.now(),
                    pinned: false
                });
            }
        } else {
            i++;
        }
    }
    return result;
}


// =============================================================
// SECTION 8: WEEKLY CHART & SESSION HISTORY
// =============================================================

function dateKey(d) {
    // local YYYY-MM-DD
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
}

function getSessions() {
    try {
        const raw = localStorage.getItem(LS.sessions);
        const obj = raw ? JSON.parse(raw) : {};
        return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) {
        return {};
    }
}

function recordSession() {
    const sessions = getSessions();
    const key = dateKey(new Date());
    sessions[key] = (sessions[key] || 0) + 1;
    localStorage.setItem(LS.sessions, JSON.stringify(sessions));
}

function loadTodaySessionCount() {
    const sessions = getSessions();
    return sessions[dateKey(new Date())] || 0;
}

function renderWeeklyChart() {
    const chart = document.getElementById('weeklyChart');
    if (!chart) return;

    const sessions = getSessions();
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const days = [];
    const today = new Date();

    // last 7 days ending today
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        days.push({
            key: dateKey(d),
            label: dayLabels[d.getDay()],
            count: sessions[dateKey(d)] || 0,
            isToday: i === 0
        });
    }

    const maxCount = Math.max(1, ...days.map(function (d) { return d.count; }));

    chart.innerHTML = '';
    days.forEach(function (d) {
        const wrap = document.createElement('div');
        wrap.className = 'weekly-bar';

        const count = document.createElement('div');
        count.className = 'bar-count';
        count.textContent = d.count;

        const bar = document.createElement('div');
        bar.className = 'bar' + (d.isToday ? ' today' : '');
        const heightPct = (d.count / maxCount) * 100;
        bar.style.height = Math.max(4, heightPct * 0.7) + 'px';
        bar.title = d.count + ' session' + (d.count === 1 ? '' : 's');

        const label = document.createElement('div');
        label.className = 'day-label';
        label.textContent = d.label;

        wrap.appendChild(count);
        wrap.appendChild(bar);
        wrap.appendChild(label);
        chart.appendChild(wrap);
    });
}

function updateHistoryDisplay() {
    const el = document.getElementById('historyTotal');
    if (!el) return;
    const sessions = getSessions();
    let total = 0;
    for (const k in sessions) {
        if (Object.prototype.hasOwnProperty.call(sessions, k)) total += sessions[k];
    }
    el.textContent = total;

    const todayEl = document.getElementById('historyToday');
    if (todayEl) todayEl.textContent = loadTodaySessionCount();
}

function computeStreak() {
    // consecutive days (ending today or yesterday) that have >= 1 session
    const sessions = getSessions();
    let streak = 0;
    const d = new Date();

    // if today has no sessions yet, the streak can still count up to yesterday
    if (!sessions[dateKey(d)]) {
        d.setDate(d.getDate() - 1);
    }
    while (sessions[dateKey(d)] && sessions[dateKey(d)] > 0) {
        streak++;
        d.setDate(d.getDate() - 1);
    }
    return streak;
}

function updateStreakDisplay() {
    const el = document.getElementById('streakCount');
    if (!el) return;
    const streak = computeStreak();
    el.textContent = streak;
    const label = document.getElementById('streakLabel');
    if (label) label.textContent = streak === 1 ? 'day streak' : 'day streak';
}


// =============================================================
// SECTION 9: SPOTIFY
// =============================================================

function loadSpotify() {
    const saved = localStorage.getItem(LS.spotify);
    if (saved) {
        embedSpotify(saved);
        const input = document.getElementById('spotifyInput');
        if (input) input.value = saved;
    }
}

function setSpotifyPlaylist() {
    const input = document.getElementById('spotifyInput');
    if (!input) return;
    const link = input.value.trim();
    if (!link) return;

    const embedUrl = parseSpotifyLink(link);
    if (!embedUrl) {
        showToast('Please paste a valid Spotify playlist, album, or track link.', 'error', 'alert-circle');
        return;
    }
    localStorage.setItem(LS.spotify, link);
    embedSpotify(link);
}

function parseSpotifyLink(link) {
    // accepts: https://open.spotify.com/playlist/ID, /album/ID, /track/ID
    // also accepts an already-embed URL
    try {
        const url = new URL(link);
        if (url.hostname.indexOf('spotify.com') === -1) return null;

        let path = url.pathname;
        // strip locale prefix like /intl-en/
        path = path.replace(/^\/intl-[a-z]+\//, '/');

        const match = path.match(/\/(playlist|album|track|episode|show)\/([A-Za-z0-9]+)/);
        if (!match) return null;

        return 'https://open.spotify.com/embed/' + match[1] + '/' + match[2];
    } catch (e) {
        return null;
    }
}

function embedSpotify(link) {
    const container = document.getElementById('spotifyPlayer');
    if (!container) return;
    const embedUrl = parseSpotifyLink(link);
    if (!embedUrl) return;

    container.innerHTML =
        '<iframe title="Spotify player" src="' + embedUrl + '" ' +
        'width="100%" height="352" frameborder="0" ' +
        'allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" ' +
        'loading="lazy"></iframe>';
}


// =============================================================
// SECTION 10: SHORTCUTS HINT + KEYBOARD SHORTCUTS
// =============================================================

function loadHint() {
    const hint = document.getElementById('shortcutsHint');
    if (!hint) return;
    if (localStorage.getItem(LS.hint) === 'yes') {
        hint.classList.add('hidden');
    }
}

function dismissHint() {
    const hint = document.getElementById('shortcutsHint');
    if (hint) hint.classList.add('hidden');
    localStorage.setItem(LS.hint, 'yes');
}

function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function (e) {
        // Escape always closes the modal
        if (e.key === 'Escape') {
            closeEditModal();
            return;
        }

        // don't trigger shortcuts while typing in an input/textarea/select
        const tag = (e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

        if (e.key === ' ') {
            // spacebar toggles the timer
            e.preventDefault();
            toggleTimer();
        } else if (e.key.toLowerCase() === 'r') {
            resetTimer();
        } else if (e.key.toLowerCase() === 'd') {
            toggleDarkMode();
        }
    });
}


// =============================================================
// SECTION 11: QoL — TOAST · RIPPLE · SHAKE · COUNT-UP
// =============================================================

// ── Toast notification ──────────────────────────────────────
function showToast(message, type, icon) {
    type = type || 'info';
    icon = icon || (type === 'success' ? 'check-circle' : type === 'error' ? 'alert-circle' : 'info');
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.innerHTML = '<i data-lucide="' + icon + '" style="width:14px;height:14px;flex-shrink:0;stroke-width:2;"></i>'
        + '<span>' + message + '</span>';
    container.appendChild(toast);
    lucide.createIcons({ nodes: [toast] });

    setTimeout(function () {
        toast.classList.add('fade-out');
        setTimeout(function () {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 280);
    }, 2800);
}

// ── Ripple on any button with overflow:hidden ────────────────
document.addEventListener('click', function (e) {
    const btn = e.target.closest('button');
    if (!btn) return;

    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width  = size + 'px';
    ripple.style.height = size + 'px';
    ripple.style.left   = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top    = (e.clientY - rect.top  - size / 2) + 'px';
    btn.appendChild(ripple);
    setTimeout(function () { ripple.remove(); }, 580);
});

// ── Shake helper (empty input feedback) ─────────────────────
function shakeEl(el) {
    if (!el) return;
    el.classList.remove('shake');
    // force reflow so re-adding the class triggers the animation
    void el.offsetWidth;
    el.classList.add('shake');
    setTimeout(function () { el.classList.remove('shake'); }, 400);
}

// ── Animated count-up for history stat numbers ───────────────
function animateCount(el, target) {
    if (!el) return;
    const start = parseInt(el.textContent, 10) || 0;
    if (start === target) return;
    const duration = 600;
    const startTime = performance.now();
    function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // ease-out
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(start + (target - start) * eased);
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

// Override updateHistoryDisplay to use count-up animation
var _origUpdateHistoryDisplay = updateHistoryDisplay;
updateHistoryDisplay = function () {
    const sessions = getSessions();
    let total = 0;
    for (var k in sessions) {
        if (Object.prototype.hasOwnProperty.call(sessions, k)) total += sessions[k];
    }
    const todayCount = loadTodaySessionCount();

    const todayEl = document.getElementById('historyToday');
    const totalEl = document.getElementById('historyTotal');
    animateCount(todayEl, todayCount);
    animateCount(totalEl, total);
};


// =============================================================
// SECTION 12: CLEAR CONFIRM UI + NOTE CHAR COUNT
// =============================================================

function hideClearConfirm() {
    const div = document.getElementById('clearConfirm');
    if (div) div.classList.add('hidden');
}

function confirmClearTasks() {
    tasks = [];
    saveTasks();
    renderTasks();
    hideClearConfirm();
}

// Note character counter
(function () {
    var noteInput = document.getElementById('noteInput');
    var charCount = document.getElementById('noteCharCount');
    if (!noteInput || !charCount) return;
    var MAX = 200;
    noteInput.addEventListener('input', function () {
        var len = noteInput.value.length;
        charCount.textContent = len + ' / ' + MAX;
        charCount.style.color = len > MAX ? 'var(--accent2)' : '';
        if (noteInput.value.length > MAX) {
            noteInput.value = noteInput.value.slice(0, MAX);
            charCount.textContent = MAX + ' / ' + MAX;
        }
    });
}());
