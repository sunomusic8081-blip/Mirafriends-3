import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Socket } from 'socket.io-client';

type Target = { object: THREE.Group; label: string; action: string };
type Theme = {
  title: string;
  subtitle: string;
  sky: number;
  ground: number;
  accent: number;
  targets: string[];
  npcTargets?: boolean;
};

const THEMES: Record<string, Theme> = {
  'paris-life': {
    title: 'Paris Life', subtitle: 'Conheça cinco moradores de Paris', sky: 0x9db5d8,
    ground: 0x777f85, accent: 0xf5c9dc,
    targets: ['Converse com a moradora da praça', 'Conheça o livreiro', 'Converse com a artista', 'Visite o padeiro', 'Encontre o guia turístico'], npcTargets: true
  },
  'secret-of-kwamis': {
    title: 'Secret of Kwamis', subtitle: 'Recupere cinco fragmentos do templo', sky: 0x19223e,
    ground: 0x444653, accent: 0x7fe5dc,
    targets: ['Fragmento da Criação', 'Fragmento da Proteção', 'Fragmento da Ilusão', 'Fragmento do Tempo', 'Fragmento do Equilíbrio']
  },
  'academy-of-holders': {
    title: 'Academy of Holders', subtitle: 'Participe de três aulas especiais', sky: 0xa9c5db,
    ground: 0x8a8a7f, accent: 0xf1cb79,
    targets: ['Aula de Miraculous', 'Aula de Estratégia', 'Aula dos Guardiões'], npcTargets: true
  },
  'guardians-of-paris': {
    title: 'Guardians of Paris', subtitle: 'Restaure cinco selos mágicos', sky: 0x11182d,
    ground: 0x252b40, accent: 0x80dfd3,
    targets: ['Selo do Norte', 'Selo do Leste', 'Selo do Sul', 'Selo do Oeste', 'Selo Central']
  },
  'silent-tide-island': {
    title: 'Silent Tide Island', subtitle: 'Encontre cinco pistas na ilha', sky: 0x79a9bd,
    ground: 0xb5a17b, accent: 0x8ce7ee,
    targets: ['Mapa rasgado', 'Concha marcada', 'Diário antigo', 'Chave enferrujada', 'Símbolo na rocha']
  },
  'my-magical-world': {
    title: 'My Magical World', subtitle: 'Crie cinco itens para decorar', sky: 0x8e86b7,
    ground: 0x496d63, accent: 0xefc1ff,
    targets: ['Luminária lunar', 'Jardim flutuante', 'Banco mágico', 'Fonte encantada', 'Arco de flores']
  }
};

