class Player{

    constructor(id,x,y,cor){

        this.id=id;

        this.x=x;

        this.y=y;

        this.w=45;

        this.h=80;

        this.cor=cor;

        this.velocidade=0;

        this.max=12;

    }

    desenhar(ctx,camera){

        ctx.fillStyle=this.cor;

        ctx.fillRect(

            this.x,

            this.y-camera,

            this.w,

            this.h

        );

    }

}