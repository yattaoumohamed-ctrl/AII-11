import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
const sceneRoot=document.querySelector('#scene');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x78b9cf);scene.fog=new THREE.Fog(0x78b9cf,28,95);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,180);camera.position.set(0,5.4,10.5);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;sceneRoot.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd8efff,0x394338,2.25));
scene.add(new THREE.AmbientLight(0xffffff,.28));
const sun=new THREE.DirectionalLight(0xffe3b1,2.2);sun.position.set(-12,20,10);sun.castShadow=true;scene.add(sun);
const mat=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const ocean=new THREE.Mesh(new THREE.PlaneGeometry(180,180),mat(0x176a86,.35));ocean.rotation.x=-Math.PI/2;ocean.position.y=-.55;scene.add(ocean);
const island=new THREE.Mesh(new THREE.CylinderGeometry(18,20,2.8,64),mat(0x3b8050));island.position.y=-.15;island.receiveShadow=true;scene.add(island);
const sand=new THREE.Mesh(new THREE.CylinderGeometry(19,20,1,64),mat(0xc6a66c));sand.position.y=-.8;scene.add(sand);
const grass=new THREE.Mesh(new THREE.CylinderGeometry(15.5,17,1.2,64),mat(0x3d9656));grass.position.y=.9;grass.receiveShadow=true;scene.add(grass);
const obstacles=[];
function tree(x,z,s=1){obstacles.push({x,z,r:.78});let trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,1.25,7),mat(0x68452d));trunk.position.set(x,1.22,z);trunk.castShadow=true;scene.add(trunk);for(let i=0;i<3;i++){let crown=new THREE.Mesh(new THREE.ConeGeometry(.72-i*.10,1.12,7),mat(i===0?0x176b52:0x25835b));crown.position.set(x,1.85+i*.36,z);crown.scale.setScalar(s);crown.castShadow=true;scene.add(crown)}}
for(let i=0;i<18;i++){let a=i*Math.PI*2/18,r=12+(i%3)*1.4;tree(Math.cos(a)*r,Math.sin(a)*r,.8+(i%4)*.1)}
// Ruines, rochers et chemin
for(let i=0;i<9;i++){let a=i*.7,r=5+i*.45;let rx=Math.cos(a)*r,rz=Math.sin(a)*r;obstacles.push({x:rx,z:rz,r:1.0});let rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.7+(i%3)*.2),mat(0x687d83));rock.position.set(rx,1.1,rz);rock.rotation.set(i*.3,i*.6,0);rock.castShadow=true;scene.add(rock)}
const shrine=new THREE.Group();for(let x of [-1.5,1.5]){let p=new THREE.Mesh(new THREE.BoxGeometry(.3,3,.3),mat(0xd8c6a0));p.position.set(x,2, -5);shrine.add(p)}let roof=new THREE.Mesh(new THREE.BoxGeometry(4,.35,1.4),mat(0x263e51));roof.position.set(0,3.6,-5);shrine.add(roof);scene.add(shrine);obstacles.push({x:-1.5,z:-5,r:.48},{x:1.5,z:-5,r:.48});
// VILLAGE : maisons, murs, portes, fenêtres et tours avec collision au sol.
const stone=mat(0x9b927e), plaster=mat(0xc9b99b), roofMat=mat(0x713b36), darkWood=mat(0x4c3026), glass= new THREE.MeshStandardMaterial({color:0x6ec5d9,emissive:0x174b60,roughness:.25});
function box(parent,w,h,d,m,x,y,z){return part(parent,new THREE.BoxGeometry(w,h,d),m,x,y,z)}
function house(x,z,rot=0){
 const h=new THREE.Group();h.position.set(x,1.5,z);h.rotation.y=rot;scene.add(h);
 box(h,2.8,1.65,2.35,plaster,0,.83,0);
 // porte en façade et deux fenêtres cyan
 box(h,.62,1.18,.08,darkWood,0,.60,1.20);
 for(const wx of [-.88,.88]){box(h,.42,.48,.07,glass,wx,1.05,1.205);box(h,.50,.07,.10,darkWood,wx,1.05,1.25);box(h,.07,.55,.10,darkWood,wx,1.05,1.25)}
 const roof= new THREE.Mesh(new THREE.ConeGeometry(2.05,.95,4),roofMat);roof.position.y=2.08;roof.rotation.y=Math.PI/4;roof.castShadow=true;h.add(roof);
 box(h,3.0,.12,2.55,darkWood,0,.12,0);
 obstacles.push({x,z,r:1.35,house:true,rot});
}
house(5,-7,.15);house(9,-3,.55);house(5,5,Math.PI);
// Murs bas qui bordent une petite place, avec passage au centre.
function wall(x,z,w,d){const m=box(scene,w,1.15,d,stone,x,2.07,z);m.castShadow=true;obstacles.push({x,z,r:Math.max(w,d)*.53});}
wall(-3,-9,5,.35);wall(3,-9,3,.35);wall(-5,-5,.35,4);wall(10,-7,.35,3);wall(10,1,.35,4);
// Deux tours de guet
for(const [x,z] of [[-10,2],[10,5]]){const t=new THREE.Group();t.position.set(x,1.5,z);scene.add(t);const base=part(t,new THREE.CylinderGeometry(.65,.82,2.5,8),stone,0,1.25,0);const cap=part(t,new THREE.ConeGeometry(1,.8,8),roofMat,0,2.9,0);obstacles.push({x,z,r:.82});}


