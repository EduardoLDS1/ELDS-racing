const socket = io();
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const menu = document.getElementById("menu");
const playBtn = document.getElementById("playBtn");
const statusText = document.getElementById("status");
const winnerScreen = document.getElementById("winnerScreen");
const winnerText = document.getElementById("winnerText");
const againBtn = document.getElementById("again");

let myId = null;

let players = {};
let obstacles = [];
let winner = null;
let countdown = 0;
let score = {};
let finishDistance = 5000000;

const lanes = [250, 450, 650];


// MENU




playBtn.onclick = () => {

    menu.style.display = "none";
    canvas.style.display = "block";

    socket.emit("playerReady");

};



socket.on("myId", (id) => {


myId = id;


});

socket.on("players", (data) => {


players = data;


});

socket.on("obstacles", (data) => {


obstacles = data;


});

socket.on("update", (data) => {


players = data.players;
obstacles = data.obstacles;
winner = data.winner;
countdown = data.countdown;
score = data.score;
finishDistance = data.finishDistance;

});

socket.on("roomFull", () => {


statusText.innerText =
    "Sala cheia!";


});

socket.on("winner", (id) => {


winnerScreen.style.display = "flex";

if (id === myId)
    winnerText.innerText =
        "🏆 VOCÊ VENCEU!";
else
    winnerText.innerText =
        "💀 VOCÊ PERDEU!";


});

socket.on("restart", () => {


winnerScreen.style.display =
    "none";


});


// JOGAR NOVAMENTE


againBtn.onclick = () => {


socket.emit("playAgain");


};


// TECLAS


document.addEventListener(
"keydown",
(e) => {


    if (e.key === "ArrowLeft") {

        socket.emit("moveLeft");

    }

    if (e.key === "ArrowRight") {

        socket.emit("moveRight");

    }

}


);


// ESTRADA


function drawRoad() {

ctx.fillStyle = "#2e8b57";

ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height
);

ctx.fillStyle = "#444";

ctx.fillRect(
    150,
    0,
    600,
    700
);

ctx.strokeStyle = "white";
ctx.lineWidth = 5;

ctx.beginPath();
ctx.moveTo(350, 0);
ctx.lineTo(350, 700);
ctx.stroke();

ctx.beginPath();
ctx.moveTo(550, 0);
ctx.lineTo(550, 700);
ctx.stroke();


}


// OBSTÁCULOS


function drawObstacles() {

    const me = players[myId];

    if (!me) return;

    for (const obstacle of obstacles) {

        const y =
            600 -
            (
                obstacle.distance -
                me.distance
            );

        if (
            y < -80 ||
            y > 750
        )
            continue;

        ctx.fillStyle = "#ff3333";

ctx.fillRect(
    lanes[obstacle.lane] - 55,
    y,
    120,
    30
);

    }

}


// JOGADORES


function drawPlayers() {


const me = players[myId];

if (!me) return;

for (const id in players) {

    const player =
        players[id];

    const x =
        lanes[player.lane];

    let y;

    if (id === myId) {

        y = 580;

        ctx.fillStyle =
            "#00ff00";

    } else {

        y =
            580 -
            (
                player.distance -
                me.distance
            );

        ctx.fillStyle =
            "#0099ff";

    }

    // carro

    ctx.fillRect(
        x - 25,
        y,
        50,
        80
    );

    ctx.fillStyle =
        "black";

    ctx.fillRect(
        x - 20,
        y + 10,
        10,
        15
    );

    ctx.fillRect(
        x + 10,
        y + 10,
        10,
        15
    );

    ctx.fillRect(
        x - 20,
        y + 55,
        10,
        15
    );

    ctx.fillRect(
        x + 10,
        y + 55,
        10,
        15
    );

}


}


// INTERFACE




function drawUI() {

// placar

ctx.fillStyle =
    "white";

ctx.font =
    "24px Arial";

ctx.fillText(
    `P1: ${score.player1 || 0}`,
    20,
    40
);

ctx.fillText(
    `P2: ${score.player2 || 0}`,
    20,
    80
);

// barra progresso

const me =
    players[myId];

if (me) {

    const progress =
        Math.min(
            me.distance /
            finishDistance,
            1
        );

    ctx.fillStyle =
        "#555";

    ctx.fillRect(
        200,
        20,
        500,
        25
    );

    ctx.fillStyle =
        "#00ff00";

    ctx.fillRect(
        200,
        20,
        500 *
        progress,
        25
    );

    ctx.strokeStyle =
        "white";

    ctx.strokeRect(
        200,
        20,
        500,
        25
    );

}

// aguardando jogador

if (
    Object.keys(players)
        .length < 2
) {

    ctx.fillStyle =
        "white";

    ctx.font =
        "35px Arial";

    ctx.fillText(
        "Aguardando segundo jogador...",
        150,
        350
    );

}

// contagem

    if (
        countdown > 0 &&
        Object.keys(players).length >= 2
    ) {

        ctx.fillStyle = "yellow";

        ctx.font = "90px Arial";

        ctx.fillText(
            Math.ceil(countdown),
            410,
            200
        );

    }

}

function gameLoop() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    drawRoad();

    drawObstacles();

    drawPlayers();

    drawUI();

    requestAnimationFrame(gameLoop);

}

gameLoop();