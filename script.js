// DOM ELEMENTS

const windowTitle = document.getElementById('window-title');
const homeHeading = document.getElementById('home-heading'); 
const statusMessage = document.getElementById('status-message');
const setupContainer = document.getElementById('setup');

const startButton = document.getElementById('start-button');
const goButton = document.getElementById('go-button');
const stopButton = document.getElementById('stop-button');
const homeButton = document.getElementById('home-button'); 

const catStandby = document.getElementById('standby-cat');
const catTyping = document.getElementById('typing-cat');
const catHappy = document.getElementById('happy-cat');

const breakLen = document.getElementById('break-len-selector');
const breakFreq = document.getElementById('break-freq-selector');
const studyTimerLabel = document.getElementById('study-timer-label');
const studyTimerBox = document.getElementById('study-timer');
const studyTimerValue = document.getElementById('study-timer-value');

// STATE MACHINE LOGIC

const stateMachine = {
  initial: 'HOME',
  states: {
    HOME:        { NEXT: 'SETUP' },
    SETUP:       { NEXT: 'START_STUDY' },
    START_STUDY: { BREAK: 'START_BREAK', NEXT: 'END_STUDY' },
    START_BREAK: { NEXT: 'START_STUDY' },
    END_STUDY:   { GO_HOME: 'HOME' } 
  }
};

let currentState = stateMachine.initial;

const stateEffects = {
  HOME: renderHome,
  SETUP: renderSetup,
  START_STUDY: renderStudy,
  START_BREAK: renderBreak,
  END_STUDY: renderEndStudy
};

function send(event) {
  const nextState = stateMachine.states[currentState][event];

  if (nextState) {
    currentState = nextState;
    if (stateEffects[currentState]) {
      stateEffects[currentState]();
    }
  }
}

// TIMER VARIABLES

let timerLoop = null; 
let timerDuration = 0; 

let breakTimerLoop = null; 
let breakTimerDuration = 0; 

// TIMER HELPERS
function clearActiveIntervals() {
  if (timerLoop !== null) {
    clearInterval(timerLoop);
    timerLoop = null;
  }
  if (breakTimerLoop !== null) {
    clearInterval(breakTimerLoop);
    breakTimerLoop = null;
  }
}

// FUNCTIONS TO RENDER EACH PAGE

function renderHome() {
  clearActiveIntervals();
  windowTitle.textContent = greeting();

  catHappy.classList.toggle('hidden', true);
  catStandby.classList.toggle('hidden', false);
  studyTimerLabel.classList.toggle('hidden', true);
  studyTimerBox.classList.toggle('hidden', true);
  studyTimerValue.classList.toggle('hidden', true);
  startButton.classList.toggle('hidden', false); 
  statusMessage.classList.toggle('hidden', true); 
  homeHeading.classList.toggle('hidden', false);
  homeButton.classList.toggle('hidden', true);

  timerDuration = 0; 
  breakTimerDuration = 0; 
  studyTimerValue.textContent = "00:00:00";
}

function renderSetup() {
  windowTitle.textContent = "setup";
  studyTimerLabel.textContent = "TIME ELAPSED"; 

  studyTimerLabel.classList.toggle('hidden', false);
  studyTimerBox.classList.toggle('hidden', false);
  studyTimerValue.classList.toggle('hidden', false);
  startButton.classList.toggle('hidden', true); 
  setupContainer.classList.toggle('hidden', false);
  homeHeading.classList.toggle('hidden', true);
}