function mat(color: number, roughness = 0.78, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}
function box(scene: THREE.Scene, x: number, y: number, z: number, w: number, h: number, d: number, color: number, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
function sphere(scene: THREE.Scene, x: number, y: number, z: number, r: number, color: number, detail = 16) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, detail, detail), mat(color, 0.55));
  mesh.position.set(x, y, z); mesh.castShadow = true; scene.add(mesh); return mesh;
}
function cylinder(scene: THREE.Scene, x: number, y: number, z: number, r1: number, r2: number, h: number, color: number, sides = 12) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, sides), mat(color));
  mesh.position.set(x, y, z); mesh.castShadow = true; scene.add(mesh); return mesh;
}
function addTree(scene: THREE.Scene, x: number, z: number, tropical = false) {
  cylinder(scene, x, 1, z, tropical ? 0.18 : 0.23, tropical ? 0.24 : 0.28, 2, 0x79543a, 8);
  if (tropical) {
    for (let i = 0; i < 6; i++) { const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.23, 2.0, 5), mat(0x367f59)); leaf.position.set(x + Math.cos(i * Math.PI / 3) * 0.65, 2.6, z + Math.sin(i * Math.PI / 3) * 0.65); leaf.rotation.z = Math.cos(i * Math.PI / 3) * 0.75; leaf.rotation.x = Math.sin(i * Math.PI / 3) * 0.75; scene.add(leaf); }
  } else {
    sphere(scene, x, 2.15, z, 1.0, 0x447c60); sphere(scene, x - 0.5, 1.9, z + 0.12, 0.68, 0x568d69); sphere(scene, x + 0.48, 1.88, z - 0.12, 0.68, 0x3d7557);
  }
}
function addParis(scene: THREE.Scene, night = false) {
  const wall = night ? 0x32364f : 0xd9c7b6;
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1, z = -10 + Math.floor(i / 2) * 6;
    const x = side * (10 + (i % 3) * 1.5), h = 4 + (i % 3) * 1.1;
    box(scene, x, h / 2, z, 4.2, h, 3.6, wall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.5, 4), mat(night ? 0x20243a : 0x8f5261)); roof.position.set(x, h + 0.65, z); roof.rotation.y = Math.PI / 4; scene.add(roof);
    for (let yy = 1.5; yy < h - 0.5; yy += 1.4) for (let xx of [-1, 1]) box(scene, x + xx * 0.9, yy, z + 1.84, 0.55, 0.75, 0.08, night ? 0xf0c877 : 0x7898b0, false);
  }
  // Eiffel-inspired city landmark, built from simple geometry rather than a placeholder icon.
  const legs = new THREE.Group();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.36, 6.8, 8), mat(0x444957)); leg.position.set(Math.cos(a) * 1.8, 3.4, Math.sin(a) * 1.8); leg.rotation.z = Math.cos(a) * -0.45; leg.rotation.x = Math.sin(a) * 0.45; legs.add(leg); }
  for (const y of [1.1, 3.1, 5.4]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(y === 5.4 ? 0.55 : y === 3.1 ? 1.05 : 1.65, 0.08, 6, 24), mat(0x555d6a)); ring.rotation.x = Math.PI / 2; ring.position.y = y; legs.add(ring); }
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.3, 8), mat(0x555d6a)); top.position.y = 7.5; legs.add(top); legs.position.set(0, 0, -13); scene.add(legs);
}
function addEnvironment(scene: THREE.Scene, gameId: string) {
  if (gameId === 'paris-life') {
    addParis(scene); box(scene, 0, 0.15, 0, 11, 0.3, 11, 0xb0a28d); for (const [x,z] of [[-7,-5],[7,-5],[-7,6],[7,6]] as number[][]) addTree(scene,x,z);
    cylinder(scene,-3,0.7,1,0.8,0.9,1.4,0x777c85); cylinder(scene,3,0.7,1,0.8,0.9,1.4,0x777c85);
  } else if (gameId === 'secret-of-kwamis') {
    // Ruined temple courtyard with columns, steps, and a central shrine.
    box(scene,0,0.35,0,12,0.7,12,0x67616a);
    for (let x of [-5,5]) for (let z of [-5,5]) { cylinder(scene,x,1.8,z,0.42,0.6,3.0,0xb7a58b,12); cylinder(scene,x,3.45,z,0.7,0.7,0.25,0xc6b79f,12); }
    box(scene,0,1.1,-5,10,0.35,0.8,0x9e8f83); box(scene,0,1.45,-5,8.8,0.35,0.8,0xa99a85);
    box(scene,0,0.75,-1.8,4.8,0.65,3.2,0x8a7d70); box(scene,0,1.5,-1.8,3.5,0.9,2.2,0xb9a78d);
    for(let i=0;i<4;i++) cylinder(scene,-7+i*4,0.65,7,0.45,0.5,1.3,0x8d857c,8);
  } else if (gameId === 'academy-of-holders') {
    box(scene,0,0.2,0,15,0.4,14,0x9f9b86);
    box(scene,0,2.7,-8,18,5.4,2.2,0xd8d0bd); box(scene,0,5.6,-8,19,0.5,2.8,0x6a7890);
    for(let x of [-6,-3,0,3,6]) { box(scene,x,1.4,-6.7,1.3,0.18,0.7,0x654e3b); box(scene,x,0.8,-6.7,0.13,1.2,0.13,0x493b32); }
    box(scene,0,0.7,-4.2,4.5,0.4,0.9,0x795a43); addTree(scene,-9,3); addTree(scene,9,3);
  } else if (gameId === 'guardians-of-paris') {
    addParis(scene,true); box(scene,0,0.1,0,18,0.2,18,0x30354a);
    for (let z of [-7,0,7]) { box(scene,0,0.35,z,5,0.5,3,0x4b5067); }
    for(let x of [-8,8]) for(let z of [-6,1,7]) { cylinder(scene,x,2,z,0.12,0.18,4,0x343a50,8); sphere(scene,x,4.1,z,0.35,0xf2d58b); }
  } else if (gameId === 'silent-tide-island') {
    box(scene,0,0.05,0,34,0.1,34,0x3c9ba8,false); const beach = new THREE.Mesh(new THREE.CircleGeometry(12,48),mat(0xd6c18e)); beach.rotation.x=-Math.PI/2; beach.position.set(0,0.13,0); scene.add(beach);
    const island = new THREE.Mesh(new THREE.ConeGeometry(7,4,7),mat(0x577e59)); island.position.set(0,2,-7); scene.add(island);
    for(const [x,z] of [[-8,5],[8,5],[-7,-7],[7,-8]] as number[][]) addTree(scene,x,z,true);
    cylinder(scene,0,0.7,8,0.35,0.45,1.4,0x8a6548,8); box(scene,0,1.45,8,3.2,0.18,0.8,0x9b7851);
  } else {
    box(scene,0,0.05,0,40,0.1,40,0x52795f,false);
    for(let x=-10;x<=10;x+=5) for(let z=-10;z<=10;z+=5) { const flower=sphere(scene,x,0.48,z,0.25,0xf2c5fb); flower.scale.set(1,0.55,1); sphere(scene,x,0.63,z,0.09,0xffe6a5); }
    for(const [x,z] of [[-9,-8],[9,-8],[-9,8],[9,8]] as number[][]) addTree(scene,x,z);
    cylinder(scene,0,0.38,0,1.9,2.2,0.75,0x8e82aa,24); const water=new THREE.Mesh(new THREE.CylinderGeometry(1.55,1.55,0.1,32),new THREE.MeshStandardMaterial({color:0x70d9ed,emissive:0x2a8299,emissiveIntensity:0.5,transparent:true,opacity:0.85})); water.position.set(0,0.82,0); scene.add(water);
  }
}
function makeTarget(scene: THREE.Scene, gameId: string, index: number, x: number, z: number, accent: number): Target {
  const group = new THREE.Group();
  const glow = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.45, metalness: 0.35, roughness: 0.3 });
  const dark = mat(0x353b4c);
  if (gameId === 'paris-life' || gameId === 'academy-of-holders') {
    const palettes = gameId === 'paris-life' ? [0xefb5c6,0x668da9,0x9472a4,0xd5a34e,0x729c81] : [0x6e90bd,0x9a78b7,0x6b9d83];
    const colors = [0xe5b38e,0x8e5b45,0xd6a778,0xe1b995,0x9f6d4b];
    group.position.set(x,0,z);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34,0.45,4,8),mat(palettes[index%palettes.length])); body.position.y=0.8; group.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27,16,12),mat(colors[index%colors.length])); head.position.y=1.48; group.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.275,16,10,0,Math.PI*2,0,Math.PI*.52),mat([0x342c39,0x594238,0x443b31][index%3])); hair.position.y=1.56; group.add(hair);
    const marker = new THREE.Mesh(new THREE.TorusGeometry(0.55,0.045,8,32),new THREE.MeshBasicMaterial({color:accent})); marker.rotation.x=Math.PI/2; marker.position.y=0.08; group.add(marker);
    group.userData.npc = true;
  } else if (gameId === 'secret-of-kwamis') {
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.65,1),glow); shard.position.y=1.15; group.add(shard);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68,0.78,0.35,6),dark); base.position.y=0.2; group.add(base);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95,0.035,8,36),new THREE.MeshBasicMaterial({color:accent})); halo.rotation.x=Math.PI/2; halo.position.y=0.24; group.add(halo);
  } else if (gameId === 'guardians-of-paris') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9,0.12,8,40),glow); ring.rotation.x=Math.PI/2; ring.position.y=0.2; group.add(ring);
    const rune = new THREE.Mesh(new THREE.OctahedronGeometry(0.42),glow); rune.position.y=0.85; group.add(rune);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.58,0.45,8),dark); pillar.position.y=0.05; group.add(pillar);
  } else if (gameId === 'silent-tide-island') {
    if(index===0){const map=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.08,0.65),mat(0xe9d49a));map.position.y=0.65;map.rotation.y=.4;group.add(map);}
    else if(index===1){const shell=new THREE.Mesh(new THREE.SphereGeometry(.55,14,10),mat(0xd9b7a6));shell.scale.set(.9,.65,1.15);shell.position.y=.55;group.add(shell);}
    else if(index===2){const book=new THREE.Mesh(new THREE.BoxGeometry(.8,.18,.65),mat(0x654e43));book.position.y=.55;group.add(book);const pages=new THREE.Mesh(new THREE.BoxGeometry(.72,.035,.57),mat(0xe3d2a8));pages.position.y=.66;group.add(pages);}
    else if(index===3){const key=new THREE.Mesh(new THREE.TorusGeometry(.23,.07,8,20),mat(0x9a8d67));key.position.y=.5;group.add(key);const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.42,8),mat(0x9a8d67));shaft.position.set(.25,.5,0);group.add(shaft);}
    else {const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.7),mat(0x687b7b));rock.position.y=.6;group.add(rock);const sigil=new THREE.Mesh(new THREE.TorusGeometry(.32,.05,6,24),glow);sigil.position.y=1.15;group.add(sigil);}
    const glowRing=new THREE.Mesh(new THREE.TorusGeometry(.78,.035,6,28),new THREE.MeshBasicMaterial({color:accent}));glowRing.rotation.x=Math.PI/2;glowRing.position.y=.12;group.add(glowRing);
  } else {
    if(index===0){const lamp=new THREE.Group();const stem=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,1.4,8),mat(0xc4a76f));stem.position.y=.8;lamp.add(stem);const orb=new THREE.Mesh(new THREE.SphereGeometry(.3,12,10),glow);orb.position.y=1.6;lamp.add(orb);group.add(lamp);}
    else if(index===1){for(let k=0;k<3;k++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.42,12,10),mat([0x5cae83,0x70c895,0x428a70][k]));leaf.position.set((k-1)*.35,.65+k*.18,0);group.add(leaf);}}
    else if(index===2){const seat=new THREE.Mesh(new THREE.BoxGeometry(1.2,.2,.5),mat(0x9b6b54));seat.position.y=.45;group.add(seat);for(let side of [-1,1]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.1,.4,.1),mat(0x6e5145));leg.position.set(side*.45,.2,0);group.add(leg);}}
    else if(index===3){const basin=new THREE.Mesh(new THREE.CylinderGeometry(.7,.85,.35,20),mat(0xb3a2c8));basin.position.y=.3;group.add(basin);const water=new THREE.Mesh(new THREE.CylinderGeometry(.54,.54,.07,20),glow);water.position.y=.53;group.add(water);const jet=new THREE.Mesh(new THREE.ConeGeometry(.16,.75,12),glow);jet.position.y=.95;group.add(jet);}
    else {for(let k=0;k<5;k++){const petal=new THREE.Mesh(new THREE.SphereGeometry(.26,12,10),mat([0xf3b6da,0xd9aef6,0xffd48c,0x9fdbcf,0xf1aeb0][k]));petal.position.set(Math.cos(k*Math.PI*2/5)*.45,.7,Math.sin(k*Math.PI*2/5)*.45);group.add(petal);}const center=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),mat(0xffe5a3));center.position.y=.72;group.add(center);}
  }
  group.position.set(x,0,z); group.userData.label = THEMES[gameId].targets[index]; scene.add(group);
  return { object: group, label: THEMES[gameId].targets[index], action: gameId === 'my-magical-world' ? 'item colocado no seu mundo' : 'objetivo concluído' };
}

