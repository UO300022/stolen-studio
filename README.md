<div align="center">

# Stolen Studio

**Tu estudio de karaoke en el navegador.**
Elige una canción, graba tu voz sección a sección, ponle efectos y sonidos, y descarga tu propia versión.

<br>

[![Probar la web](https://img.shields.io/badge/Probar_la_web-ff2e93?style=for-the-badge)](https://uo300022.github.io/stolen-studio/)

<br>

![p5.js](https://img.shields.io/badge/p5.js-1.11-ff2e93?style=flat-square&logo=p5dotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-sin_dependencias-ffa94d?style=flat-square&logo=javascript&logoColor=white)
![Web estática](https://img.shields.io/badge/web-estática-00c8d7?style=flat-square)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-publicado-7c5cff?style=flat-square&logo=github&logoColor=white)

<img src="docs/Stolen.png" alt="Stolen Studio" width="760">

</div>

---

## Qué se puede hacer

| | |
| --- | --- |
| **Elegir canción** | Pantalla de inicio con todas las canciones. El botón **← Canciones** vuelve a ella cuando quieras. |
| **Cantar por secciones** | La canción se para antes de cada parte cantable y eliges qué suena: voz original, silencio o tus tomas. |
| **Grabar** | Con cuenta atrás y tantas tomas como quieras por sección. |
| **Efectos de voz** | Eco, Catedral, Radio y Distorsión, por toma. |
| **Sonidos** | 9 pads en cuadrícula: Platillo, Bombo, Golpe, Bocina, Campana, Pedorreta, Rebobinar, Scratch y Latido. Si los pulsas mientras grabas, se quedan en la toma. |
| **Mezclador** | Volumen de música, voz original, tu voz y sonidos, más un ajuste de retraso en ms para compensar la latencia del micrófono. |
| **Grupos** | Las secciones del mismo grupo (por ejemplo, los estribillos) pueden reutilizar una toma con la tecla `G`. |
| **Letra sincronizada** | Se muestra mientras suena la canción. |
| **Tu versión** | Escúchala completa con todas tus tomas y descárgala como `.wav`. |

Además, los botones que aún no se pueden usar salen apagados y te dicen por qué al pasar el ratón ("Activa el micrófono primero"), y el lienzo se adapta al tamaño de la ventana.

## Cómo usarlo

1. Abre la [web](https://uo300022.github.io/stolen-studio/) y elige una canción. Al elegirla, el navegador pedirá permiso para usar el micrófono.
2. Pulsa **Empezar canción**. Se parará al llegar a la primera sección cantable.
3. En cada parada puedes:
   - grabar tu toma (`R`) y escucharla (`Espacio`);
   - cambiarle el efecto (`E`) desde la pestaña **Efecto**;
   - dejar la voz original o poner silencio con `↑ ↓`;
   - seguir con `Enter`.
4. Al acabar la canción aparecen **Escuchar mi versión** y **Descargar**.

> **Usa auriculares.** Si no, el micrófono recoge la música y la voz original.

## Controles

El botón **?** de la esquina superior derecha muestra esta lista dentro de la app.

| Tecla | Acción |
| :---: | --- |
| `←` `→` | Sección anterior / siguiente |
| `Espacio` | Escuchar la sección / parar |
| `R` | Grabar la sección |
| `↑` `↓` | Elegir voz original, silencio o tomas |
| `G` | Usar la toma en todo su grupo |
| `E` | Cambiar el efecto de la toma |
| `1`-`9` | Sonidos |
| `Enter` | Seguir la canción |
| `Esc` | Cancelar la grabación |

También puedes hacer clic en la barra de secciones para saltar a una parte cantable.

## Estructura

```
stolen-studio/
├── index.html      página y carga de scripts
├── style.css       estilo de la página, el panel y la pantalla de inicio
├── sketch.js       interfaz, pestañas, botones, pantalla de inicio y teclas
├── cancion.js      carga y reproducción, secciones, letra y versión final
├── microfono.js    micrófono, grabación de tomas y visualizador de volumen
├── efectos.js      efectos de voz (eco, catedral, radio, distorsión)
├── sonidos.js      carga y reproducción de los sonidos 1-9
├── Selector.js     qué suena en cada sección y gestión de tomas
└── sonidos/        lista.json y los mp3 de los sonidos
```

<details>
<summary><b>Añadir sonidos</b></summary>

<br>

La carpeta `sonidos/` contiene un `lista.json` con cada sonido: su tecla, su nombre y el archivo que se reproduce.

```json
{
  "sonidos": [
    { "tecla": "1", "nombre": "Platillo", "archivo": "platillo.mp3" }
  ]
}
```

Los nombres de archivo son solo un ejemplo. Para añadir un sonido, pon el mp3 en esa carpeta y añade su entrada a `lista.json`. La cuadrícula de pads se genera sola a partir de la lista.

</details>

<details>
<summary><b>Añadir canciones</b></summary>

<br>

Las canciones se cargan desde un repositorio aparte: [`Mestrangis/stolen-studio-songs`](https://github.com/Mestrangis/stolen-studio-songs). La dirección está en la variable `direccionCanciones` de `cancion.js`.

Ese repositorio tiene:

- `indice.json`: la lista de canciones, cada una con su `id`, `titulo` y `artista`.
- Una carpeta por canción, con el nombre de su `id`, que contiene:
  - `cancion.json`: las secciones y la letra.
  - `instrumental.mp3`: la música sin voz.
  - `voz.mp3`: la voz original.

Cada sección de `cancion.json` tiene `nombre`, `inicio` y `fin` en segundos, `cantable` (si se puede grabar encima) y, opcionalmente, un `grupo`. La letra es una lista de líneas con su `tiempo` y su `texto`.

```json
{
  "secciones": [
    { "nombre": "Estribillo 1", "inicio": 45.2, "fin": 62.0, "cantable": true, "grupo": "estribillo" }
  ],
  "letra": [
    { "tiempo": 45.2, "texto": "..." }
  ]
}
```

Para añadir una canción, crea su carpeta con esos tres archivos y añádela a `indice.json`.

</details>

<details>
<summary><b>Ejecutarlo en local</b></summary>

<br>

No hace falta si solo quieres usar la app: la versión publicada en GitHub Pages ya funciona.

Para probar cambios, ten en cuenta que el navegador solo deja usar el micrófono en `https` o en `localhost`, así que no abras `index.html` con doble clic. Sirve la carpeta con cualquier servidor estático:

```bash
# con Python
python3 -m http.server 8000

# o con Node
npx serve
```

Y abre <http://localhost:8000>. Necesitas conexión a internet: p5.js se carga desde cdnjs y las canciones, desde GitHub.

</details>

## Tecnologías

- [p5.js](https://p5js.org/) 1.11 y p5.sound
- HTML, CSS y JavaScript, sin más dependencias

---
