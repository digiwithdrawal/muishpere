let scene;
let camera;
let renderer;

let sphere;
let geometry;
let material;

let analyser;
let dataArray;
let audioContext;

let sphereColor = 0x00ffff;
let bgColor = 0x050505;

let audioStrength = 0;

init();
animate();

function init(){

scene = new THREE.Scene();
scene.background = new THREE.Color(bgColor);

camera = new THREE.PerspectiveCamera(
60,
window.innerWidth/window.innerHeight,
0.1,
100
);

camera.position.z = 4;

renderer = new THREE.WebGLRenderer({
antialias:true
});

renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(
window.innerWidth,
window.innerHeight
);

document.body.appendChild(
renderer.domElement
);

geometry =
new THREE.SphereGeometry(
1.4,
128,
128
);

material =
new THREE.MeshPhysicalMaterial({

color:sphereColor,

metalness:0.1,

roughness:0.15,

transmission:0.15,

clearcoat:1,

emissive:sphereColor,

emissiveIntensity:0.5

});

sphere =
new THREE.Mesh(
geometry,
material
);

scene.add(sphere);

const light1 =
new THREE.PointLight(
0xffffff,
3
);

light1.position.set(
4,
4,
4
);

scene.add(light1);

const light2 =
new THREE.PointLight(
0xffffff,
2
);

light2.position.set(
-4,
-4,
2
);

scene.add(light2);

window.addEventListener(
"resize",
resize
);

document
.getElementById("micBtn")
.addEventListener(
"click",
startMic
);

document
.getElementById("colorBtn")
.addEventListener(
"click",
randomColors
);

document
.getElementById("fullscreenBtn")
.addEventListener(
"click",
fullscreenMode
);

}

async function startMic(){

try{

const stream =
await navigator
.mediaDevices
.getUserMedia({
audio:true
});

audioContext =
new AudioContext();

analyser =
audioContext.createAnalyser();

analyser.fftSize = 512;

const source =
audioContext
.createMediaStreamSource(
stream
);

source.connect(
analyser
);

dataArray =
new Uint8Array(
analyser.frequencyBinCount
);

document
.getElementById("micBtn")
.innerText =
"MIC ACTIVE";

}catch(e){

alert(
"Microphone permission denied."
);

}

}

function getAudioLevel(){

if(!analyser) return;

analyser.getByteFrequencyData(
dataArray
);

let sum = 0;

for(
let i=0;
i<dataArray.length;
i++
){

sum += dataArray[i];

}

audioStrength =
(sum/dataArray.length)/255;

}

function animate(){

requestAnimationFrame(
animate
);

getAudioLevel();

const time =
performance.now()*0.001;

sphere.rotation.y +=
0.004;

sphere.rotation.x +=
0.002;

const pos =
geometry.attributes.position;

for(
let i=0;
i<pos.count;
i++
){

let x = pos.getX(i);
let y = pos.getY(i);
let z = pos.getZ(i);

let length =
Math.sqrt(
x*x+y*y+z*z
);

let nx = x/length;
let ny = y/length;
let nz = z/length;

let wave =

Math.sin(
nx*7 + time*2
)*0.06 +

Math.sin(
ny*9 + time*3
)*0.05 +

Math.sin(
nz*11 + time*4
)*0.05;

let audioWave =
wave *
(
1 +
audioStrength*7
);

let radius =
1.4 +
audioStrength*0.7 +
audioWave;

pos.setXYZ(

i,

nx*radius,

ny*radius,

nz*radius

);

}

pos.needsUpdate=true;

geometry.computeVertexNormals();

material.emissiveIntensity =
0.3 +
(audioStrength*2);

renderer.render(
scene,
camera
);

}

function randomColors(){

const hue =
Math.random()*360;

const bgHue =
Math.random()*360;

sphere.material.color
.set(
`hsl(${hue},100%,60%)`
);

sphere.material.emissive
.set(
`hsl(${hue},100%,60%)`
);

scene.background =
new THREE.Color(
`hsl(${bgHue},80%,8%)`
);

}

function fullscreenMode(){

document.body.classList
.toggle("hideUI");

if(
!document.fullscreenElement
){

document
.documentElement
.requestFullscreen();

}else{

document.exitFullscreen();

}

}

function resize(){

camera.aspect =
window.innerWidth/
window.innerHeight;

camera.updateProjectionMatrix();

renderer.setSize(
window.innerWidth,
window.innerHeight
);

}
