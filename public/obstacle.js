class Obstacle{

    constructor(x,y){

        this.x=x;

        this.y=y;

        this.w=60;

        this.h=60;

    }

    desenhar(ctx,camera){

        ctx.fillStyle="red";

        ctx.fillRect(

            this.x,

            this.y-camera,

            this.w,

            this.h

        );

    }

}