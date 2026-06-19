function desenharVelocidade(ctx,vel){

    ctx.fillStyle="white";

    ctx.font="20px Arial";

    ctx.fillText(

        "Velocidade: "+vel.toFixed(1),

        20,

        35

    );

}