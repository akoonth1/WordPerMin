
document.body.style.backgroundColor = "#231d1d";

async function fetchData() {
  try {
    const response = await fetch("data.json");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching data:", error);
    return null;
  }
}

function getAllTexts(data) {
  if (!data) return [];
  return [...(data.easy || []), ...(data.medium || []), ...(data.hard || [])];
}

function pickRandom(arr) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

fetchData().then((data) => {
  // Wire difficulty buttons to start rounds using categories from data.json
  const promptEl = document.getElementById('prompt');
  const btnEasy = document.getElementById('btn-easy');
  const btnMedium = document.getElementById('btn-medium');
  const btnHard = document.getElementById('btn-hard');

  let currentHandler = null;
  let spans = [];
  let typed = '';
  let currentCharIndex = 0;
  let statusP = null;
  let timerP = null;
  let timerTimeoutId = null;
  let timerIntervalId = null;
  let startTime = null;

  function clearPrompt() {
    promptEl.innerHTML = '';
    spans = [];
    typed = '';
    currentCharIndex = 0;
    if (statusP) statusP.textContent = `Index: ${currentCharIndex}`;
    if (currentHandler) {
      document.removeEventListener('keydown', currentHandler);
      currentHandler = null;
    }
    // clear timers
    if (timerTimeoutId) {
      clearTimeout(timerTimeoutId);
      timerTimeoutId = null;
    }
    if (timerIntervalId) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
    }
    if (timerP) timerP.textContent = `Time: 60s`;
  }

  function createStatus() {
    if (!statusP) {
      statusP = document.createElement('p');
      statusP.style.color = '#f0f0f0';
      statusP.style.fontSize = '18px';
      statusP.style.textAlign = 'center';
      statusP.style.marginTop = '20px';
      document.body.appendChild(statusP);
    }
    statusP.textContent = `Index: ${currentCharIndex}`;
    if (!timerP) {
      timerP = document.createElement('p');
      timerP.style.color = '#f0f0f0';
      timerP.style.fontSize = '18px';
      timerP.style.textAlign = 'center';
      timerP.style.marginTop = '4px';
      document.body.appendChild(timerP);
    }
    timerP.textContent = `Time: 60s`;
  }

  function startRound(category) {
    clearPrompt();
    createStatus();

    const pool = data[category];
    if (!pool || pool.length === 0) {
      promptEl.textContent = 'No texts available for this difficulty.';
      return;
    }

    const item = pickRandom(pool) || { text: 'No text available' };
    const targetText = item.text;
    const textArray = [...targetText];

    // render spans
    for (let i = 0; i < targetText.length; i++) {
      const span = document.createElement('span');
      span.textContent = targetText[i];
      span.style.color = '#bfbfbf';
      spans.push(span);
      promptEl.appendChild(span);
    }

    function updateFromTyped() {
      for (let i = 0; i < spans.length; i++) {
        if (typed[i] === undefined) {
          spans[i].style.color = '#bfbfbf';
        } else if (typed[i] === targetText[i]) {
          spans[i].style.color = 'green';
        } else {
          spans[i].style.color = 'red';
        }
      }

      currentCharIndex = typed.length;
      statusP.textContent = `Index: ${currentCharIndex}`;

      if (currentCharIndex >= textArray.length) {
        console.log('Test completed!');
        finishRound();
      }
    }

    function handleKeydown(event) {
      const key = event.key;
      if (key.length === 1) {
        typed += key;
        updateFromTyped();
      } else if (key === 'Backspace') {
        event.preventDefault();
        typed = typed.slice(0, -1);
        updateFromTyped();
      }
    }

    // start 60s timer using setTimeout and update countdown with setInterval
    startTime = Date.now();
    const DURATION_MS = 60_000;

    function updateCountdown() {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, DURATION_MS - elapsed);
      const secs = Math.ceil(remaining / 1000);
      if (timerP) timerP.textContent = `Time: ${secs}s`;
    }

    // ensure any previous handlers are removed
    if (currentHandler) {
      document.removeEventListener('keydown', currentHandler);
      currentHandler = null;
    }

    currentHandler = handleKeydown;
    document.addEventListener('keydown', currentHandler);

    timerIntervalId = setInterval(updateCountdown, 250);
    timerTimeoutId = setTimeout(() => {
      // time's up
      finishRound();
    }, DURATION_MS);

    // initial countdown update
    updateCountdown();

    function finishRound() {
      // stop listening to keys
      if (currentHandler) {
        document.removeEventListener('keydown', currentHandler);
        currentHandler = null;
      }
      // clear timers
      if (timerIntervalId) {
        clearInterval(timerIntervalId);
        timerIntervalId = null;
      }
      if (timerTimeoutId) {
        clearTimeout(timerTimeoutId);
        timerTimeoutId = null;
      }
      // final countdown
      if (timerP) timerP.textContent = `Time: 0s`;
      // optional: show results
      console.log('Round finished. Correct:', correctChars, 'Incorrect:', incorrectChars);
    }
  }

  // wire buttons
  btnEasy.addEventListener('click', () => startRound('easy'));
  btnMedium.addEventListener('click', () => startRound('medium'));
  btnHard.addEventListener('click', () => startRound('hard'));

  // start default
  startRound('easy');


});



