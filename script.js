const heading = document.getElementById('main-heading');

const startButton = document.getElementById('start-button');
const commenceStudyButton = document.getElementById('commence-study-button');
const stopButton = document.getElementById('stop-button');

const timerLabel = document.getElementById('timer-label');
const timer = document.getElementById('timer');
const timerValue = document.getElementById('timer-value');

const catStandby = document.getElementById('standby-cat');
const catTyping = document.getElementById('typing-cat');

const setup = document.getElementById('setup');

const breakLen = 1;
const breakFreq = document.getElementById('break-freq-selector');

let timerLoop = null; 
let timerDuration = 0; 

function handleClickStart() {
    catStandby.classList.toggle('hidden', false); 
    timerLabel.classList.toggle('hidden', false);
    timer.classList.toggle('hidden', false);
    timerValue.classList.toggle('hidden', false);

    startButton.classList.toggle('hidden', true); 
    setup.classList.toggle('hidden', false);

    heading.textContent = 'setup';
}

function handleCommenceStudy() {
    
    heading.textContent = 'studying...';
    
    if (timerLoop !== null) return; 

    catStandby.classList.toggle('hidden', true);
    catTyping.classList.toggle('hidden', false);
    setup.classList.toggle('hidden', true);
    stopButton.classList.toggle('hidden', false);

    timerLoop = setInterval(() => {

        // Every 1000 ms, increase timer duration
        timerDuration++;

        // Get current time as ints
        const hours = Math.floor(timerDuration / 3600);
        const minutes = Math.floor((timerDuration % 3600) / 60);
        const seconds = timerDuration % 60;

        // Convert to strings
        const displayHours = String(hours).padStart(2, '0');
        const displayMinutes = String(minutes).padStart(2, '0');
        const displaySeconds = String(seconds).padStart(2, '0');

        // Update timer value
        timerValue.textContent = `${displayHours}:${displayMinutes}:${displaySeconds}`;

        // Get chosen break frequency (as an int)
        const frequencyMinutes = parseInt(breakFreq.value, 10) || 25; 
        
        // Convert to seconds
        const frequencySeconds = frequencyMinutes * 60;

        // Trigger break if current duration is a multiple of target seconds
        if (timerDuration > 0 && timerDuration % frequencySeconds === 0) {
            startBreak();
        }
    }, 1000);
}

function handleEndStudy() {
    heading.textContent = 'hello!';

    // reset timer
    clearInterval(timerLoop);
    timerLoop = null; 
    timerDuration = 0; 
    timerValue.textContent = "00:00:00";

    catTyping.classList.toggle('hidden', true);
    timerLabel.classList.toggle('hidden', true);
    timer.classList.toggle('hidden', true);
    timerValue.classList.toggle('hidden', true);

    stopButton.classList.toggle('hidden', true);
    startButton.classList.toggle('hidden', false);
}

function startBreak() {
    heading.textContent = 'break time!';

    clearInterval(timerLoop); 
    timerLoop = null;

    catTyping.classList.toggle('hidden', true);
    catStandby.classList.toggle('hidden', false);
    
    alert("Time for a break!"); 
}

startButton.addEventListener('click', handleClickStart);
commenceStudyButton.addEventListener('click', handleCommenceStudy);
stopButton.addEventListener('click', handleEndStudy);
