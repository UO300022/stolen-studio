// efectos
let nombresEfectos = ["ninguno", "eco", "catedral", "radio", "distorsion"];
let eco;
let catedral;
let radio;
let distorsion;

// crear
function crearEfectos() {
  eco = new p5.Delay();
  eco.delayTime(0.3);
  eco.feedback(0.4);
  eco.drywet(0.4);

  catedral = new p5.Reverb();
  catedral.set(5, 2);
  catedral.drywet(0.5);

  // telefono
  radio = new p5.BandPass();
  radio.freq(1500);
  radio.res(2);
  radio.amp(2);

  distorsion = new p5.Distortion(0.3, "4x");
  distorsion.amp(0.6);
}

// conectar
function conectarEfecto(toma, efecto) {
  toma.disconnect();

  if (efecto == "eco") {
    toma.connect(eco);
  } else if (efecto == "catedral") {
    toma.connect(catedral);
  } else if (efecto == "radio") {
    toma.connect(radio);
  } else if (efecto == "distorsion") {
    toma.connect(distorsion);
  } else {
    toma.connect();
  }
}
