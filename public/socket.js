const socket = io();

let players = {};
let obstacles = [];

let myId = null;

let gameStarted = false;

socket.on("connect",()=>{

    myId = socket.id;

});

socket.on("players",(data)=>{

    players = data;

});

socket.on("update",(data)=>{

    players = data.players;

    obstacles = data.obstacles;

});

socket.on("countdown",(n)=>{

    document.getElementById("countdown").innerHTML = n >= 0 ? n : "";

});

socket.on("startGame",()=>{

    gameStarted = true;

    document.getElementById("loading").style.display = "none";

});

socket.on("resetGame",(data)=>{

    players = data.players;

    obstacles = data.obstacles;

});

socket.on("playerHit",(id)=>{

    console.log(id+" bateu");

});

socket.on("roundFinished",(data)=>{

    document.getElementById("winner").innerHTML =
    "Vencedor da rodada!";

});

socket.on("matchFinished",(data)=>{

    document.getElementById("winner").innerHTML =
    "Fim da partida!";

});