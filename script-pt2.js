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
let gameStarted = false;

//////////////////////////////////////////////////
// USER ACTIVATION FIX
//////////////////////////////////////////////////

document.addEventListener("click", startExperience, { once: true });

function startExperience() {
    if (gameStarted) return;
    gameStarted = true;

    music.play();

    // ensure voices are loaded
    speechSynthesis.getVoices();

    playDialogue(introLines);
}

//////////////////////////////////////////////////
// TTS (more robotic & stable)
//////////////////////////////////////////////////

speechSynthesis.onvoiceschanged = () => {
    const voices = speechSynthesis.getVoices();
    console.log("Available voices:");
    voices.forEach(v => {
        console.log(v.name, "-", v.lang);
    });
};


function speak(text) {
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.rate = 0.82;
    utterance.pitch = 0.35;
    utterance.volume = 1;

    const voices = speechSynthesis.getVoices();

    // Priority list (most robotic first)
    const preferredVoices = [
        "Microsoft Helena",
        "Microsoft Sabina",
        "Microsoft Laura",
        "Google español"
    ];

    let selectedVoice = null;

    for (let name of preferredVoices) {
        selectedVoice = voices.find(v => v.name.includes(name));
        if (selectedVoice) break;
    }

    // Fallback: any Spanish voice
    if (!selectedVoice) {
        selectedVoice = voices.find(v => v.lang.startsWith("es"));
    }

    if (selectedVoice) {
        utterance.voice = selectedVoice;
    }

    speechSynthesis.speak(utterance);
    return utterance;
}


//////////////////////////////////////////////////
// TEXT
//////////////////////////////////////////////////

function showText(text) {
    dialogue.style.opacity = "0";
    dialogue.textContent = text;

    setTimeout(() => {
        dialogue.style.opacity = "1";
    }, 50);
}

//////////////////////////////////////////////////
// AUDIO
//////////////////////////////////////////////////

function playSound(src) {
    const s = new Audio(src);
    s.currentTime = 0;
    s.play();
}

//////////////////////////////////////////////////
// SIMON GAME
//////////////////////////////////////////////////

function startSimon() {
    dialogue.style.display = "none";
    simon.style.display = "grid";
    waveText.style.opacity = "1";
    nextWave();
}

function nextWave() {
    waveText.textContent = "ONDA " + wave;
    waveText.style.color = "white";

    sequence = [];
    playerIndex = 0;
    impossibleMode = false;

    let length = wave + 2;

    for (let i = 0; i < length; i++) {
        sequence.push(Math.floor(Math.random() * 4));
    }

    playSequence();
}

function playSequence() {
    playing = true;
    let i = 0;

    let speed = 700 - wave * 120;
    if (speed < 180) speed = 180;

    if (wave === 5) {
        impossibleMode = true;
        speed = 70; // brutally fast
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

//////////////////////////////////////////////////
// PLAYER INPUT
//////////////////////////////////////////////////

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

//////////////////////////////////////////////////
// FAIL
//////////////////////////////////////////////////

function fail() {

    const errorAudio = new Audio(beepError);
    errorAudio.play();

    buttons.forEach(btn => btn.disabled = true);

    document.body.style.backgroundColor = "#400";

    setTimeout(() => {
        document.body.style.backgroundColor = "#000";
    }, 120);

    errorAudio.onended = () => {
        document.body.style.transition = "opacity 0.8s ease";
        document.body.style.opacity = "0";

        setTimeout(() => {
            location.reload();
        }, 800);
    };
}

//////////////////////////////////////////////////
// IMPOSSIBLE PHASE
//////////////////////////////////////////////////

function startImpossiblePhase() {
    waveText.textContent = "ONDA 5";
    waveText.style.color = "red";

    surviveTimer = setTimeout(() => {
        win();
    }, 20000); // 20 seconds like you intended
}

//////////////////////////////////////////////////
// WIN
//////////////////////////////////////////////////

function win() {
    simon.style.display = "none";
    waveText.style.opacity = "0";
    dialogue.style.display = "block";

    showText("ENTENDISTE.");
    speak("Entendiste.");
}

//////////////////////////////////////////////////
// INTRO DIALOGUE
//////////////////////////////////////////////////

const introLines = [
    "Has llegado demasiado lejos.",
    "Escucha con atención.",
    "Esto no es un juego.",
    "La paciencia es la clave."
];

function playDialogue(lines, index = 0) {

    if (index >= lines.length) {
        setTimeout(startSimon, 1500);
        return;
    }

    const text = lines[index];

    showText(text);
    const utter = speak(text);

    utter.onend = () => {
        setTimeout(() => {
            playDialogue(lines, index + 1);
        }, 800);
    };
}
