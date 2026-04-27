// player.js

let workoutData = null;
let currentSequence = [];
let currentStepIndex = 0;
let timerInterval = null;
let isPaused = false;

// DOM Elements
const gifImg = document.getElementById('exercise-gif');
const nameText = document.getElementById('ex-name');
const descText = document.getElementById('ex-desc');
const timerText = document.getElementById('timer-text');
const timerBar = document.getElementById('timer-bar');
const restOverlay = document.getElementById('rest-overlay');
const statusText = document.getElementById('session-status');
const catText = document.getElementById('ex-category');

// Timer Circle math
const radius = 54;
const circumference = 2 * Math.PI * radius;

async function initPlayer() {
    try {
        const response = await fetch('data.json');
        workoutData = await response.json();

        // Parse URL Parameters
        const urlParams = new URLSearchParams(window.location.search);
        const type = urlParams.get('type');
        const id = urlParams.get('id');

        if (type === 'set') {
            document.getElementById('page-title').textContent = workoutData.full_set.name;
            currentSequence = workoutData.full_set.sequence;
        } else if (type === 'single' && id) {
            // Setup single exercise view
            const ex = workoutData.exercises.find(e => e.id === id);
            if(ex) {
                document.getElementById('page-title').textContent = "Technique Focus";
                currentSequence = [{id: ex.id, workTime: Infinity}]; // Run indefinitely for viewing
                catText.textContent = "Viewing Focus:";
            }
        }

        startSequence();

    } catch (error) {
        console.error('Error starting session:', error);
    }
}

function startSequence() {
    currentStepIndex = 0;
    runStep();
}

function runStep() {
    if (currentStepIndex >= currentSequence.length) {
        // Workout Complete
        nameText.textContent = "DONE!";
        descText.textContent = "Great session, Master.";
        gifImg.src = ""; // Clear GIF
        statusText.textContent = "Complete";
        clearInterval(timerInterval);
        return;
    }

    const stepData = currentSequence[currentStepIndex];
    const isRest = stepData.id === 'rest';

    if (isRest) {
        // Show Rest state
        restOverlay.style.opacity = '1';
        nameText.textContent = "REST";
        descText.textContent = "Next technique coming up...";
        catText.textContent = "Currently:";
        gifImg.style.filter = 'blur(5px)'; // Extra style for rest
        startTimer(stepData.restTime, true);
    } else {
        // Show Exercise state
        restOverlay.style.opacity = '0';
        gifImg.style.filter = 'none';
        
        // Find actual exercise details
        const exDetails = workoutData.exercises.find(e => e.id === stepData.id);
        nameText.textContent = exDetails.name;
        descText.textContent = exDetails.description;
        gifImg.src = exDetails.gifUrl || 'https://via.placeholder.com/600x400/000000/555555?text=GIF+Demo';
        catText.textContent = "Round:";

        // Infinite view case
        if (stepData.workTime === Infinity) {
            startTimer(null, false); // No time limit
            timerText.textContent = "∞";
            timerBar.style.strokeDashoffset = 0;
        } else {
            startTimer(stepData.workTime, false);
        }
    }

    // Update session progress status
    if (stepData.workTime !== Infinity) {
        const totalRounds = currentSequence.filter(s => s.id !== 'rest').length;
        // Count rounds up to current index
        const currentRound = currentSequence.slice(0, currentStepIndex + 1).filter(s => s.id !== 'rest').length;
        statusText.textContent = `Round ${currentRound} / ${totalRounds}`;
    }
}

function startTimer(duration, isRestStep) {
    clearInterval(timerInterval);
    
    if (duration === null) return; // For infinite views

    let timeLeft = duration;
    updateTimerDisplay(timeLeft, duration);

    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay(timeLeft, duration);

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            currentStepIndex++;
            runStep(); // Move to next step
        }
    }, 1000);
}

function updateTimerDisplay(time, total) {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    timerText.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    // Update SVG progress bar
    const offset = circumference - (time / total) * circumference;
    timerBar.style.strokeDashoffset = offset;
}

initPlayer();
