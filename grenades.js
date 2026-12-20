/* Fictional game effects; distances are map units. */
(function(root){
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function flashStrength(source,target,clear){const d=distance(source,target);if(d>6||!clear(source,target))return 0;if(d<1.4)return 1;const a=Math.atan2(source.y-target.y,source.x-target.x);const facing=Math.cos(a-(target.a??target.angle??0));return facing>.25?(1-d/6):0}
  function smokeBlocks(a,b,effects){const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;return effects.some(e=>{if(e.type!=='smoke'||e.life<=0)return false;const t=len?Math.max(0,Math.min(1,((e.x-a.x)*dx+(e.y-a.y)*dy)/len)):0;return Math.hypot(a.x+t*dx-e.x,a.y+t*dy-e.y)<e.radius})}
  class Grenades{
    constructor(){this.reset()}
    reset(){this.projectiles=[];this.effects=[];this.stock={he:1,smoke:1,flash:2,fire:1};this.selected='he';this.serial=0}
    throw(player,faction){if(!this.stock[this.selected])return false;this.stock[this.selected]--;this.projectiles.push({id:++this.serial,type:this.selected,faction,x:player.x,y:player.y,z:1.3,vx:Math.cos(player.a)*4,vy:Math.sin(player.a)*4,vz:3,life:1.5});return true}
    update(dt,world){for(const p of this.projectiles){p.life-=dt;p.vz-=8*dt;const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;if(world.free(nx,p.y,.1))p.x=nx;else p.vx*=-.45;if(world.free(p.x,ny,.1))p.y=ny;else p.vy*=-.45;p.z+=p.vz*dt;if(p.z<.1){p.z=.1;p.vz=Math.abs(p.vz)*.3;p.vx*=.8;p.vy*=.8;if(p.type==='fire')p.life=0}if(p.life<=0){const duration={he:2.5,smoke:12,flash:.2,fire:8}[p.type];this.effects.push({id:++this.serial,type:p.type,x:p.x,y:p.y,life:duration,total:duration,radius:p.type==='smoke'?2.2:p.type==='fire'?1.5:3});for(const target of world.targets()){if(p.type==='he'&&world.clear(p,target))world.damage(target,Math.max(0,90*(1-distance(p,target)/3)));if(p.type==='flash')target.blind=Math.max(target.blind||0,flashStrength(p,target,world.clear)*4)}}}this.projectiles=this.projectiles.filter(p=>p.life>0);for(const e of this.effects){e.life-=dt;if(e.type==='fire')for(const target of world.targets())if(distance(e,target)<e.radius&&world.clear(e,target))world.damage(target,25*dt)}this.effects=this.effects.filter(e=>e.life>0)}
  }
  const api={Grenades,flashStrength,smokeBlocks};if(typeof module!=='undefined')module.exports=api;else root.StrikeGrenades=api;
})(globalThis);
