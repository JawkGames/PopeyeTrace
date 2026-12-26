export const WORLDS=[
 {en:"Sunlit Harbor",tr:"Güneşli Liman",sea:0x237fa4,sky:0x9ed9ec,base:0x476e80,safe:0x3bbd9d,trim:0xe8ba67,kind:"dock"},
 {en:"Copper Grid",tr:"Bakır Izgara",sea:0x74433b,sky:0xc68e70,base:0x805a52,safe:0xe6ad59,trim:0xffdd99,kind:"forge"},
 {en:"Polar Tiles",tr:"Kutup Karoları",sea:0x367ea9,sky:0xc0eaf4,base:0x6896ac,safe:0xc1ecf4,trim:0xffedb5,kind:"ice"},
 {en:"Mangrove Bay",tr:"Mangrov Koyu",sea:0x287d68,sky:0xa1d6b1,base:0x5b826d,safe:0xb1d66e,trim:0xf7cf85,kind:"jungle"},
 {en:"Storm Platform",tr:"Fırtına Platformu",sea:0x32466a,sky:0x8b9abb,base:0x5a6788,safe:0xa6cce9,trim:0xffc77f,kind:"storm"},
 {en:"Lantern Grid",tr:"Fener Izgarası",sea:0x3a507a,sky:0x857da8,base:0x6b607e,safe:0xf2b97b,trim:0xffdd95,kind:"night"}];
export const TOTAL=30, DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
const rnd=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
export const key=(x,z)=>x+","+z;
export function level(i){
 if(!Number.isInteger(i)||i<0||i>=TOTAL)throw RangeError("stage");const world=Math.floor(i/5),stage=i%5,theme=WORLDS[world],r=rnd(911+i*877),w=12+(stage%3)*2+(world>=4?1:0),h=16+(stage%2)*2+(world>=2?2:0),boss=stage===4;
 const enemies=[],n=Math.min(4,1+Math.floor(world/2)+(stage>=3?1:0));for(let j=0;j<n;j++){let x=2+Math.floor(r()*(w-4)),z=2+Math.floor(r()*(h-4));enemies.push({id:j,x,z,dx:j%2?1:-1,dz:j%2?-1:1,period:Math.max(.23,.65-world*.045-stage*.055),phase:r()*.5,kind:j===0&&boss?"guardian":j%3});}
 const islands=[];if(stage>=2){const c=Math.floor(w/2),z=Math.floor(h/2);islands.push({x:c-1,z},{x:c,z});if(stage===3||boss)islands.push({x:c,z:z+1},{x:c+1,z:z+1});}
 return {i,world,stage,theme,w,h,boss,enemies,islands,target:.64+world*.024+stage*.015,limit:95+world*14+stage*12}
}
