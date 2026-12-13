// Cambia aquí el nombre y los textos.
const CONFIG = {
    recipient: "Nicolita",
    message: "Hay personas que hacen más bonitos hasta los días más simples.",
    modalTitle: "Estos tulipanes son para ti",
    sparks: [
        "Tu chispa ilumina hasta los días grises.",
        "Eres valiente, incluso cuando no lo notas.",
        "Que nada apague esa luz tan tuya.",
        "Admiro mucho tu esfuerzo en todo lo que haces.",
        "Eres increible, no digas que no vales la pena.",
        "Confío que te irá bien en tus informes.",
        "Apuesto que pronto serás senior o especialista.",
        "Siempre hay un motivo para sonreír.",
        "Ya me quede sin mensajes :(, se me ocurrirán después, ahora reinicia"
    ]
};

const $ = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const random = (min, max) => min + Math.random() * (max - min);
const garden = $("garden");

// [posición %, altura desde abajo, ancho, alto, inclinación, color, sombra, luz]
const TULIPS = [
    [50, 63, 137, 305, 0, "#74334f", "#54243d", "#a96d87"],
    [34, 42, 119, 270, -12, "#9a6685", "#70415f", "#c49ab5"],
    [66, 43, 119, 270, 12, "#85445f", "#5e2c49", "#b77e99"],
    [20, 18, 103, 232, -19, "#b28ba8", "#80617f", "#d6bfd3"],
    [80, 18, 103, 232, 19, "#65334f", "#47243a", "#a06d88"],
    [42, 30, 98, 215, -5, "#a9718f", "#7b4a68", "#d3aec4"],
    [59, 28, 98, 215, 6, "#8d5a7c", "#653b58", "#bd93ae"]
];

function buildBouquet() {
    garden.innerHTML = TULIPS.map(([x, y, w, h, tilt, petal, shade, light], i) => `
        <div class="tulip" style="--x:${x}%;--y:${y}px;--w:${w}px;--h:${h}px;--tilt:${tilt}deg;--delay:${.6 + i * .25}s;--speed:${4 + i % 3}s">
          <svg viewBox="0 0 150 300">
            <path class="stem" d="M75 300 C70 240 86 190 76 115"/>
            <path class="leaf" d="M76 230 C48 202 27 207 17 176 C48 180 72 199 76 230Z"/>
            <path class="leaf alt" d="M78 195 C99 164 122 165 137 139 C139 176 111 195 78 195Z"/>
            <g class="bud">
              <path fill="${petal}" d="M39 116 C30 91 39 55 52 37 C57 54 66 58 75 35 C84 58 94 53 99 37 C113 57 121 91 111 116 C101 139 49 139 39 116Z"/>
              <path fill="${shade}" d="M39 116 C48 127 58 132 75 132 C67 112 65 78 75 35 C62 55 56 60 52 37 C39 57 30 91 39 116Z"/>
              <path fill="${light}" opacity=".8" d="M75 35 C84 58 94 53 99 37 C109 57 113 83 105 105 C98 119 88 125 78 126 C85 96 84 59 75 35Z"/>
            </g>
          </svg>
        </div>`).join("");
}

// Pétalos que caen
function dropPetal() {
    if (calm || document.hidden) return;
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${random(0, 100)}%`;
    petal.style.setProperty("--c", ["#9a6685", "#74334f", "#d6bfd3"][Math.floor(random(0, 3))]);
    petal.style.setProperty("--t", `${random(6, 11)}s`);
    petal.style.setProperty("--dx", `${random(-120, 120)}px`);
    petal.addEventListener("animationend", () => petal.remove());
    $("sky").appendChild(petal);
}

// Estallido de chispas
function burst(x, y, amount = 24) {
    if (calm) return;
    for (let i = 0; i < amount; i++) {
        const spark = document.createElement("span");
        const angle = random(0, Math.PI * 2);
        const distance = random(50, 160);
        spark.className = "spark";
        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        spark.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
        spark.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
        spark.addEventListener("animationend", () => spark.remove());
        document.body.appendChild(spark);
    }
}

function typeMessage(i = 0) {
    if (i >= CONFIG.message.length) return;
    $("typed").textContent += CONFIG.message[i];
    setTimeout(typeMessage, random(55, 100), i + 1);
}

// Amuleto
let sparkIndex = 0;
const amulet = $("amulet");
amulet.addEventListener("click", () => {
    const box = amulet.getBoundingClientRect();
    burst(box.left + box.width / 2, box.top + box.height / 2, 36);
    amulet.classList.remove("lit");
    void amulet.offsetWidth; // reinicia la animación
    amulet.classList.add("lit");
    $("spark-text").textContent = CONFIG.sparks[sparkIndex++ % CONFIG.sparks.length];
});

// Las flores siguen el cursor y sueltan chispas al tocarlas
document.addEventListener("pointermove", e => {
    if (!calm) garden.style.transform = `rotate(${(e.clientX / innerWidth - .5) * 6}deg)`;
});
garden.addEventListener("click", e => burst(e.clientX, e.clientY, 14));

// Ventana de sorpresa
const overlay = $("overlay");
function toggle(open) {
    overlay.classList.toggle("open", open);
    overlay.setAttribute("aria-hidden", String(!open));
    setTimeout(() => $(open ? "close" : "open").focus(), 100);
}
$("open").addEventListener("click", e => {
    const box = e.currentTarget.getBoundingClientRect();
    burst(box.left + 21, box.top + 21);
    toggle(true);
});
$("close").addEventListener("click", () => toggle(false));
overlay.addEventListener("click", e => { if (e.target === overlay) toggle(false); });
document.addEventListener("keydown", e => {
    if (e.key === "Escape" && overlay.classList.contains("open")) toggle(false);
});

$("recipient-name").textContent = `Para ti, ${CONFIG.recipient}`;
$("modal-title").textContent = CONFIG.modalTitle;
buildBouquet();
typeMessage();
setInterval(dropPetal, 700);