export default function GameScene({ gameId, onComplete, onProgress, socket, lobbyId }: {
  gameId: string; onComplete: (score: number) => void; onProgress?: (score: number) => void;
  socket?: Socket | null; lobbyId?: string | null;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [hint, setHint] = useState('Explore o cenário. Aproxime-se de um objetivo e pressione E.');
  const [near, setNear] = useState(false);
  const [journal, setJournal] = useState<string[]>([]);
  const [inventory, setInventory] = useState<string[]>([]);
  const config = THEMES[gameId] || THEMES['paris-life'];

  useEffect(() => {
    if (!mount.current) return;
    const host = mount.current;
    setCount(0);setJournal([]);setInventory([]);
    let renderer: THREE.WebGLRenderer;
    let active = true;
    let frame = 0;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(config.sky); scene.fog = new THREE.Fog(config.sky, 24, 58);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 100); camera.position.set(0, 6, 10);
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' }); }
    catch { setHint('Este dispositivo não disponibilizou WebGL. Tente um navegador atualizado com aceleração gráfica.'); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; host.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3b4050, 1.9));
    const sun = new THREE.DirectionalLight(0xffffff, gameId === 'guardians-of-paris' ? 1.1 : 2.2); sun.position.set(8, 15, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60,60), mat(config.ground)); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
    addEnvironment(scene, gameId);

    const player = new THREE.Group();
    const playerBody = new THREE.Mesh(new THREE.CapsuleGeometry(.38,.72,4,10),mat(0xf5efff,.4,.1)); playerBody.position.y=.9; playerBody.castShadow=true; player.add(playerBody);
    const playerHead = new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),mat(0xe6b99d)); playerHead.position.y=1.55; player.add(playerHead);
    const aura = new THREE.Mesh(new THREE.TorusGeometry(.58,.045,8,32),new THREE.MeshStandardMaterial({color:config.accent,emissive:config.accent,emissiveIntensity:.8})); aura.rotation.x=Math.PI/2; aura.position.y=.08; player.add(aura); player.position.set(0,0,5); scene.add(player);

    const targets: Target[] = [];
    const n = config.targets.length;
    for(let i=0;i<n;i++){
      const angle=(i/n)*Math.PI*2-Math.PI/2;
      const radius=gameId==='paris-life'?9:gameId==='academy-of-holders'?6.5:8.5;
      const x=Math.cos(angle)*radius, z=Math.sin(angle)*radius-1;
      targets.push(makeTarget(scene,gameId,i,x,z,config.accent));
    }
    const remotePlayers = new Map<string,THREE.Group>();
    const onRemote=(p:any)=>{
      if(!p?.userId||!p.state)return;let model=remotePlayers.get(p.userId);
      if(!model){model=new THREE.Group();const b=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.62,4,8),mat(0x9bd8f3));b.position.y=.8;model.add(b);scene.add(model);remotePlayers.set(p.userId,model);}
      if(Number.isFinite(p.state.x))model.position.x=THREE.MathUtils.clamp(p.state.x,-22,22);
      if(Number.isFinite(p.state.z))model.position.z=THREE.MathUtils.clamp(p.state.z,-22,22);
    };
    if(socket&&lobbyId){socket.emit('game:watch',lobbyId);socket.on('game:heartbeat',onRemote);}

    const keys=new Set<string>();
    const targetsDone=new Set<number>();
    const keydown=(e:KeyboardEvent)=>{const key=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','e',' '].includes(key)){e.preventDefault();keys.add(key);if(key==='e'||key===' ')interact();}};
    const keyup=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown',keydown); window.addEventListener('keyup',keyup);
    let lastNear=false, lastSync=0, finished=false;
    function interact(){
      let closest=-1, distance=3.1;
      targets.forEach((t,i)=>{if(targetsDone.has(i))return;const d=t.object.position.distanceTo(player.position);if(d<distance){distance=d;closest=i;}});
      if(closest<0){setHint('Chegue mais perto de uma pessoa, pista, selo ou item para interagir.');return;}
      const t=targets[closest];targetsDone.add(closest);
      const progress=targetsDone.size;
      if(gameId==='my-magical-world'){
        // Turn the selected blueprint into a placed decoration in the player's garden.
        const placed=t.object.clone(true);placed.position.set(-3.2+progress*1.45,0,-1.5);placed.scale.setScalar(.42);placed.userData.placed=true;scene.add(placed);
      }
      t.object.visible=false;setCount(progress);
      const dialogueByGame:Record<string,string[]>={
        'paris-life':['“Bonjour! Que bom encontrar alguém novo na praça. Seja bem-vindo a Paris!”','“Bem-vindo à livraria! Cada livro guarda uma aventura diferente.”','“Estou preparando uma exposição. Qual história você gostaria de ver?”','“O pão acabou de sair do forno. Obrigado por visitar a nossa padaria!”','“Posso mostrar os caminhos mais bonitos da cidade. Continue explorando!”'],
        'academy-of-holders':['“Aula de Miraculous: cada joia está ligada a um conceito e a um Kwami.”','“Aula de Estratégia: observe o cenário e escolha o momento certo para agir.”','“Aula dos Guardiões: proteger também significa respeitar escolhas e responsabilidades.”']
      };
      const line=dialogueByGame[gameId]?.[closest]||`${t.label}: ${gameId==='secret-of-kwamis'?'fragmento recuperado e guardado no inventário.':gameId==='guardians-of-paris'?'o selo foi restaurado e a energia estabilizou.':gameId==='silent-tide-island'?'pista registrada no diário da ilha.':'objetivo descoberto.'}`;
      if(gameId==='secret-of-kwamis'||gameId==='silent-tide-island'||gameId==='guardians-of-paris'||gameId==='my-magical-world')setInventory(v=>[...v,t.label]);
      const completedText=gameId==='paris-life'?'Você conheceu':gameId==='academy-of-holders'?'Você participou de':gameId==='my-magical-world'?'Você colocou':'Você concluiu';
      setHint(`${completedText}: ${t.label}. ${progress}/${n}`);setJournal(v=>[...v,`${t.label} — ${line}`]);onProgress?.(progress*100/n);
      if(lobbyId&&socket){socket.emit('games:lobby',{lobbyId,event:{type:gameId==='my-magical-world'?'item_placed':gameId==='paris-life'||gameId==='academy-of-holders'?'dialogue_choice':'objective_completed',gameId,objective:closest+1,progress,label:t.label}});}
      if(progress===n&&!finished){finished=true;setHint('Objetivo concluído! Seu progresso foi registrado.');onComplete(n*100);}
    }
    const clock=new THREE.Clock();
    const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};
    resize();const ro=new ResizeObserver(resize);ro.observe(host);
    const animate=()=>{
      if(!active)return;frame=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),speed=5*dt;
      if(keys.has('w')||keys.has('arrowup'))player.position.z-=speed;if(keys.has('s')||keys.has('arrowdown'))player.position.z+=speed;
      if(keys.has('a')||keys.has('arrowleft'))player.position.x-=speed;if(keys.has('d')||keys.has('arrowright'))player.position.x+=speed;
      player.position.x=THREE.MathUtils.clamp(player.position.x,-22,22);player.position.z=THREE.MathUtils.clamp(player.position.z,-22,22);
      camera.position.lerp(new THREE.Vector3(player.position.x,player.position.y+6.2,player.position.z+9.4),.075);camera.lookAt(player.position.x,player.position.y+.6,player.position.z);
      targets.forEach((t,i)=>{if(!targetsDone.has(i)){t.object.rotation.y+=dt*.22;if(gameId==='secret-of-kwamis'||gameId==='guardians-of-paris')t.object.position.y=.06+Math.sin(clock.elapsedTime*1.4+i)*.09;}});
      const close=targets.some((t,i)=>!targetsDone.has(i)&&t.object.position.distanceTo(player.position)<3.1);if(close!==lastNear){lastNear=close;setNear(close);}
      aura.rotation.z+=dt*.55;
      if(socket&&lobbyId&&clock.elapsedTime-lastSync>.35){socket.emit('game:heartbeat',{lobbyId,state:{x:player.position.x,z:player.position.z}});lastSync=clock.elapsedTime;}
      renderer.render(scene,camera);
    };
    animate();
    return()=>{active=false;cancelAnimationFrame(frame);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);if(socket)socket.off('game:heartbeat',onRemote);ro.disconnect();renderer.dispose();renderer.domElement.remove();scene.traverse(o=>{const mesh=o as THREE.Mesh;if(mesh.geometry)mesh.geometry.dispose();const material=mesh.material;if(Array.isArray(material))material.forEach(m=>m.dispose());else if(material)material.dispose();});};
  },[gameId,socket,lobbyId]);

  const pulse=(key:string)=>{window.dispatchEvent(new KeyboardEvent('keydown',{key}));window.setTimeout(()=>window.dispatchEvent(new KeyboardEvent('keyup',{key})),180);};
  return <div className="game-wrap"><div ref={mount} className="game-canvas"/><div className="game-hud"><div><strong>{config.title}</strong><span>{config.subtitle}</span></div><b>{count}/{config.targets.length}</b></div><div className="game-hint">{near?'✨ Há algo para interagir. ':''}{hint}</div>{(journal.length>0||inventory.length>0)&&<aside className="game-journal"><b>{gameId==='silent-tide-island'?'Diário de investigação':gameId==='secret-of-kwamis'?'Inventário de fragmentos':gameId==='my-magical-world'?'Decorações colocadas':'Registro da aventura'}</b>{inventory.map((item,i)=><small key={`i-${i}`}>◆ {item}</small>)}{journal.slice(-2).map((item,i)=><small key={`j-${i}`}>{item}</small>)}</aside>}<div className="game-controls"><button onClick={()=>pulse('w')}>↑</button><div><button onClick={()=>pulse('a')}>←</button><button onClick={()=>pulse('s')}>↓</button><button onClick={()=>pulse('d')}>→</button></div><button className="primary" onClick={()=>pulse('e')}>Interagir</button></div></div>;
}
