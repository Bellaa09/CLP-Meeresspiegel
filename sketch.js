// ==============================
// GLOBALE SKALIERUNG
// ==============================
let RES_SCALE = 1;
const BASE_W = 270;
const BASE_H = 480;

// ==============================
// DATEN
// ==============================
let jahre = [1993, 2000, 2005, 2010, 2024];
let schäden = [0, 22, 40, 53, 95]; // Werte 0-100

// ==============================
// VARIABLEN
// ==============================
let currentIndex = 0;
let yearDuration = 3000;
let lastUpdate = 0;

let img1, img2;

let scaleAnim = 1;
let scaleTarget = 1;
let scaleSpeed = 0.04;

let waterHeight = 0; // Start unten
let waterAlpha = 200; // Anfangs leicht transparent
let animationStart = 0;

// Offsets für Text
let leftOffsetX = 0;
let rightTextOffsetX = 0;

// Startzeiten und Dauer für Ease-Out Animation
let leftStartTime = 14500;   
let leftDuration = 1000;     
let rightStartTime = 14700;  
let rightDuration = 1000;    

let waveOffset = 0; // Zeit-Offset für lila Wellen

// ==============================
// PRELOAD
// ==============================
function preload() {
  img1 = loadImage('Verlauf_CLP.png');
  img2 = loadImage('QR.png');
}

// ==============================
// SETUP
// ==============================
function setup() {
  pixelDensity(window.devicePixelRatio || 1);
  createCanvas(BASE_W * RES_SCALE, BASE_H * RES_SCALE);
  animationStart = millis();
}

// ==============================
// EASE FUNCTIONS
// ==============================
function easeOutQuad(t) {
  return t * (2 - t);
}

// ==============================
// DRAW
// ==============================
function draw() {
  background(5, 10, 30);
  push();
  scale(RES_SCALE);

  let elapsed = millis() - animationStart;
  
  // ===============================
// Lila Wellenanimation: ganze Canvas-Höhe, bewegt, verschwindet nach 15s
// ===============================
let waveLayers = 20;      // Anzahl horizontaler Wellen
let segments = 80;        // Punkte pro Welle
let baseAmplitude = 5;    // Grundhöhe der Wellen
let waveOffset = 0;       // globale Verschiebung für Bewegung

if (elapsed <= 15000) {
  for (let w = 0; w < waveLayers; w++) {
    let yBase = map(w, 0, waveLayers - 1, 0, BASE_H); // vertikale Position
    let amplitude = baseAmplitude + w * 0.5;          // unterschiedliche Höhe

    stroke(135, 40, 200); // lila
    strokeWeight(2);
    noFill();
    beginShape();
    for (let i = 0; i <= segments; i++) {
      let x = map(i, 0, segments, 0, BASE_W);
      // Welle = Sinus + horizontale Bewegung über waveOffset + leichte Variation pro Welle
      let y = yBase + sin(i * 0.3 + waveOffset + w * 0.2 + elapsed * 0.002) * amplitude;
      vertex(x, y);
    }
    endShape();
  }

  // Wellen horizontal animieren
  waveOffset += 0.05; // Geschwindigkeit der horizontalen Wellenbewegung
}



  // ------------------------------
  // Jahreswechsel
  // ------------------------------
  if (millis() - lastUpdate > yearDuration) {
    lastUpdate = millis();
    currentIndex = (currentIndex + 1) % jahre.length;
    scaleAnim = 1;
    scaleTarget = 1;
  }

  scaleAnim += (scaleTarget - scaleAnim) * scaleSpeed;

  // ------------------------------
  // Wasserstand Animation nur die ersten 15 Sekunden
  // ------------------------------
  if (elapsed <= 15000) {
    let targetHeight = map(schäden[currentIndex], 0, 100, 0, BASE_H);
    waterHeight += (targetHeight - waterHeight) * 0.05;
  }

  // Fade-out des Wassers nach 15 Sekunden
  if (elapsed >= 15000) {
    let t = (elapsed - 15000) / 5000; // 5 Sekunden Fade
    t = constrain(t, 0, 1);
    waterAlpha = lerp(200, 0, t);
    waterHeight = lerp(waterHeight, 0, t);
  }

  // ------------------------------
  // Wasserstand zeichnen
  // ------------------------------
  if (waterHeight > 0) {
    noStroke();
    //fill(135, 40, 200, waterAlpha); // lila
    fill(135, 40, 200); // lila
    rect(0, BASE_H - waterHeight, BASE_W, waterHeight);
  }

  // ------------------------------
  // Verlauf-Bild über Wasser
  // ------------------------------
  imageMode(CORNER);
  image(img1, 0, 0, BASE_W, BASE_H);

  // ------------------------------
  // Text Offsets mit Ease-Out
  // ------------------------------
  if (elapsed >= leftStartTime) {
    let t = (elapsed - leftStartTime) / leftDuration;
    leftOffsetX = -250 * easeOutQuad(constrain(t, 0, 1));
  }
  if (elapsed >= rightStartTime) {
    let t = (elapsed - rightStartTime) / rightDuration;
    rightTextOffsetX = 300 * easeOutQuad(constrain(t, 0, 1));
  }

  // ------------------------------
  // Text + Balken
  // ------------------------------
  let barAlpha = 255;
  if (elapsed >= 15000) barAlpha = max(0, 255 - ((elapsed - 15000) / 1000) * 255);

  textFont('sans-serif');

  // Linker Textblock
  fill(5, 10, 30, barAlpha);
  noStroke();
  rect(13 + leftOffsetX, 96, 186, 22);

  fill(240, 255, 76);
  textSize(14);
  textLeading(18);
  textStyle(NORMAL);
  textAlign(LEFT, TOP);
  text("stieg der Meeresspiegel auf", 20 + leftOffsetX, 100);

  textSize(70);
  textStyle(BOLD);
  text(jahre[currentIndex], 15 + leftOffsetX, 30);

  // Rechter Textblock
  fill(5, 10, 30, barAlpha);
  rect(164 + rightTextOffsetX, 271, 97, 22);

  push();
  scale(scaleAnim);
  fill(240, 255, 76);
  textSize(70);
  textAlign(RIGHT, TOP);
  textStyle(BOLD);
  text(schäden[currentIndex], 255 + rightTextOffsetX, 205);
  pop();

  fill(240, 255, 76);
  textSize(14);
  textLeading(18);
  textStyle(NORMAL);
  textAlign(RIGHT, TOP);
  text("Millimeter an.", 255 + rightTextOffsetX, 275);


  // ------------------------------
  // QR-Code Animation in 5 Stufen von Sekunde 15 bis 20
  // ------------------------------
  let qrX = BASE_W / 2 - 60;
  let qrY;

  if (elapsed >= 15000 && elapsed <= 20000) {
    let step = floor((elapsed - 15000) / 1000); // 5 Sekunden in 6 Stufen
    let steps = 6;
    qrY = lerp(BASE_H + 120, BASE_H / 2 - 60, step / (steps - 1));
  } else if (elapsed > 20000 && elapsed <= 25000) {
    qrY = BASE_H / 2 - 60;
  }

  if (elapsed >= 15000) {
    imageMode(CORNER);
    tint(240, 255, 76);
    image(img2, qrX, qrY, 120, 120);
    tint(255);
  }

  // ------------------------------
  // Loop nach 25 Sekunden
  // ------------------------------
  if (elapsed > 25000) {
    animationStart = millis();
    leftOffsetX = 0;
    rightTextOffsetX = 0;
    currentIndex = 0;
    waterHeight = 0;
    waterAlpha = 200;
  }

  pop();
}
