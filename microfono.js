// Todo lo del microfono: activarlo, grabar y dibujar el volumen

let mic;
let fft;
let grabador;

// aqui se guarda lo que grabas
// OJO: esta variable es la que usa mi compañero en su parte de las pistas
let grabacion;

let microActivo = false;
let grabando = false;

function iniciarMicro() {
  // el navegador no deja usar audio hasta que haces clic
  userStartAudio();

  mic = new p5.AudioIn();
  mic.start();

  // 0.8 es el suavizado y 64 el numero de bandas
  fft = new p5.FFT(0.8, 64);
  fft.setInput(mic);

  grabador = new p5.SoundRecorder();
  grabador.setInput(mic);

  microActivo = true;
}

function empezarGrabar() {
  // cada grabacion es un SoundFile nuevo, asi no se pisan las tomas anteriores
  grabacion = new p5.SoundFile();
  grabador.record(grabacion);
  grabando = true;
}

function pararGrabar() {
  grabador.stop();
  grabando = false;
  Selector.añadirToma(grabacion);
}

// 32 barras desde abajo segun las frecuencias
function dibujarBarras() {
  let espectro = fft.analyze();
  let ancho = width / 32;

  noStroke();
  for (let i = 0; i < 32; i++) {
    let valor = espectro[i];
    let alto = map(valor, 0, 255, 0, height - 120);

    // color segun lo alto que llega (umbrales a ojo)
    if (valor > 200) {
      fill(230, 50, 50); // rojo: estas gritando
    } else if (valor > 140) {
      fill(240, 200, 40); // amarillo
    } else {
      fill(60, 200, 90); // verde
    }

    rect(i * ancho + 2, height - alto, ancho - 4, alto);
  }
}

// barra horizontal arriba con el volumen
function dibujarVolumen() {
  let nivel = mic.getLevel();
  let ancho = map(nivel, 0, 0.3, 0, width - 40);
  ancho = constrain(ancho, 0, width - 40);

  // fondo de la barra
  fill(60);
  rect(20, 20, width - 40, 20);

  // volumen
  fill(60, 200, 90);
  rect(20, 20, ancho, 20);

  fill(255);
  textSize(14);
  textAlign(LEFT, CENTER);
  text("Volumen", 20, 55);
}