// PNJ du village : trois habitants avec silhouettes, vêtements et points de dialogue.
const npcs=[];
function makeNPC(name,x,z,coat,role){
 const g=new THREE.Group();g.position.set(x,1.5,z);scene.add(g);
 const bodyMat=mat(coat,.72),faceMat=mat(0xe2b99c),hairMat=mat(0x342a28);
 part(g,new THREE.CapsuleGeometry(.19,.48,5,10),bodyMat,0,1.02,0);
 part(g,new THREE.SphereGeometry(.16,16,14),faceMat,0,1.48,.015);
 part(g,new THREE.SphereGeometry(.17,14,10),hairMat,0,1.57,-.025);
 for(const side of [-1,1]){
  part(g,new THREE.CapsuleGeometry(.065,.30,4,8),bodyMat,side*.25,1.03,0);
  part(g,new THREE.CapsuleGeometry(.075,.34,4,8),mat(0x3c4658),side*.10,.43,0);
 }
 const marker=new THREE.Mesh(new THREE.OctahedronGeometry(.09),new THREE.MeshBasicMaterial({color:0xffdc87}));marker.position.y=1.95;g.add(marker);
 g.userData={name,role,marker,home:new THREE.Vector3(x,1.5,z),phase:Math.random()*6};npcs.push(g);return g;
}
makeNPC('Mira',3,-5,0x496b83,'Marchande');makeNPC('Kael',7,2,0x6b493c,'Guide');makeNPC('Sana',-4,4,0x66517e,'Archiviste');

// Modèles de décor externes CC BY 4.0 : chargement GLB réel, non géométrie de remplacement.
const gltfLoader=new GLTFLoader();
const importedAssets=[];
async function loadEnvironmentModel(url,position,scale=1,rotation=0){
 try{const gltf=await gltfLoader.loadAsync(url);const model=gltf.scene;model.position.copy(position);model.scale.setScalar(scale);model.rotation.y=rotation;model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.envMapIntensity=1.15}}});scene.add(model);importedAssets.push(model);return model;}
 catch(err){console.warn('Modèle de décor non chargé:',url,err);return null;}
}
const environmentPromises=[
 loadEnvironmentModel('https://models.vinish.dev/colorful-town/garden-home.glb',new THREE.Vector3(8,0,-8),.36,Math.PI),
 loadEnvironmentModel('https://models.vinish.dev/dungeon/dungeon-floor.glb',new THREE.Vector3(38,1.48,0),1,0)
];

