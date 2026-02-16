const dialogue = document.getElementById("dialogue");
const simon = document.getElementById("simon");
const buttons = document.querySelectorAll(".simon-btn");
const waveText = document.getElementById("waveText");

const music = new Audio("sfx/musicpt2.mp3");
music.loop = true;
music.volume = 0.4;

const beepMachine = "sfx/beepmachine.mp3";
const beepPlayer = "sfx/beepplayer.mp3";
const beepError = "sfx/beeperror.mp3";

let wave = 1;
let sequence = [];
let playerIndex = 0;
let playing = false;
let impossibleMode = false;
let surviveTimer = null;

document.addEventListener("click", () => {
    music.play();
}, { once: true });

function speak(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.rate = 0.9;
    utterance.pitch = 0.7;
    speechSynthesis.speak(utterance);
    return utterance;
}

function typeText(text, callback) {
    let i = 0;
    dialogue.textContent = "";
    const interval = setInterval(() => {
        dialogue.textContent += text[i];
        i++;
        if (i >= text.length) {
            clearInterval(interval);
            if (callback) callback();
        }
    }, 40);
}

function playSound(src) {
    const s = new Audio(src);
    s.play();
}

function startSimon() {
    dialogue.style.display = "none";
    simon.style.display = "grid";
    waveText.style.opacity = "1";
    nextWave();
}

function nextWave() {
    waveText.textContent = "ONDA " + wave;
    sequence = [];
    playerIndex = 0;

    let length = wave + 2;

    for (let i = 0; i < length; i++) {
        sequence.push(Math.floor(Math.random() * 4));
    }

    playSequence();
}

function playSequence() {
    playing = true;
    let i = 0;

    let speed = 700 - wave * 100;
    if (speed < 200) speed = 200;

    if (wave === 5) {
        impossibleMode = true;
        speed = 80; // extremely fast
    }

    const interval = setInterval(() => {
        const id = sequence[i];
        const btn = buttons[id];

        btn.classList.add("active");
        playSound(beepMachine);

        setTimeout(() => btn.classList.remove("active"), speed / 2);

        i++;
        if (i >= sequence.length) {
            clearInterval(interval);
            playing = false;

            if (wave === 5) {
                startImpossiblePhase();
            }
        }
    }, speed);
}

buttons.forEach(btn => {
    btn.addEventListener("click", () => {
        if (playing) return;

        const id = parseInt(btn.dataset.id);
        playSound(beepPlayer);

        if (impossibleMode) {
            fail();
            return;
        }

        if (id === sequence[playerIndex]) {
            playerIndex++;
            if (playerIndex >= sequence.length) {
                wave++;
                if (wave > 5) return;
                setTimeout(nextWave, 800);
            }
        } else {
            fail();
        }
    });
});

function fail() {
    playSound(beepError);
    wave = 1;
    impossibleMode = false;
    setTimeout(nextWave, 1000);
}

function startImpossiblePhase() {
    waveText.textContent = "ONDA 5";
    waveText.style.color = "red";

    surviveTimer = setTimeout(() => {
        win();
    }, 20000);
}

function win() {
    simon.style.display = "none";
    waveText.style.opacity = "0";
    dialogue.style.display = "block";
    dialogue.textContent = "ENTENDISTE.";
    speak("Entendiste.");
}

// Initial TTS + text
const introText = "Has llegado demasiado lejos. Escucha con atención.";

typeText(introText, () => {
    const utter = speak(introText);
    utter.onend = () => {
        setTimeout(startSimon, 1500);
    };
});
