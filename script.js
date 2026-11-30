// Selects the HTML elements that the JavaScript will control.
const testWrapper = document.querySelector('.test-wrapper');
const testArea = document.querySelector('#test-area');
const originElement = document.querySelector('#origin-text p');
const resetButton = document.querySelector('#reset');
const theTimer = document.querySelector('.timer');
const wpmElement = document.querySelector('#wpm');
const errorsElement = document.querySelector('#errors');
const scoreList = document.querySelector('#score-list');

// Store several paragraphs so the test can radnomly display different text.
const paragraphs = [
    'The quick brown fox jumps over the lazy dog.',
    'Learning to type quickly takes practice, patience, and consistent effort.',
    'JavaScript makes webpages interactive by responding to events from users.',
    'A clear goal and a little daily practice can improve your typing speed.',
    'Good code is readable, organized, and easy for another person to understand.'
];

// These variables keep track of the timer and the user's typing performance.
let timer;
let timerRunning = false;
let startTime = 0;
let elapsedMilliseconds = 0;
let errorCount = 0;
let lastErrorPosition = -1;

//Add a leading zero to numbers less than 10 for consistent formatting.
function leadingZero(number) {
    return number < 10 ? `0${number}` : number;
}

// COnverts milliseconds into minutes, seconds, and hundredths.
function formatTime(milliseconds) {
    const hundredths = Math.floor(milliseconds / 10) % 100;
    const seconds = Math.floor(milliseconds / 1000) % 60;
    const minutes = Math.floor(milliseconds / 60000);

    return `${leadingZero(minutes)}:${leadingZero(seconds)}:${leadingZero(hundredths)}`;
}

//Update the timer display and recalculate the WPM while the user types.
function updateTimer() {
    elapsedMilliseconds = Date.now() - startTime;
    theTimer.textContent = formatTime(elapsedMilliseconds);
    updateWpm();
}

// Start the timer only once when the user begins typing.
function startTimer() {
    if (timerRunning) {
        return;
    }

    timerRunning = true;
    startTime = Date.now() - elapsedMilliseconds;
    timer = setInterval(updateTimer, 10);
}

// Stops the timer when the typing test is complete.
function stopTimer() {
    clearInterval(timer);
    timerRunning = false;
    updateTimer();
}

// Chooses a random paragraph from the list, ensuring it is different from the current one.
function chooseParagraph() {
    const currentText = originElement.textContent;

    const availableParagraphs = paragraphs.filter(
        paragraph => paragraph !== currentText
    );

    return availableParagraphs[
        Math.floor(Math.random() * availableParagraphs.length)
    ];
}

// Calculates the words per minute (WPM)
function updateWpm() {
    const seconds = elapsedMilliseconds / 1000;
    const charactersTyped = testArea.value.length;

    const wpm = seconds > 0
        ? (charactersTyped / 5) / (seconds / 60)
        : 0;

    wpmElement.textContent = Number.isFinite(wpm)
        ? Math.round(wpm)
        : 0;
}

//Checks the users typing, updates the border color, and counts errors.
function checkInput() {
    //Starts the timer as soon as the user types the first character.
    if (testArea.value.length > 0) {
        startTimer();
    }

    const typedText = testArea.value;
    const originalText = originElement.textContent;
    // Compare the users input with the same-length portion of original text.
    const typedPrefix = originalText.substring(0, typedText.length);
    const isCorrectSoFar = typedText === typedPrefix;

    // Red means user made mistake.
    if (!isCorrectSoFar) {
        testWrapper.style.borderColor = '#d9534f';

        //Find the position of the first incorrect character.
        const mismatchPosition = [...typedText].findIndex(
            (character, index) => character !== originalText[index]
        );

        if (mismatchPosition !== lastErrorPosition) {
            errorCount++;
            lastErrorPosition = mismatchPosition;
            errorsElement.textContent = errorCount;
        }
    //Blue means the users typing is correct so far.    
    } else if (typedText.length > 0) {
        testWrapper.style.borderColor = '#337ab7';
        lastErrorPosition = -1;
    //Gray is used when the text area is empty.
    } else {
        testWrapper.style.borderColor = 'grey';
    }

    // Update the WPM diaplay after every input.
    updateWpm();

    // If typed text matches exactly, stop the timer, show green, and save the score.
    if (typedText === originalText) {
        stopTimer();
        testWrapper.style.borderColor = '#3c9a5f';

        saveScore(Number(wpmElement.textContent));
    }
}

//Save the completed score in the browser's localStorage.
function saveScore(score) {
    //Retrieve previously save scores, or start with an empty array.
    const savedScores = JSON.parse(
        localStorage.getItem('typingScores') || '[]'
    );

    //Add the newest score to the list.
    savedScores.push({
        score: score,
        time: elapsedMilliseconds
    });

    // Sort the scores from high to low and only top three.
    savedScores.sort((first, second) => {
        return second.score - first.score;
    });

    localStorage.setItem(
        'typingScores',
        JSON.stringify(savedScores.slice(0, 3))
    );

    //Refresh the score list on the webpage.
    displayScores();
}

//Display saved scores in Top Three Scores section.
function displayScores() {
    // Read the scores from localStorage.
    const savedScores = JSON.parse(
        localStorage.getItem('typingScores') || '[]'
    );

    //Clear the current list before displaying updated scores.
    scoreList.innerHTML = '';

    if (savedScores.length === 0) {
        scoreList.innerHTML = '<li>No scores yet.</li>';
        return;
    }

    savedScores.forEach(entry => {
        const scoreItem = document.createElement('li');

        scoreItem.textContent =
            `${entry.score} WPM (${formatTime(entry.time)})`;

        scoreList.appendChild(scoreItem);
    });
}

// Reset the typing test and prepare a new random paragraph.
function resetTest() {
    stopTimer();

    //Reset all performance values.
    elapsedMilliseconds = 0;
    errorCount = 0;
    lastErrorPosition = -1;

    //Clear the user's input and choose new text.
    testArea.value = '';
    originElement.textContent = chooseParagraph();

    //Reset the visible displays.
    theTimer.textContent = '00:00:00';
    wpmElement.textContent = '0';
    errorsElement.textContent = '0';

    //Return the border to its original gray color.
    testWrapper.style.borderColor = 'grey';

    testArea.focus();
}

//Run checkInput whenever the user types.
testArea.addEventListener('input', checkInput);
// Reset the test when the Start Over button is clicked.
resetButton.addEventListener('click', resetTest);

//Load a random paragraph and any saved scores when the page opens.
originElement.textContent = chooseParagraph();
displayScores();
