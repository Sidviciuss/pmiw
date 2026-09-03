// variables globales (:
let bgLayers = [];
let animRun = [];
let animSpin = [];
let logoImg;

const TOTAL_FRAMES_RUN = 6;
const TOTAL_FRAMES_SPIN = 5;
const TOTAL_BG_LAYERS = 2;

// estado inicial
let gameState = "RUNNING";

// propiedades de Crash bandicoot
let crashX = -64;
let crashY = 420;
let crashVy = 0;
let gravity = 0.6;

// manejo temporal y animación de personaje
let currentFrameIndex = 0;
let animationTimer = 0;
let cameraX = 0;

// propiedades del Logo y Caída
let logoX = 400;
let logoY = -150;
let logoVy = 0;
let logoTargetY = 320;

// Manejo temporal con millis()
let shakeTimer = 0;
let shakeDuration = 400;

function preload() {
  for (let i = 0; i < TOTAL_FRAMES_RUN; i++) {
    animRun.push(loadImage(`assets/crash_run_${i}.png`));
  }

  for (let i = 0; i < TOTAL_FRAMES_SPIN; i++) {
    animSpin.push(loadImage(`assets/crash_spin_${i}.png`));
  }

  let velocidades = [0.2, 0.7];
  for (let i = 0; i < TOTAL_BG_LAYERS; i++) {
    let imgCapa = loadImage(`assets/bg_layer_${i}.png`);
    bgLayers.push({ img: imgCapa, speed: velocidades[i] });
  }

  logoImg = loadImage('assets/crash_logo.png');
}

function setup() {
  createCanvas(800, 600);
  imageMode(CENTER);
}

function draw() {
  background(20);
  push();
  if (gameState === "IMPACT_SHAKE") {
    let shakeOffsetX = random(-8, 8);
    let shakeOffsetY = random(-8, 8);
    translate(shakeOffsetX, shakeOffsetY);
  }

  dibujarParallax(bgLayers, cameraX);
  actualizarSecuenciaCinematica();

  if (gameState === "RUNNING" || gameState === "JUMP_SPIN") {
    let animActual = (gameState === "RUNNING") ? animRun : animSpin;
    let velFrame = (gameState === "RUNNING") ? 80 : 40;
    reproducirAnimacion(animActual, crashX, crashY, 2.5, velFrame);
  }

  if (gameState === "LOGO_FALL" || gameState === "IMPACT_SHAKE" || gameState === "FINISHED") {
    image(logoImg, logoX, logoY, 300, 150);
  }

  pop();

  dibujarInterfaz();
}

function actualizarSecuenciaCinematica() {
  switch (gameState) {
    case "RUNNING":
      crashX += 4;
      cameraX += 4;
      
      if (crashX >= 350) {
        gameState = "JUMP_SPIN";
        crashVy = -12;
        currentFrameIndex = 0;
      }
      break;

    case "JUMP_SPIN":
      crashX += 5;
      crashY += crashVy;
      crashVy += gravity;
      cameraX += 3;

    if (crashY >= 420) {
    crashY = 420;
    crashVy = 0;
  }

      if (crashX > width + 64) {
        gameState = "LOGO_FALL";
      }
      break;

    case "LOGO_FALL":
      logoY += logoVy;
      logoVy += gravity * 1.5;

      if (logoY >= logoTargetY) {
        logoY = logoTargetY;
        gameState = "IMPACT_SHAKE";
        shakeTimer = millis();
      }
      break;

    case "IMPACT_SHAKE":
      if (millis() - shakeTimer >= shakeDuration) {
        gameState = "FINISHED";
      }
      break;

    case "FINISHED":
      break;
  }
}

function reproducirAnimacion(framesArray, x, y, escala, velocidadFrame) {
  animationTimer += deltaTime;
  if (animationTimer >= velocidadFrame) {
    currentFrameIndex++;
    animationTimer = 0;
  }
  let frameToDraw = currentFrameIndex % framesArray.length;
  image(framesArray[frameToDraw], x, y, framesArray[0].width * escala, framesArray[0].height * escala);
}

function dibujarParallax(capas, camX) {
  push();
  imageMode(CORNER);

  for (let i = 0; i < capas.length; i++) {
    let layer = capas[i];
    let xOffset = (-camX * layer.speed) % width;
    if (xOffset > 0) xOffset -= width;
    image(layer.img, xOffset, 0, width, height);
    image(layer.img, xOffset + width, 0, width, height);
  }

  pop();
}

function keyPressed() {
  if (key === 'r' || key === 'R') {
    gameState = "RUNNING";
    crashX = -64;
    crashY = 420;
    crashVy = 0;
    cameraX = 0;
    logoY = -150;
    logoVy = 0;
    currentFrameIndex = 0;
    animationTimer = 0;
  }
}

function dibujarInterfaz() {
  fill(255);
  textSize(14);
  textAlign(LEFT);
  text(`Presiona 'R' para reiniciar la animación`, 20, 50);
}