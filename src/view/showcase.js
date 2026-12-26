// A permanent 3D display dock, sharing the existing sailor model and materials.
// Only scene primitives are used; no new generated bitmap art or fake backdrop.
import {T} from "./core.js";
export function makeShowcase(scene){
 const group=new T.Group(),ball=new T.SphereGeometry(1,18,12),box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,40),cone=new T.ConeGeometry(1,1,20);
 const m=(c,r=.52,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness});
 const sand=m(0xffcb82,.72),gold=m(0xffcc51,.32,.36),dark=m(0x174465),wood=m(0xbf8344,.58),teal=m(0x20baaa,.38),water=m(0x32bce5,.18,.15),white=m(0xfff8dc),red=m(0xef6550),grass=m(0x5eb951),leaf=m(0x269d60);
 const add=(g,mat,x,y,z,sx=1,sy=1,sz=1)=>{const q=new T.Mesh(g,mat);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.castShadow=true;q.receiveShadow=true;group.add(q);return q};
 add(box,water,0,-.65,0,100,.1,100).castShadow=false;
 add(cyl,dark,0,-.24,0,1.65,.55,1.65);add(cyl,teal,0,.04,0,1.61,.11,1.61);add(cyl,sand,0,.11,0,1.48,.08,1.48);
 for(let j=0;j<8;j++){const x=(j-3.5)*.36,len=Math.sqrt(Math.max(.1,1.42**2-x*x))*2;add(box,j%2?wood:sand,x,.185,0,.33,.07,len)}
 // Gold trim around the platform, warm bollards and rope posts.
 for(let j=0;j<14;j++){const a=j*Math.PI*2/14;add(ball,gold,Math.cos(a)*1.54,.13,Math.sin(a)*1.54,.055,.04,.055)}
 for(const [x,z] of [[-1.25,-.77],[1.25,-.77]]){add(cyl,dark,x,.41,z,.095,.56,.095);add(ball,gold,x,.72,z,.12,.10,.12)}
 // Distant floating buoys and harbor lantern, visible around the live hero.
 const buoys=[];
 for(const [x,z] of [[-2.2,.62],[2.25,-.15],[-2.6,-2.1],[2.4,-2.4]]){
  const b=new T.Group();b.position.set(x,-.35,z);group.add(b);
  const body=new T.Mesh(ball,red);body.scale.set(.22,.29,.22);b.add(body);
  const band=new T.Mesh(cyl,white);band.position.y=.08;band.scale.set(.225,.11,.225);b.add(band);
  const top=new T.Mesh(cyl,gold);top.position.y=.32;top.scale.set(.07,.18,.07);b.add(top);buoys.push(b);
 }
 // Side palm and striped lighthouse in the distance (small silhouettes, not UI).
 add(cyl,sand,-3.5,-.38,-2.8,1.13,.45,1.13);add(cyl,grass,-3.5,-.12,-2.8,1.02,.12,1.02);add(cyl,wood,-3.5,.85,-2.8,.1,1.9,.1);
 for(let j=0;j<6;j++){const a=j*Math.PI/3;const l=add(ball,leaf,-3.5+Math.cos(a)*.46,1.9,-2.8+Math.sin(a)*.46,.6,.10,.2);l.rotation.y=-a}
 add(cyl,sand,3.6,-.38,-3.2,1.15,.45,1.15);
 for(let j=0;j<5;j++)add(cyl,j%2?red:white,3.6,.13+j*.38,-3.2,.36-j*.02,.4,.36-j*.02);
 add(cyl,gold,3.6,2.02,-3.2,.27,.22,.27);add(cone,red,3.6,2.26,-3.2,.37,.38,.37);
 group.visible=false;scene.add(group);
 return {group,animate(t){for(let j=0;j<buoys.length;j++){buoys[j].position.y=-.35+Math.sin(t*1.5+j)*.04;buoys[j].rotation.z=Math.sin(t*1.2+j)*.08}}};
}
