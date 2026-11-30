// Todo lo de elegir la voz de cada seccion de la cancion

// El selector esta cerrado hasta que la cancion llega a una marca.
// Entonces se abre con Selector.abrir(i), el usuario graba y prueba tomas
// de esa seccion y cuando le gusta una pulsa Enter: se cierra y sigue la cancion.
// OJO: este archivo NO graba ni reproduce nada, solo guarda las tomas y cual esta elegida

// Como usarlo desde los otros archivos:
//   Selector.iniciar()              en setup(), no hace falta saber cuantas secciones hay
//   Selector.abrir(i)               cuando la cancion llega a la marca de la seccion i
//   Selector.activo                 true si esta abierto (para dejar grabar o no)
//   Selector.añadirToma(grabacion)  cuando acaba una grabacion
//   Selector.manejarTecla(key)      en keyPressed()
//   Selector.dibujar(x, y)          en draw()
//   Selector.vozDe(i)               la toma elegida para la seccion i (o null)
//   Selector.alAbrir, alCambiar y alCerrar son los avisos (mira al final)

const Selector = {
  // true mientras el selector esta abierto
  activo: false,

  // la seccion con la que estamos trabajando (-1 = ninguna todavia)
  seccion: -1,

  // aqui se guardan las tomas: tomas[i] es la lista de grabaciones de la seccion i
  tomas: [],

  // elegida[i] es la posicion de la toma elegida en la seccion i (-1 = ninguna)
  elegida: [],

  // confirmada[i] es true cuando el usuario ha dado el visto bueno a la seccion i
  confirmada: [],

  // lo deja todo vacio y cerrado
  // si no sabes cuantas secciones hay, llamalo sin numero y se crean al abrirlas
  iniciar(numSecciones = 0) {
    this.activo = false;
    this.seccion = -1;
    this.tomas = [];
    this.elegida = [];
    this.confirmada = [];
    for (let i = 0; i < numSecciones; i++) {
      this.tomas.push([]);
      this.elegida.push(-1);
      this.confirmada.push(false);
    }
  },

  // devuelve la toma elegida de la seccion i, o null si no hay ninguna
  vozDe(i) {
    let pos = this.elegida[i];
    return pos >= 0 ? this.tomas[i][pos] : null;
  },

  // abre el selector en la seccion i (se puede volver a abrir una ya confirmada)
  abrir(i) {
    if (i < 0) return;

    // si la seccion no existe todavia, se crean las que falten
    while (this.tomas.length <= i) {
      this.tomas.push([]);
      this.elegida.push(-1);
      this.confirmada.push(false);
    }

    this.seccion = i;
    this.activo = true;
    this.confirmada[i] = false;

    if (typeof this.alAbrir === 'function') this.alAbrir(i);
  },

  // mete una grabacion nueva en la seccion abierta y la deja elegida
  añadirToma(audio) {
    // si esta cerrado no se guarda nada
    if (!this.activo) return;

    this.tomas[this.seccion].push(audio);
    this.elegida[this.seccion] = this.tomas[this.seccion].length - 1;
    this._avisarCambio();
  },

  // pasa a otra toma de la misma seccion (dir = 1 siguiente, -1 anterior)
  cambiarToma(dir) {
    if (!this.activo) return;

    let n = this.tomas[this.seccion].length;
    if (n === 0) return;

    // el % hace que al llegar al final vuelva al principio
    this.elegida[this.seccion] = (this.elegida[this.seccion] + dir + n) % n;
    this._avisarCambio();
  },

  // visto bueno: cierra el selector
  // si no hay ninguna toma la seccion se queda sin voz
  confirmar() {
    if (!this.activo) return;

    let i = this.seccion;
    this.confirmada[i] = true;
    this.activo = false;

    if (typeof this.alCerrar === 'function') this.alCerrar(i, this.vozDe(i));
  },

  // las teclas de este archivo (si esta cerrado no hace nada)
  // flecha arriba/abajo: cambiar de toma, Enter: visto bueno
  // devuelve true si la tecla era suya
  manejarTecla(tecla) {
    if (!this.activo) return false;

    if (tecla === 'ArrowUp')   { this.cambiarToma(1);  return true; }
    if (tecla === 'ArrowDown') { this.cambiarToma(-1); return true; }
    if (tecla === 'Enter')     { this.confirmar();     return true; }

    return false;
  },

  // los avisos: otro archivo los rellena con una funcion para enterarse de lo que pasa
  // alAbrir(seccion): se ha abierto (aqui se pausaria la cancion)
  // alCambiar(seccion, toma): hay toma nueva o se ha cambiado de toma (aqui se prueba)
  // alCerrar(seccion, toma): visto bueno (aqui sigue la cancion)
  alAbrir: null,
  alCambiar: null,
  alCerrar: null,

  // avisa de que ha cambiado la toma elegida
  _avisarCambio() {
    if (typeof this.alCambiar === 'function') {
      this.alCambiar(this.seccion, this.vozDe(this.seccion));
    }
  },

  // dibuja en que seccion estamos y que toma esta elegida
  dibujar(x, y) {
    fill(0);

    // si esta cerrado solo pone que esta esperando
    if (!this.activo) {
      text('Selector cerrado (esperando la siguiente marca)', x, y);
      return;
    }

    let n = this.tomas[this.seccion].length;
    let pos = this.elegida[this.seccion];

    text('Sección ' + (this.seccion + 1) +
         ' — toma ' + (n === 0 ? 'ninguna' : (pos + 1) + ' de ' + n), x, y);
    text('↑ ↓: cambiar toma   Enter: visto bueno', x, y + 22);
  }
};