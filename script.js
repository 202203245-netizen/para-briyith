
const screens = [...document.querySelectorAll(".screen")];

const phrases = [
    "Eres esa persona que hace que los días tengan algo especial, incluso sin darse cuenta.",
    "Tu forma de ser tiene una manera única de quedarse en mis pensamientos.",
    "No hacen falta grandes momentos; a veces basta una palabra tuya para alegrarme el día.",
    "Gracias por existir, por ser tú y por hacer más bonito cada momento."
];

let phraseIndex = 0;

// CAMBIAR ENTRE PANTALLAS
function showScreen(id) {
    screens.forEach(screen => {
        screen.classList.toggle("active", screen.id === id);
    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// COMENZAR LA SORPRESA
document.getElementById("begin").addEventListener("click", () => {
    showScreen("story");
});

// MOSTRAR LAS FRASES
document.getElementById("nextLine").addEventListener("click", () => {
    phraseIndex++;

    if (phraseIndex < phrases.length) {
        const text = document.getElementById("storyText");

        text.style.opacity = 0;

        setTimeout(() => {
            text.textContent = phrases[phraseIndex];
            text.style.opacity = 1;
        }, 250);

    } else {
        showScreen("letter");
    }
});

// ABRIR LA PREGUNTA FINAL
document.getElementById("finalButton").addEventListener("click", () => {
    showScreen("final");
});

// RESPUESTA A LA PREGUNTA
document.getElementById("yesButton").addEventListener("click", () => {
    document.getElementById("answer").classList.add("show");
    burstWords();
});

// VOLVER A COMENZAR
document.getElementById("restart").addEventListener("click", () => {
    phraseIndex = 0;

    document.getElementById("storyText").textContent = phrases[0];

    document.getElementById("answer").classList.remove("show");

    showScreen("intro");
});

// PALABRAS QUE FLOTAN
const words = [
    "TE QUIERO",
    "BRIYITH",
    "ERES ESPECIAL",
    "♡",
    "TE ELEGIRÍA"
];

function makeFloatWord() {
    const el = document.createElement("span");

    el.className = "float-word";

    el.textContent = words[
        Math.floor(Math.random() * words.length)
    ];

    el.style.left = `${Math.random() * 90 + 3}%`;

    el.style.animationDuration =
        `${9 + Math.random() * 8}s`;

    el.style.fontSize =
        `${.65 + Math.random() * .55}rem`;

    document.querySelector(".floating-words").appendChild(el);

    setTimeout(() => {
        el.remove();
    }, 18000);
}

// GENERAR PALABRAS AUTOMÁTICAMENTE
setInterval(makeFloatWord, 1150);

// PEQUEÑA LLUVIA DE PALABRAS AL RESPONDER
function burstWords() {
    for (let i = 0; i < 22; i++) {
        setTimeout(makeFloatWord, i * 90);
    }
}