// PERSONNAGE PRINCIPAL — rig procédural amélioré en attendant un modèle anime dédié.
// Hauteur approximative : 1,78 m à l'échelle de la scène. Les membres pivotent aux articulations.
const hero=new THREE.Group();
const skin=mat(0xe8b99d), cloth=mat(0x151b2a), cloth2=mat(0x30394d), gold=mat(0xcaa052), hair=mat(0x711f32), hairHi=mat(0x9d3047), steel=mat(0xb9c8d8);
function part(parent,geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function capsule(parent,r,len,material,x,y,z){return part(parent,new THREE.CapsuleGeometry(r,len,6,10),material,x,y,z)}
// bassin, tronc et armure
const torso=new THREE.Group();torso.position.y=1.05;hero.add(torso);
capsule(torso,.205,.43,cloth,0,.10,0);
part(torso,new THREE.BoxGeometry(.49,.20,.31),cloth2,0,.30,0);
part(torso,new THREE.BoxGeometry(.25,.09,.34),gold,0,.22,.02);
part(torso,new THREE.SphereGeometry(.07,12,10),gold,0,.05,.20);
// cou court et tête, sans cou massif
capsule(hero,.075,.105,skin,0,1.43,0);
const head=new THREE.Group();head.position.set(0,1.59,0);hero.add(head);
part(head,new THREE.SphereGeometry(.145,20,18),skin,0,0,0);
// mâchoire discrète, oreilles, yeux et sourcils
part(head,new THREE.SphereGeometry(.105,16,12),skin,0,-.055,.035);
for(const side of [-1,1]){
 part(head,new THREE.SphereGeometry(.027,10,8),skin,side*.145,0,0);
 part(head,new THREE.SphereGeometry(.018,10,8),mat(0x33202b),side*.052,.012,.135);
 part(head,new THREE.BoxGeometry(.055,.014,.018),hair,side*.052,.043,.13);
}
part(head,new THREE.ConeGeometry(.012,.045,8),skin,0,-.018,.145);
// cheveux : calotte et mèches arrière séparées
part(head,new THREE.SphereGeometry(.158,18,14),hair,0,.07,-.025);
for(let i=0;i<7;i++){const x=(i-3)*.042;const strand=capsule(head,.025,.25+(i%3)*.055,i%2?hair:hairHi,x,-.105,-.12);strand.rotation.z=(i-3)*-.045}
for(let i=0;i<5;i++){const x=(i-2)*.055;const fringe=part(head,new THREE.ConeGeometry(.035,.15,7),hairHi,x,.015,.105);fringe.rotation.z=(i-2)*-.20;fringe.rotation.x=-.25}
// cape courte attachée au dos
const cape=part(hero,new THREE.ConeGeometry(.29,.57,7),mat(0x541c31),0,1.05,-.22);cape.rotation.x=Math.PI;
// jambes articulées : hanche -> genou -> cheville -> pied distinct
const legs=[];
for(const side of [-1,1]){
 const hip=new THREE.Group();hip.position.set(side*.115,.91,0);hero.add(hip);
 capsule(hip,.085,.32,cloth2,0,-.19,0);
 const knee=new THREE.Group();knee.position.y=-.38;hip.add(knee);
 capsule(knee,.067,.31,cloth,0,-.18,0);
 part(knee,new THREE.SphereGeometry(.075,12,10),gold,0,-.025,.015);
 const boot=new THREE.Group();boot.position.set(0,-.36,.075);knee.add(boot);
 part(boot,new THREE.BoxGeometry(.15,.105,.28),cloth2,0,-.025,.045);
 part(boot,new THREE.BoxGeometry(.155,.035,.29),gold,0,-.085,.045);
 part(boot,new THREE.BoxGeometry(.09,.07,.08),cloth,0,.025,-.07);
 legs.push({hip,knee,side});
}
// bras articulés avec épaules, avant-bras, gants et mains
const arms=[];
for(const side of [-1,1]){
 const shoulder=new THREE.Group();shoulder.position.set(side*.285,1.31,0);hero.add(shoulder);
 part(shoulder,new THREE.SphereGeometry(.115,14,12),gold,0,0,0);
 capsule(shoulder,.075,.27,cloth2,side*.015,-.19,0);
 const elbow=new THREE.Group();elbow.position.set(0,-.36,0);shoulder.add(elbow);
 capsule(elbow,.061,.25,skin,0,-.15,.005);
 part(elbow,new THREE.SphereGeometry(.075,12,10),cloth,0,-.30,.025);
 const hand=new THREE.Group();hand.position.set(0,-.34,.04);elbow.add(hand);
 part(hand,new THREE.SphereGeometry(.065,12,10),skin,0,0,0);
 // doigts stylisés visibles
 for(let f=0;f<4;f++)part(hand,new THREE.CapsuleGeometry(.012,.045,3,6),skin,(f-1.5)*.025,-.045,.025);
 arms.push({shoulder,elbow,hand,side});
}
// Foyer astral attaché à la main : accessoire magique, sans arme.
const magicFocus=new THREE.Group();
const focusCore=new THREE.Mesh(new THREE.IcosahedronGeometry(.105,2),new THREE.MeshPhysicalMaterial({color:0xc9f6ff,emissive:0x2d9fff,emissiveIntensity:2.2,metalness:.15,roughness:.12,transmission:.22}));magicFocus.add(focusCore);
const focusRing=new THREE.Mesh(new THREE.TorusGeometry(.18,.012,8,32),new THREE.MeshBasicMaterial({color:0xffe6a3}));focusRing.rotation.x=Math.PI/2;magicFocus.add(focusRing);
magicFocus.position.set(.40,.68,.18);hero.add(magicFocus);
scene.add(hero);hero.position.set(0,1.5,3);
const enemies=[];
const monsterMixerList=[];
const monsterSources=[
 {name:'Gardien des marais',url:'https://vinish-models.pages.dev/monsters/bog-monster.glb',x:6,z:2,level:2,hp:3,scale:1.0},
 {name:'Golem ancien',url:'https://vinish-models.pages.dev/monsters/stone-golem.glb',x:-8,z:1,level:5,hp:6,scale:1.0},
 {name:'Esprit à ramures',url:'https://vinish-models.pages.dev/monsters/antler-wraith.glb',x:3,z:-10,level:8,hp:8,scale:.82},
 {name:'Brute de lave',url:'https://vinish-models.pages.dev/monsters/lava-brute.glb',x:-10,z:-8,level:12,hp:10,scale:1.0}
];
function makeFallbackCreature(data){
 const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x45546a,roughness:.9});
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.35,.85,6,10),m);body.position.y=1;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.25,14,12),m);head.position.y=1.75;g.add(head);
 const eyeMat=new THREE.MeshBasicMaterial({color:0x8ceaff});for(const x of [-.1,.1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),eyeMat);eye.position.set(x,1.78,.22);g.add(eye)}
 return g;
}
async function loadMonster(data){
 const group=new THREE.Group();group.position.set(data.x,1.5,data.z);group.userData={name:data.name,level:data.level,hp:data.hp,maxHp:data.hp,alive:true,loaded:false};scene.add(group);enemies.push(group);
 try{
  const gltf=await gltfLoader.loadAsync(data.url);const model=gltf.scene;
  const box=new THREE.Box3().setFromObject(model),size=new THREE.Vector3();box.getSize(size);
  const height=Math.max(size.y,.1);model.scale.setScalar((data.scale*2.05)/height);
  const scaledBox=new THREE.Box3().setFromObject(model);model.position.y-=scaledBox.min.y;
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.roughness=Math.max(.35,o.material.roughness??.7)}}});
  group.add(model);group.userData.loaded=true;
  if(gltf.animations?.length){const mixer=new THREE.AnimationMixer(model);const idle=gltf.animations.find(a=>a.name.toLowerCase()==='idle')||gltf.animations[0];mixer.clipAction(idle).play();group.userData.mixer=mixer;group.userData.clips=gltf.animations;monsterMixerList.push(mixer)}
 }catch(err){console.warn('Modèle monstre non chargé:',data.url,err);group.add(makeFallbackCreature(data));group.userData.loaded=false;}
 const aura=new THREE.Mesh(new THREE.TorusGeometry(.72,.018,6,32),new THREE.MeshBasicMaterial({color:data.level>=8?0xd58cff:0x72e8ff,transparent:true,opacity:.62}));aura.rotation.x=Math.PI/2;aura.position.y=.035;group.add(aura);group.userData.aura=aura;
}
const monsterPromises=monsterSources.map(loadMonster);
// PORTAILS AII — arches, anneaux d'énergie, runes et particules animées.
function makePortal(x,z,color,label){
 const g=new THREE.Group();g.position.set(x,1.5,z);
 const stoneMat=mat(0x26384b),glowMat=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:2.8,metalness:.35,roughness:.18});
 const base=new THREE.Mesh(new THREE.CylinderGeometry(1.35,1.55,.24,40),stoneMat);base.position.y=.12;base.castShadow=true;g.add(base);
 const baseGlow=new THREE.Mesh(new THREE.TorusGeometry(1.12,.045,8,64),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.85}));baseGlow.rotation.x=Math.PI/2;baseGlow.position.y=.27;g.add(baseGlow);
 // Deux piliers et un linteau forment une vraie arche, pas un simple anneau flottant.
 for(const side of [-1,1]){const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.19,.27,2.95,10),stoneMat);pillar.position.set(side*1.08,1.72,0);pillar.castShadow=true;g.add(pillar);const cap=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),glowMat);cap.position.set(side*1.08,3.18,0);g.add(cap)}
 const lintel=new THREE.Mesh(new THREE.BoxGeometry(2.55,.28,.42),stoneMat);lintel.position.set(0,3.18,0);lintel.castShadow=true;g.add(lintel);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.02,.095,14,72),glowMat);ring.position.set(0,1.78,.02);g.add(ring);
 const innerRing=new THREE.Mesh(new THREE.TorusGeometry(.83,.025,8,64),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75}));innerRing.position.set(0,1.78,.04);g.add(innerRing);
 const coreMat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false});
 const core=new THREE.Mesh(new THREE.CircleGeometry(.91,64),coreMat);core.position.set(0,1.78,.015);g.add(core);
 const swirl=new THREE.Mesh(new THREE.TorusKnotGeometry(.43,.018,96,8,2,5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.68}));swirl.position.set(0,1.78,.07);g.add(swirl);
 const runes=[];for(let i=0;i<10;i++){const a=i*Math.PI*2/10;const rune=new THREE.Mesh(new THREE.OctahedronGeometry(.105,0),glowMat);rune.position.set(Math.cos(a)*1.35,1.78+Math.sin(a)*1.35,.08);g.add(rune);runes.push(rune)}
 const sparks=[];for(let i=0;i<24;i++){const a=i*Math.PI*2/24;const particle=new THREE.Mesh(new THREE.SphereGeometry(.025+(i%3)*.008,8,6),new THREE.MeshBasicMaterial({color:0xe8faff,transparent:true,opacity:.85}));particle.userData={a,phase:i*.61,r:.98+(i%4)*.045};g.add(particle);sparks.push(particle)}
 const light=new THREE.PointLight(color,2.5,8);light.position.set(0,1.8,.5);g.add(light);
 scene.add(g);return {group:g,ring,innerRing,core,swirl,runes,sparks,light,x,z,color,label};
}
const portal=makePortal(-7,-7,0x65d9ff,'PORTE DES ORIGINES');
// Dimension distincte : plateau, chemin lumineux, monolithes et sortie clairement identifiable.
const realmCenter=new THREE.Vector3(38,-.15,0);
const realmLand=new THREE.Mesh(new THREE.CylinderGeometry(15,17,2.8,64),mat(0x302b4c));realmLand.position.copy(realmCenter);realmLand.receiveShadow=true;scene.add(realmLand);
const realmTop=new THREE.Mesh(new THREE.CylinderGeometry(12.8,14,1.1,64),mat(0x51416f));realmTop.position.set(38,.9,0);realmTop.receiveShadow=true;scene.add(realmTop);
const realmPathMat=new THREE.MeshStandardMaterial({color:0x8b78b9,emissive:0x30205c,emissiveIntensity:.55,roughness:.5});
for(let i=0;i<7;i++){const a=i*Math.PI*2/7,x=38+Math.cos(a)*8,z=Math.sin(a)*8;const ob=part(scene,new THREE.DodecahedronGeometry(.8+(i%2)*.18),mat(0x493c65),x,1.8,z);obstacles.push({x,z,r:.9});const shard=part(scene,new THREE.OctahedronGeometry(.22),new THREE.MeshStandardMaterial({color:0xb7a4ed,emissive:0x5b3d9d,emissiveIntensity:1.4}),x,2.9,z);shard.userData.floatPhase=i*.8;}
// Chemin en dalles depuis l'arrivée jusqu'au sanctuaire.
for(let i=0;i<6;i++){const z=3-i*1.45;const slab=part(scene,new THREE.BoxGeometry(1.45,.12,1.05),realmPathMat,38,1.51,z);slab.rotation.y=(i%2?-.08:.08);}
const realmTower=new THREE.Group();realmTower.position.set(38,1.5,-6);scene.add(realmTower);
for(const x of [-1.6,1.6]){const col=part(realmTower,new THREE.CylinderGeometry(.16,.23,3.8,10),mat(0x8e83a9),x,1.9,0);col.castShadow=true;}
part(realmTower,new THREE.BoxGeometry(3.8,.35,.65),mat(0x33294e),0,3.8,0);
const realmSigil=part(realmTower,new THREE.TorusGeometry(.75,.045,8,48),new THREE.MeshBasicMaterial({color:0xd8c7ff}),0,2.3,.42);realmSigil.rotation.x=Math.PI/2;
const returnPortal=makePortal(38,0,0xff8dcb,'PORTE DU RETOUR');
// Petite plateforme d'arrivée qui rend le point d'apparition lisible et dégagé.
const arrivalPad=part(scene,new THREE.CylinderGeometry(2.25,2.5,.22,40),mat(0x39304f),38,1.45,4.1);
const arrivalRing=part(scene,new THREE.TorusGeometry(1.8,.055,8,64),new THREE.MeshBasicMaterial({color:0x9d8cff,transparent:true,opacity:.8}),38,1.17,4.1);arrivalRing.rotation.x=Math.PI/2;
// Intérieur accessible de la maison principale : petite pièce séparée, avec sortie claire.
const houseInterior=new THREE.Group();houseInterior.position.set(70,0,0);scene.add(houseInterior);
const floor=part(houseInterior,new THREE.BoxGeometry(7,.25,6),mat(0x8a765c),0,.0,0);
for(const [x,z,w,d] of [[0,-3,7,.22],[0,3,7,.22],[-3.5,0,.22,6],[3.5,0,.22,6]])part(houseInterior,new THREE.BoxGeometry(w,2.5,d),mat(0x9c8064),x,1.25,z);
part(houseInterior,new THREE.BoxGeometry(1.8,.18,1),mat(0x513b2d),-1, .65,-1);
part(houseInterior,new THREE.BoxGeometry(.65,1.2,.10),mat(0x3b2b25),0,.65,2.88);
const houseExit={x:70,z:2.35};let insideHouse=false;

