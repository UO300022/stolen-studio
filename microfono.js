// micro
let mic;
let fft;
let grabador;

// grabacion micro
let grabacion;

let microActivo = false;
let grabando = false;
let tomaCancelada = false;

function iniciarMicro() {
  userStartAudio();

  mic = new p5.AudioIn();
  mic.start();

  fft = new p5.FFT(0.8, 64);
  fft.setInput(mic);

  grabador = new p5.SoundRecorder();
  grabador.setInput(mic);

  microActivo = true;
}

// grabar
function empezarGrabar() {
  grabacion = new p5.SoundFile();
  golpesGrabando = [];
  grabador.record(grabacion, 0, guardarToma);
  grabando = true;
}

function pararGrabar() {
  grabador.stop();
  grabando = false;
}

// guardar toma
function guardarToma() {
  // cancelada
  if (tomaCancelada == true) {
    tomaCancelada = false;
    return;
  }

  añadirToma(grabacion, golpesGrabando);
}

// barras
function dibujarBarras() {
  let espectro = fft.analyze();
  let ancho = width / 32;

  noStroke();
  for (let i = 0; i < 32; i++) {
    let valor = espectro[i];
    let alto = map(valor, 0, 255, 0, height - 240);

    if (valor > 200) {
      fill(230, 50, 50);
    } else if (valor > 140) {
      fill(240, 200, 40);
    } else {
      fill(60, 200, 90);
    }

    rect(i * ancho + 2, height - alto, ancho - 4, alto);
  }
}

// volumen
function dibujarVolumen() {
  let nivel = mic.getLevel();
  let ancho = map(nivel, 0, 0.3, 0, width - 40);
  ancho = constrain(ancho, 0, width - 40);

  fill(60);
  rect(20, 20, width - 40, 20);

  fill(60, 200, 90);
  rect(20, 20, ancho, 20);

  fill(255);
  textSize(14);
  textAlign(LEFT, CENTER);
  text("Volumen", 20, 55);
}