function renderStudy() {
  windowTitle.textContent = "studying...";
  studyTimerLabel.textContent = "TIME ELAPSED"; 
  stopButton.textContent = "END STUDY";
  
  catStandby.classList.toggle('hidden', true);
  catTyping.classList.toggle('hidden', false);
  setupContainer.classList.toggle('hidden', true);
  stopButton.classList.toggle('hidden', false);
  statusMessage.classList.toggle('hidden', true);

  // STUDY TIMER LOOP

  if (timerLoop !== null) return; 

  timerLoop = setInterval(() => {
    timerDuration++;

    const hours = Math.floor(timerDuration / 3600);
    const minutes = Math.floor((timerDuration % 3600) / 60);
    const seconds = timerDuration % 60;

    studyTimerValue.textContent = 
      `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const frequencyMinutes = parseInt(breakFreq.value, 10) || 25; 
    const frequencySeconds = frequencyMinutes * 60;

    if (timerDuration > 0 && timerDuration % frequencySeconds === 0) {
        notifyBreakStart(breakLen);
        send('BREAK');
    }
  }, 1000);
}

function renderBreak() {
  windowTitle.textContent = "time for a break!";
  studyTimerLabel.textContent = "TIMER PAUSED";
  stopButton.textContent = "END BREAK";

  catTyping.classList.toggle('hidden', true);
  catStandby.classList.toggle('hidden', false);
  statusMessage.classList.toggle('hidden', false);

  // PAUSE STUDY TIMER

  if (timerLoop !== null) {
    clearInterval(timerLoop); 
    timerLoop = null;
  }

  // BREAK TIMER LOOP

  if (breakTimerLoop !== null) return; 

  breakTimerDuration = 0; 

  breakTimerLoop = setInterval(() => {
    breakTimerDuration++;
    
    const lengthMinutes = parseInt(breakLen.value, 10) || 5;
    const lengthSeconds = lengthMinutes * 60;
    const remainingSeconds = lengthSeconds - breakTimerDuration;
    
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;

    statusMessage.textContent = `You have ${mins}:${String(secs).padStart(2, '0')} remaining :]`;
    
    if (breakTimerDuration >= lengthSeconds) {
        clearActiveIntervals();
        notifyBreakEnd();
        send('NEXT');
    }
  }, 1000);
}

function renderEndStudy() {
  windowTitle.textContent = "great work!";

  clearActiveIntervals(); 

  catTyping.classList.toggle('hidden', true);
  catHappy.classList.toggle('hidden', false);
  stopButton.classList.toggle('hidden', true);
  statusMessage.classList.toggle('hidden', false);
  homeButton.classList.toggle('hidden', false); 

  const hours = Math.floor(timerDuration / 3600);
  const minutes = Math.floor((timerDuration % 3600) / 60);
  const seconds = timerDuration % 60;

  statusMessage.textContent = `You studied for a total of ${hours} hrs ${minutes} mins and ${seconds} secs!`;
}       

// GET APPROPRIATE GREETING

function greeting() {
  const hours = new Date().getHours();
  if (hours >= 17) return "good evening!";
  if (hours >= 12) return "good afternoon!";
  return "good morning!";
}

// PLAY SOUND ON BUTTON CLICK

const clickSound = new Audio('audio/mouse-click.mp3'); 

function playClick() {
  clickSound.currentTime = 0;
  clickSound.play().catch(err => console.log("Audio play blocked by browser:", err));
}

// TRANSITION STATES ON BUTTON CLICK

startButton.addEventListener('click', () => { playClick(); send('NEXT'); });
goButton.addEventListener('click', () => { playClick(); send('NEXT'); });
stopButton.addEventListener('click', () => { playClick(); send('NEXT'); });
homeButton.addEventListener('click', () => { playClick(); send('GO_HOME'); });

// BREAK NOTIFICATIONS

function notifyBreakStart(breakLen) {
  const lengthMinutes = parseInt(breakLen.value, 10) || 5; 

  const notification = new Notification('Study Timer', {
    title: 'Break started',
    body: `Time for a ${lengthMinutes} min break!`,
    icon: 'images/icon.png'
    });
}

function notifyBreakEnd() {
  const notification = new Notification('Study Timer', {
    title: 'Break ended',
    body: 'Time to lock in! Your break is over.',
    icon: 'images/icon.png' 
  });
}

// CLOSE BUTTON FUNCTIONALITY

const closeBtn = document.getElementById('close-window-btn');

closeBtn.addEventListener('click', () => {
  // Define our shutdown logic
  function terminateApp() {
    if (window.require) {
      const { ipcRenderer } = window.require('electron');
      ipcRenderer.send('close-me');
    } else {
      window.close(); 
    }
  }

  clickSound.currentTime = 0;

  clickSound.onended = () => {
    terminateApp();
  };

  clickSound.play().catch(err => {
    console.log("Audio play blocked or failed:", err);
    terminateApp();
  });

  setTimeout(terminateApp, 300);
});

renderHome();