let inRealm=false,portalCooldown=0,portalTransition=false,nearPortal=null;
let hp=100,energy=100,kills=0,coins=250,move={x:0,y:0},yaw=0,attackCooldown=0;
const velocity=new THREE.Vector3(),clock=new THREE.Clock();
let gaitTime=0,jumpVelocity=0,jumpHeight=0,combo=0,comboTimer=0,selectedEnemy=null,castTimer=0;
const sparkleEffects=[];
const $=s=>document.querySelector(s);function toast(t){$('#toast').textContent=t;$('#toast').style.display='block';setTimeout(()=>$('#toast').style.display='none',1500)}
function refresh(){$('#hp').textContent=hp;$('#hpBar').style.width=hp+'%';$('#energy').textContent=energy;$('#energyBar').style.width=energy+'%';$('#coins').textContent=coins;$('#questProgress').textContent=`Progression : ${kills} / 3`}
function showCombo(){
 const el=document.querySelector('#combo');if(el){el.textContent=combo+' ENCHAÎNEMENTS';el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}
}
function sparkleBurst(position,color=0x9cecff,count=38){
 const group=new THREE.Group();group.position.copy(position);scene.add(group);
 const particles=[];const geo=new THREE.OctahedronGeometry(.045,0);
 for(let i=0;i<count;i++){const matl=new THREE.MeshBasicMaterial({color:i%4===0?0xffe6a3:color,transparent:true,opacity:1});const mesh=new THREE.Mesh(geo,matl);mesh.position.set((Math.random()-.5)*.32,(Math.random()-.5)*.32,(Math.random()-.5)*.32);group.add(mesh);particles.push({mesh,v:new THREE.Vector3((Math.random()-.5)*5,Math.random()*4,(Math.random()-.5)*5)})}
 const light=new THREE.PointLight(color,5,8);group.add(light);sparkleEffects.push({group,particles,life:.85,max:.85});
}
function magicRing(position,radius,color=0x7deaff){
 const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.055,8,64),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95}));ring.rotation.x=Math.PI/2;ring.position.copy(position);scene.add(ring);sparkleEffects.push({group:ring,particles:[],life:.65,max:.65,expand:true});
}
function castPulse(power=1){
 castTimer=.55;combo=comboTimer>0?combo+1:1;comboTimer=1.25;showCombo();
 const right=arms[1];if(right){right.shoulder.rotation.x=-.75;right.elbow.rotation.x=-.55;}
 const origin=hero.position.clone();origin.y+=1.0;sparkleBurst(origin,0x9cecff,48);magicRing(new THREE.Vector3(origin.x,.08,origin.z),1.35,0x75dfff);
 let affected=0;let target=null,targetDist=5.4;for(const e of enemies){if(!e.userData.alive)continue;const d=hero.position.distanceTo(e.position);if(d<targetDist){target=e;targetDist=d}}for(const e of enemies){if(e!==target)continue;if(!e.userData.alive)continue;const d=hero.position.distanceTo(e.position);if(d<5.4){affected++;e.userData.hp-=power;if(e.userData.mixer&&e.userData.clips){const roar=e.userData.clips.find(a=>a.name.toLowerCase()==='roar');if(roar){e.userData.mixer.stopAllAction();e.userData.mixer.clipAction(roar).reset().setLoop(THREE.LoopOnce).play()}}sparkleBurst(new THREE.Vector3(e.position.x,e.position.y+1.4,e.position.z),0xcaa7ff,22);if(e.userData.hp<=0){e.userData.alive=false;e.userData.dispelTime=.55;kills++;coins+=35;toast(`${e.userData.name} dissipé · +35 pièces`)}}}
 if(!affected)toast('Onde astrale libérée');refresh();
}
$('#attack').onclick=()=>castPulse(1);
$('#skill').onclick=()=>{if(energy<30){toast('Énergie insuffisante');return}energy-=30;castPulse(3);const p=hero.position.clone();p.y=.12;magicRing(p,2.5,0xffd88b);sparkleBurst(new THREE.Vector3(p.x,p.y+1,p.z),0xffd88b,75);toast('NOVA ASTRALE · pluie d’étincelles')};
$('#jump').onclick=()=>{if(jumpHeight===0)jumpVelocity=5.8;};
$('#portalUse').onclick=()=>{if(nearPortal&&!portalTransition)usePortal(nearPortal);};
const stick=$('#stick'),knob=$('#knob');let active=false;
let cameraDrag=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX>innerWidth*.38)cameraDrag={x:e.clientX,y:e.clientY};});
renderer.domElement.addEventListener('pointermove',e=>{if(cameraDrag){const dx=e.clientX-cameraDrag.x;cameraDrag.x=e.clientX;cameraDrag.y=e.clientY;hero.rotation.y-=dx*.006}});
renderer.domElement.addEventListener('pointerup',()=>cameraDrag=null);function stickMove(ev){const r=stick.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev;let dx=p.clientX-(r.left+r.width/2),dy=p.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=34;if(len>max){dx=dx/len*max;dy=dy/len*max}move.x=dx/max;move.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`}
stick.addEventListener('pointerdown',e=>{active=true;stick.setPointerCapture(e.pointerId);stickMove(e)});stick.addEventListener('pointermove',e=>{if(active)stickMove(e)});stick.addEventListener('pointerup',()=>{active=false;move={x:0,y:0};knob.style.transform='translate(0,0)'});
$('#pauseBtn').onclick=()=>toast('Pause : utilise les panneaux pour consulter le jeu');
const panel=$('#panel'),body=$('#panelBody');function openPanel(which){panel.classList.remove('hidden');if(which==='content'){$('#panelTitle').textContent='CONTENU DU JEU';body.innerHTML=`<table><tr><th>Élément</th><th>État actuel</th></tr><tr><td>Île 3D explorable</td><td class="yes">Disponible</td></tr><tr><td>Océan, forêt, ruines</td><td class="yes">Disponible</td></tr><tr><td>Personnage humanoïde articulé</td><td class="partial">Rig procédural</td></tr><tr><td>Village : maisons, murs et tours</td><td class="yes">Disponible</td></tr><tr><td>Portail dimensionnel avec transition et commande</td><td class="partial">Démo interactive</td></tr><tr><td>Créatures ennemies avec poursuite et attaques</td><td class="partial">IA de proximité</td></tr><tr><td>PNJ du village</td><td class="yes">3 habitants</td></tr><tr><td>Intérieur de maison accessible</td><td class="partial">Maison de démonstration</td></tr><tr><td>Équipement visuel</td><td class="partial">3 apparences listées</td></tr><tr><td>Attaque et compétence</td><td class="partial">Basiques</td></tr><tr><td>Collision avec obstacles et bord de l’île</td><td class="yes">Disponible</td></tr><tr><td>Animation de course simplifiée</td><td class="partial">Disponible</td></tr><tr><td>Foyer astral et impulsion magique</td><td class="partial">Disponible</td></tr><tr><td>Accélération et freinage</td><td class="yes">Disponible</td></tr><tr><td>Saut et joystick mobile</td><td class="yes">Disponible</td></tr><tr><td>Pièces et quête</td><td class="partial">Démo</td></tr><tr><td>Équipement et apparences</td><td class="planned">À développer</td></tr><tr><td>Guildes et clans</td><td class="planned">À développer</td></tr><tr><td>Multijoueur en ligne</td><td class="planned">À développer</td></tr><tr><td>Deuxième zone dimensionnelle</td><td class="partial">Zone de démonstration</td></tr><tr><td>Histoire complète / dimensions multiples</td><td class="planned">À développer</td></tr></table><p>Ce tableau décrit honnêtement cette version de démonstration. Les éléments « à développer » ne sont pas encore jouables.</p>`}
else if(which==='inventory'){$('#panelTitle').textContent='SAC & ÉQUIPEMENT';body.innerHTML='<table><tr><th>Équipement</th><th>État</th></tr><tr><td>Lame d’Aube (apparence)</td><td class="yes">Équipée</td></tr><tr><td>Bâton astral (apparence)</td><td>À débloquer</td></tr><tr><td>Arc lunaire (apparence)</td><td>À débloquer</td></tr><tr><td>Foyer astral</td><td class="yes">Actif</td></tr><tr><td>Pièces</td><td>'+coins+'</td></tr><tr><td>Éclat d’énergie</td><td>'+energy+' énergie</td></tr><tr><td>Gemmes</td><td>12 (démo)</td></tr></table><p>Les accessoires et apparences supplémentaires seront ajoutés dans une prochaine étape.</p>'}
else{$('#panelTitle').textContent='CARTE DE L’ÎLE';body.innerHTML='<p>Zone actuelle : Île de départ</p><p>◆ Sanctuaire ancien — au nord-ouest</p><p>◆ Forêt côtière — autour de la zone centrale</p><p>◆ Créatures — réparties autour du joueur</p><p>Les autres îles et dimensions ne sont pas encore intégrées.</p>'}}
document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>openPanel(b.dataset.panel));$('#closePanel').onclick=()=>panel.classList.add('hidden');
function blocked(x,z){
 if(insideHouse)return x<66.5||x>73.5||z< -2.7||z>2.7;
 const cx=inRealm?38:0,dx=x-cx;
 if(Math.hypot(dx,z)>13.7)return true;
 for(const o of obstacles){
  const ox=x-o.x,oz=z-o.z;
  if(o.house){
   // Porte située sur la façade avant (orientation de la maison prise en compte).
   const lx=Math.cos(o.rot||0)*ox-Math.sin(o.rot||0)*oz;
   const lz=Math.sin(o.rot||0)*ox+Math.cos(o.rot||0)*oz;
   if(Math.abs(lx)<1.65&&Math.abs(lz)<1.42){if(Math.abs(lx)<.43&&lz>1.05)continue;return true;}
  }else if(ox*ox+oz*oz<(o.r+.40)*(o.r+.40))return true;
 }
 // L'ouverture des deux portails reste libre.
 if(!inRealm&&Math.hypot(x-portal.x,z-portal.z)<1.45)return false;
 if(inRealm&&Math.hypot(x-returnPortal.x,z-returnPortal.z)<1.45)return false;
 return false;
}
async function usePortal(which){
 if(portalCooldown>0||portalTransition||!nearPortal)return;
 portalTransition=true;portalCooldown=2.4;
 const overlay=$('#portalTransition');overlay.classList.add('active');
 $('#portalUse').classList.remove('visible');
 $('#portalTransitionLabel').textContent=which==='enter'?'OUVERTURE DE LA DIMENSION':'RETOUR VERS LE MONDE ORIGINEL';
 await new Promise(resolve=>setTimeout(resolve,520));
 inRealm=which==='enter';
 const dest=inRealm?new THREE.Vector3(38,1.56,4.1):new THREE.Vector3(-3.8,1.5,-7);
 hero.position.copy(dest);velocity.set(0,0,0);move={x:0,y:0};jumpHeight=0;jumpVelocity=0;
 scene.fog.color.set(inRealm?0x332b52:0x78b9cf);scene.background=new THREE.Color(inRealm?0x332b52:0x78b9cf);
 // Réinitialise l'orientation de caméra et donne au joueur une vue vers la zone.
 hero.rotation.y=inRealm?Math.PI:0;
 toast(inRealm?'DIMENSION OBSCURE · Explore le sanctuaire et retrouve la porte rose':'ÎLE ORIGINELLE · Tu es revenu au village');
 await new Promise(resolve=>setTimeout(resolve,260));overlay.classList.remove('active');
 await new Promise(resolve=>setTimeout(resolve,280));portalTransition=false;nearPortal=null;
}

function loop(){
 requestAnimationFrame(loop);
 const dt=Math.min(clock.getDelta(),.04);
 const inputLen=Math.min(1,Math.hypot(move.x,move.y));
 const desired=new THREE.Vector3(move.x,0,move.y);
 if(desired.lengthSq()>0)desired.normalize().multiplyScalar(4.1*inputLen);
 // Accélération progressive et freinage doux plutôt qu'une vitesse instantanée.
 velocity.x=THREE.MathUtils.damp(velocity.x,desired.x,move.x||move.y?7.5:10,dt);
 velocity.z=THREE.MathUtils.damp(velocity.z,desired.z,move.x||move.y?7.5:10,dt);
 const nx=hero.position.x+velocity.x*dt,nz=hero.position.z+velocity.z*dt;
 if(!blocked(nx,hero.position.z))hero.position.x=nx;else velocity.x=0;
 if(!blocked(hero.position.x,nz))hero.position.z=nz;else velocity.z=0;
 const speed=Math.hypot(velocity.x,velocity.z);
 if(speed>.12){
  hero.rotation.y=Math.atan2(velocity.x,velocity.z);
  gaitTime+=dt*(5+speed*1.8);
 }
 // Alternance des jambes et balancement des bras ; petite oscillation du corps.
 const gait=Math.sin(gaitTime)*Math.min(1,speed/1.3);
 for(const leg of legs){leg.hip.rotation.x=gait*leg.side*.62;leg.knee.rotation.x=Math.max(0,-gait*leg.side)*.85;}
 for(const arm of arms){if(!(castTimer>0&&arm.side===1)){arm.shoulder.rotation.x=-gait*arm.side*.32;arm.shoulder.rotation.z=0;arm.elbow.rotation.x=Math.max(0,gait*arm.side)*.35;}}
 if(jumpVelocity!==0||jumpHeight>0){
  jumpHeight=Math.max(0,jumpHeight+jumpVelocity*dt);
  jumpVelocity-=12*dt;
  if(jumpHeight===0)jumpVelocity=0;
 }
 hero.position.y=1.5+jumpHeight+Math.abs(gait)*.025;
 // Petits mouvements de course : inclinaison du torse et oscillation du bassin.
 torso.rotation.x=-Math.abs(gait)*.045;torso.rotation.z=Math.sin(gaitTime*.5)*.025;
 if(portalCooldown>0)portalCooldown=Math.max(0,portalCooldown-dt);
 const nearEntry=Math.hypot(hero.position.x-portal.x,hero.position.z-portal.z)<2.65;
 const nearExit=Math.hypot(hero.position.x-returnPortal.x,hero.position.z-returnPortal.z)<2.65;
 nearPortal=!portalTransition&&(!inRealm&&nearEntry?'enter':(inRealm&&nearExit?'exit':null));
 const portalButton=$('#portalUse');if(nearPortal&&!portalTransition){portalButton.classList.add('visible');portalButton.textContent=nearPortal==='enter'?'TRAVERSER LE PORTAIL':'RETOURNER AU MONDE';$('#hint').textContent='Portail détecté : appuie sur le bouton pour traverser.';}else{portalButton.classList.remove('visible');if(!insideHouse)$('#hint').textContent=inRealm?'Dimension obscure : retrouve le portail rose pour revenir.':'Explore l’île et approche-toi des créatures.';}
 if(castTimer>0)castTimer=Math.max(0,castTimer-dt);
 magicFocus.rotation.y+=dt*1.8;magicFocus.position.y=.68+Math.sin(performance.now()*.004)*.025;focusRing.rotation.z+=dt*2.4;
 for(const e of enemies){if(e.userData.mixer)e.userData.mixer.update(dt);if(e.userData.dispelTime>0){e.userData.dispelTime-=dt;e.scale.multiplyScalar(Math.max(.92,1-dt*1.8));if(e.userData.dispelTime<=0)scene.remove(e)}}
 // Entrée/sortie de maison : transition dans une pièce intérieure dédiée.
 if(!insideHouse&&!inRealm&&Math.hypot(hero.position.x-5,hero.position.z-3.45)<1.35){insideHouse=true;hero.position.set(70,1.5,1.65);velocity.set(0,0,0);toast('Maison : intérieur');}
 if(insideHouse&&Math.hypot(hero.position.x-houseExit.x,hero.position.z-houseExit.z)<1.15){insideHouse=false;hero.position.set(5,1.5,6.6);velocity.set(0,0,0);toast('Retour au village');}
 if(insideHouse){hero.position.x=THREE.MathUtils.clamp(hero.position.x,66.5,73.5);hero.position.z=THREE.MathUtils.clamp(hero.position.z,-2.7,2.7);}
 // PNJ : déplacement léger autour de leur point de vie et interaction à proximité.
 for(const n of npcs){n.userData.phase+=dt*.55;n.position.x=n.userData.home.x+Math.sin(n.userData.phase)*.20;n.position.z=n.userData.home.z+Math.cos(n.userData.phase*.7)*.16;n.userData.marker.rotation.y+=dt*1.4;}
 const nearbyNPC=npcs.find(n=>Math.hypot(hero.position.x-n.position.x,hero.position.z-n.position.z)<1.65);
 if(nearbyNPC&&window.__npcToast!==nearbyNPC.userData.name){window.__npcToast=nearbyNPC.userData.name;toast(`${nearbyNPC.userData.name} · ${nearbyNPC.userData.role} : approche pour parler`)}
 if(!nearbyNPC)window.__npcToast='';
 // IA ennemie : poursuite, attaque à courte portée et délai entre deux attaques.
 for(const e of enemies){
  if(!e.userData.alive||e.userData.dispelTime>0)continue;
  e.userData.attackWait=Math.max(0,(e.userData.attackWait||0)-dt);
  const dx=hero.position.x-e.position.x,dz=hero.position.z-e.position.z,dist=Math.hypot(dx,dz);
  if(dist>1.55&&dist<10){const step=Math.min(1.25*dt,dist-1.35);e.position.x+=dx/dist*step;e.position.z+=dz/dist*step;e.rotation.y=Math.atan2(dx,dz);}
  if(dist<=1.65&&e.userData.attackWait<=0){hp=Math.max(0,hp-6);e.userData.attackWait=1.65;refresh();toast(`${e.userData.name} t'attaque !`);}
 }
 if(hp<=0){toast('Énergie vitale épuisée · réapparition au village');hp=100;hero.position.set(0,1.5,3);refresh();}
 if(comboTimer>0){comboTimer-=dt;if(comboTimer<=0){combo=0;const el=document.querySelector('#combo');if(el)el.textContent=''}}
 for(const p of [portal,returnPortal]){p.ring.rotation.z+=dt*.42;p.innerRing.rotation.z-=dt*.68;p.swirl.rotation.z+=dt*(p===portal?.85:-.72);p.core.material.opacity=.20+Math.sin(performance.now()*.002+p.x)*.09;p.light.intensity=2.1+Math.sin(performance.now()*.003+p.z)*.65;for(const r of p.runes)r.rotation.y+=dt*1.2;for(const sp of p.sparks){sp.userData.a+=dt*(sp.userData.a%2>.8?-.55:.42);sp.position.set(Math.cos(sp.userData.a)*sp.userData.r,1.78+Math.sin(sp.userData.a*1.7)*.95,Math.sin(sp.userData.a)*.07);}}arrivalRing.rotation.z+=dt*.25;realmSigil.rotation.z+=dt*.32;
 for(let i=sparkleEffects.length-1;i>=0;i--){const fx=sparkleEffects[i];fx.life-=dt;const t=Math.max(0,fx.life/fx.max);if(fx.expand){fx.group.scale.setScalar(1+(1-t)*2);fx.group.material.opacity=t}else{for(const p of fx.particles){p.mesh.position.addScaledVector(p.v,dt);p.v.y-=4*dt;p.mesh.material.opacity=t;p.mesh.scale.setScalar(.45+t)}fx.group.rotation.y+=dt*1.4}if(fx.life<=0){scene.remove(fx.group);sparkleEffects.splice(i,1)}}
 camera.position.lerp(new THREE.Vector3(hero.position.x,hero.position.y+3.2,hero.position.z+6.8),1-Math.exp(-4.5*dt));
 camera.lookAt(hero.position.x,hero.position.y+.95,hero.position.z);
 renderer.render(scene,camera);
}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});refresh();$('#loading').querySelector('p').textContent='Activation des portails dimensionnels…';
Promise.allSettled([...environmentPromises,...monsterPromises]).then(()=>{$('#loading').style.display='none'});
setTimeout(()=>{$('#loading').style.display='none'},12000);loop();
