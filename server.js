const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const PORT = 3000;


// CONFIGURAÇÕES DO JOGO


const FINISH_DISTANCE = 90000;
const MAX_PLAYERS = 2;
const STUN_TIME = 2000;

let players = {};
let obstacles = [];
let winner = null;
let countdown = 3;

let score = {
player1: 0,
player2: 0
};


// GERAR OBSTÁCULOS


function createObstacles() {

    obstacles = [];

    for (
        let i = 500;
        i < FINISH_DISTANCE - 500;
        i += 800
    ) {

        const freeLane =
            Math.floor(
                Math.random() * 3
            );

        for (
            let lane = 0;
            lane < 3;
            lane++
        ) {

            if (lane === freeLane)
                continue;

            obstacles.push({

                lane: lane,
                distance: i

            });

        }

    }

}
createObstacles();


// REINICIAR PARTIDA


function resetGame() {


winner = null;
createObstacles();
countdown = 3;

for (let id in players) {

    players[id].lane = 1;
    players[id].distance = 0;
    players[id].speed = 100;
    players[id].stunned = false;
    players[id].stunEnd = 0;
    players[id].ready = false;

}


}


// CONEXÃO DOS JOGADORES


io.on("connection", (socket) => {


console.log("Jogador conectado:", socket.id);

if (Object.keys(players).length >= MAX_PLAYERS) {

    socket.emit("roomFull");
    return;

}

players[socket.id] = {

    id: socket.id,
    lane: 1,
    distance: 0,
    speed: 100,
    stunned: false,
    stunEnd: 0,
    ready: false



};

socket.emit("myId", socket.id);

io.emit("players", players);
io.emit("obstacles", obstacles);


// MOVIMENTO


socket.on("moveLeft", () => {

    const player = players[socket.id];

    if (!player) return;
    if (player.stunned) return;

    if (player.lane > 0)
        player.lane--;

});

socket.on("moveRight", () => {

    const player = players[socket.id];

    if (!player) return;
    if (player.stunned) return;

    if (player.lane < 2)
        player.lane++;

});
socket.on("playerReady", () => {

    if (!players[socket.id]) return;

    players[socket.id].ready = true;

    const ids = Object.keys(players);

    if (
        ids.length === 2 &&
        ids.every(id => players[id].ready)
    ) {

        countdown = 3;

    }

});

// JOGAR NOVAMENTE


socket.on("playAgain", () => {

    resetGame();

    io.emit("restart");

});


// DESCONECTOU


socket.on("disconnect", () => {

    console.log("Saiu:", socket.id);

    delete players[socket.id];

    winner = null;
    countdown = 3;

    io.emit("players", players);

});


});




setInterval(() => {


// Espera o segundo  jogador

if (Object.keys(players).length < 2)
    return;

if (countdown > 0) {

    countdown -= 0.016;

    if (countdown < 0)
        countdown = 0;

}

for (let id in players) {

    const player = players[id];

    if (winner)
        continue;

    // Remove atordoamento

    if (
        player.stunned &&
        Date.now() >= player.stunEnd
    ) {

        player.stunned = false;

    }

    // Espera contagem

    if (countdown > 0)
        continue;

    

    if (!player.stunned) {

        player.distance += player.speed * 0.016;

        player.speed += 1;

    }

    

    // Colisão com os obstaculos

if (!player.stunned) {

    for (const obstacle of obstacles) {

        if (obstacle.lane !== player.lane)
            continue;

        if (
            Math.abs(
                player.distance -
                obstacle.distance
            ) < 35
        ) {

            player.stunned = true;

            player.stunEnd =
                Date.now() + STUN_TIME;

            
            player.distance -= 150;

            if (player.distance < 0)
                player.distance = 0;

            // velocidade reinicia
            player.speed = 100;

            break;

        }

    }

}

    // Vitória

    if (
        player.distance >= FINISH_DISTANCE &&
        !winner
    ) {

        winner = id;

        const ids =
            Object.keys(players);

        if (ids[0] === id)
            score.player1++;
        else
            score.player2++;

    }

}


}, 16);


setInterval(() => {


io.emit("update", {

    players,
    obstacles,
    winner,
    countdown,
    score,
    finishDistance: FINISH_DISTANCE

});


}, 1000 / 60);



setInterval(() => {


if (!winner)
    return;

io.emit("winner", winner);


}, 500);



server.listen(PORT, () => {


console.clear();

console.log("===============================");
console.log(" SERVIDOR INICIADO");
console.log("===============================");
console.log("Porta:", PORT);
console.log("Acesse:");
console.log("http://localhost:" + PORT);
console.log("===============================");


});
