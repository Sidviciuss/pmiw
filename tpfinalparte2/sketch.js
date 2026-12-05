const ANCHO_LIENZO = 800;
const ALTO_LIENZO = 400;

const TECLA_ESPACIO = 32;
const TECLA_A = 65;
const TECLA_D = 68;

// Texto
const TEXTOS_HISTORIA = [
  "Le inyectaré este suero para poder empezar con el tratamiento.",
  "Tengo que apresurarme, no tengo mucho tiempo."
];
const TEXTO_FINAL = "Lograste salvarlo, fue difícil pero valió la pena.";

// Créditos
const CREDITOS = [
  "CRÉDITOS",
  "",
  "Juego creado por: Luna Dylan y Sofia Giordano",
  "Materia: PMIW",
  "Profesor: Matias Jauregui Lorda",
  "ENTER para volver"
];

// Imagen y sonido
let imagenJugador, imagenEnemigo, imagenPared, imagenFondo, imagenFinal;
let imagenesHistoria = [];

let sonidoDisparo, sonidoExplosion, sonidoGolpe, sonidoVictoria, sonidoDerrota, musicaDeFondo;

let juego;

function preload() {
  imagenJugador = loadImage("assets/jugador.png");
  imagenEnemigo = loadImage("assets/enemigo2.png");
  imagenPared = loadImage("assets/pared.png");
  imagenFondo = loadImage("assets/fondo.png");
  imagenFinal = loadImage("assets/final.jpg");

  imagenesHistoria[0] = loadImage("assets/historia1.jpg");
  imagenesHistoria[1] = loadImage("assets/historia2.jpg");

  // Sonidos
  sonidoDisparo = loadSound("assets/disparo.wav");
  sonidoExplosion = loadSound("assets/explosion.wav");
  sonidoGolpe = loadSound("assets/golpe.ogg");
  sonidoVictoria = loadSound("assets/victoria.wav");
  sonidoDerrota = loadSound("assets/derrota.wav");
  musicaDeFondo = loadSound("assets/musica.mp3");
}

function setup() {
  createCanvas(ANCHO_LIENZO, ALTO_LIENZO);
  textFont("monospace");
  juego = new Juego();
}

function draw() {
  juego.actualizar();
  juego.dibujar();
}

function keyPressed() {
  userStartAudio();
  juego.teclaPresionada(keyCode, key);
  if (keyCode === TECLA_ESPACIO || keyCode === LEFT_ARROW || keyCode === RIGHT_ARROW) {
    return false;
  }
}

function hayColision(objetoA, objetoB) {
  // Los cuatro bordes del objeto A
  let bordeIzquierdoA = objetoA.posicionX;
  let bordeDerechoA = objetoA.posicionX + objetoA.ancho;
  let bordeSuperiorA = objetoA.posicionY;
  let bordeInferiorA = objetoA.posicionY + objetoA.alto;

  // Los cuatro bordes del objeto B
  let bordeIzquierdoB = objetoB.posicionX;
  let bordeDerechoB = objetoB.posicionX + objetoB.ancho;
  let bordeSuperiorB = objetoB.posicionY;
  let bordeInferiorB = objetoB.posicionY + objetoB.alto;

  // Se superponen en horizontal si ninguno queda del todo a un costado del otro
  let seSuperponenEnHorizontal = bordeIzquierdoA < bordeDerechoB && bordeDerechoA > bordeIzquierdoB;
  // Se superponen en vertical si ninguno queda del todo arriba o abajo del otro
  let seSuperponenEnVertical = bordeSuperiorA < bordeInferiorB && bordeInferiorA > bordeSuperiorB;

  // Chocan solo si se superponen en las dos direcciones a la vez
  return seSuperponenEnHorizontal && seSuperponenEnVertical;
}

//  Clase Bala
class Bala {
  // posicionX y posicionY: centro del lugar de donde sale la bala
  // velocidadVertical: negativa sube (jugador), positiva baja (enemigo)
  constructor(posicionX, posicionY, velocidadVertical, tamanio, esDelJugador) {
    if (esDelJugador) {
      this.ancho = 5;
      this.alto = 14;
    } else {
      this.ancho = tamanio;
      this.alto = tamanio;
    }
    this.posicionX = posicionX - this.ancho / 2;
    this.posicionY = posicionY;
    this.velocidadVertical = velocidadVertical;
    this.esDelJugador = esDelJugador;
    this.estaActiva = true;
  }

  mover() {
    this.posicionY += this.velocidadVertical;
    // Si sale de la pantalla deja de estar activa
    if (this.posicionY < -20 || this.posicionY > ALTO_LIENZO + 20) {
      this.estaActiva = false;
    }
  }

  dibujar() {
    noStroke();
    if (this.esDelJugador) {
      // Rectángulo amarillo (bala jugador)
      fill(255, 240, 80);
      rect(this.posicionX, this.posicionY, this.ancho, this.alto, 2);
    } else {
      // Círculo violeta con un puntito blanco semitransparente (bala enemigo)
      let centroX = this.posicionX + this.ancho / 2;
      let centroY = this.posicionY + this.alto / 2;
      fill(190, 60, 255);
      ellipse(centroX, centroY, this.ancho, this.alto);
      fill(255, 255, 255, 120);
      ellipse(centroX, centroY, this.ancho * 0.4);
    }
  }
}

// Clase Pared (destructible)
class Pared {
  constructor(posicionX, posicionY, vida) {
    this.posicionX = posicionX;
    this.posicionY = posicionY;
    this.ancho = 70;
    this.alto = 20;
    this.vidaActual = vida;
    this.vidaMaxima = vida;
  }

  recibirGolpe() {
    this.vidaActual--;
  }

  estaDestruida() {
    return this.vidaActual <= 0;
  }

  dibujar() {
    // Mientras menos vida le queda, más transparente se ve
    let opacidad = map(this.vidaActual, 0, this.vidaMaxima, 90, 255);
    tint(255, opacidad);
    image(imagenPared, this.posicionX, this.posicionY, this.ancho, this.alto);
    noTint();
  }
}

// Clase Enemigo
class Enemigo {
  constructor(posicionX, posicionY, vida) {
    this.posicionX = posicionX;
    this.posicionY = posicionY;
    this.ancho = 34;
    this.alto = 30;
    this.vidaActual = vida;
    this.vidaMaxima = vida;
  }

  recibirGolpe() {
    this.vidaActual--;
  }

  estaMuerto() {
    return this.vidaActual <= 0;
  }

  dibujar() {
    image(imagenEnemigo, this.posicionX, this.posicionY, this.ancho, this.alto);

    // Barrita de vida encima del enemigo: fondo gris y parte verde proporcional a la vida
    let anchoBarraVerde = this.ancho * (this.vidaActual / this.vidaMaxima);
    noStroke();
    fill(60);
    rect(this.posicionX, this.posicionY - 6, this.ancho, 3);
    fill(80, 220, 100);
    rect(this.posicionX, this.posicionY - 6, anchoBarraVerde, 3);
  }
}

// Clase Jugador
class Jugador {
  constructor() {
    this.ancho = 36;
    this.alto = 36;
    this.velocidad = 5;
    this.velocidadBala = -8;
    this.cuadrosEsperaEntreDisparos = 15;
    this.cuadrosDeInvulnerabilidad = 120;
    this.vidasIniciales = 3;
    this.reiniciar();
  }

  // Deja al jugador como al empezar una partida
  reiniciar() {
    this.posicionX = ANCHO_LIENZO / 2 - this.ancho / 2;
    this.posicionY = ALTO_LIENZO - 50;
    this.vidasRestantes = this.vidasIniciales;
    this.cuadrosHastaPoderDisparar = 0;
    this.cuadrosInvulnerableRestantes = 0;
  }

  actualizar() {
    // Moverse con las flechas o con las teclas A y D
    if (keyIsDown(LEFT_ARROW) || keyIsDown(TECLA_A)) {
      this.posicionX -= this.velocidad;
    }
    if (keyIsDown(RIGHT_ARROW) || keyIsDown(TECLA_D)) {
      this.posicionX += this.velocidad;
    }
    // No dejar que se salga de la pantalla
    this.posicionX = constrain(this.posicionX, 0, ANCHO_LIENZO - this.ancho);

    // Los dos contadores bajan de a uno por cuadro hasta llegar a cero
    if (this.cuadrosHastaPoderDisparar > 0) {
      this.cuadrosHastaPoderDisparar--;
    }
    if (this.cuadrosInvulnerableRestantes > 0) {
      this.cuadrosInvulnerableRestantes--;
    }
  }

  // Agrega una bala nueva a la lista de balas del juego
  disparar(listaDeBalas) {
    if (this.cuadrosHastaPoderDisparar === 0) {
      let centroX = this.posicionX + this.ancho / 2;
      // El tamaño no se usa en las balas del jugador (tienen forma fija), por eso va 0
      listaDeBalas.push(new Bala(centroX, this.posicionY, this.velocidadBala, 0, true));
      this.cuadrosHastaPoderDisparar = this.cuadrosEsperaEntreDisparos;
      sonidoDisparo.play();
    }
  }

  recibirGolpe() {
    // Si todavía está protegido, el golpe no cuenta
    if (this.cuadrosInvulnerableRestantes > 0) {
      return;
    }
    this.vidasRestantes--;
    this.cuadrosInvulnerableRestantes = this.cuadrosDeInvulnerabilidad;
    sonidoGolpe.play();
  }

  dibujar() {
    // Mientras está protegido parpadea: durante la mitad de los cuadros no se dibuja
    let estaProtegido = this.cuadrosInvulnerableRestantes > 0;
    let tocaOcultarlo = frameCount % 8 < 4;
    if (estaProtegido && tocaOcultarlo) {
      return;
    }
    image(imagenJugador, this.posicionX, this.posicionY, this.ancho, this.alto);
  }
}

//  Clase Juego
class Juego {
  constructor() {
    // estado: "menu", "historia", "instrucciones", "creditos", "jugando", "gameover" o "victoria"
    this.estado = "menu";
    this.pantallaDeHistoria = 0;

    this.jugador = new Jugador();
    this.enemigos = [];
    this.balas = [];
    this.paredes = [];

    this.direccionEnemigos = 1;
    this.cuadrosDesdeUltimoDisparoEnemigo = 0;
    this.puntaje = 0;

    // datos de level
    // Enemigos
    this.filasDeEnemigos = 3;
    this.columnasDeEnemigos = 8;
    this.vidaDeCadaEnemigo = 2;
    this.velocidadHorizontalEnemigos = 1.0;
    this.cuadrosEntreDisparosEnemigos = 80;
    this.velocidadBalaEnemiga = 3;
    this.tamanioBalaEnemiga = 8;
    this.puntosPorEnemigo = 20;

    // Paredes destructibles
    this.cantidadDeParedes = 3;
    this.vidaDeCadaPared = 5;
    this.alturaDeLasParedes = 280;
  }

  //armar partida
  empezarPartida() {
    this.puntaje = 0;
    this.jugador.reiniciar();
    this.enemigos = [];
    this.balas = [];
    this.paredes = [];
    this.direccionEnemigos = 1;
    this.cuadrosDesdeUltimoDisparoEnemigo = 0;

    this.crearEnemigos();
    this.crearParedes();
    this.estado = "jugando";

    if (!musicaDeFondo.isPlaying()) {
      musicaDeFondo.setVolume(0.3);
      musicaDeFondo.loop();
    }
  }

  // Acomoda los enemigos en una grilla de filas y columnas
  crearEnemigos() {
    let separacionHorizontal = 60;
    let separacionVertical = 38;

    for (let fila = 0; fila < this.filasDeEnemigos; fila++) {
      for (let columna = 0; columna < this.columnasDeEnemigos; columna++) {
        let posicionX = columna * separacionHorizontal;
        let posicionY = 40 + fila * separacionVertical;
        this.enemigos.push(new Enemigo(posicionX, posicionY, this.vidaDeCadaEnemigo));
      }
    }

    // Centrar la formación: se mide su ancho con el último enemigo y se corre todo
    let ultimoEnemigo = this.enemigos[this.enemigos.length - 1];
    let anchoDeLaFormacion = ultimoEnemigo.posicionX + ultimoEnemigo.ancho;
    let corrimiento = (ANCHO_LIENZO - anchoDeLaFormacion) / 2;
    for (let indiceDeEnemigo = 0; indiceDeEnemigo < this.enemigos.length; indiceDeEnemigo++) {
      this.enemigos[indiceDeEnemigo].posicionX += corrimiento;
    }
  }

  // Reparte las paredes a lo ancho de la pantalla, a la misma altura
  crearParedes() {
    let anchoDeCadaFranja = ANCHO_LIENZO / this.cantidadDeParedes;

    for (let numeroDePared = 0; numeroDePared < this.cantidadDeParedes; numeroDePared++) {
      let pared = new Pared(0, this.alturaDeLasParedes, this.vidaDeCadaPared);
      // Se centra la pared en su franja de la pantalla
      let centroDeLaFranja = anchoDeCadaFranja * (numeroDePared + 0.5);
      pared.posicionX = centroDeLaFranja - pared.ancho / 2;
      this.paredes.push(pared);
    }
  }

  teclaPresionada(codigoDeTecla, caracterDeTecla) {
    // La tecla R reinicia el juego en cualquier momento
    if (caracterDeTecla === "r" || caracterDeTecla === "R") {
      this.empezarPartida();
      return;
    }

    if (this.estado === "menu") {
      if (codigoDeTecla === ENTER) {
        this.pantallaDeHistoria = 0;
        // antes de jugar se muestra la historia
        this.estado = "historia";
      }
      if (caracterDeTecla === "i" || caracterDeTecla === "I") {
        this.estado = "instrucciones";
      }
      if (caracterDeTecla === "c" || caracterDeTecla === "C") {
        this.estado = "creditos";
      }
    } else if (this.estado === "historia") {
      if (codigoDeTecla === ENTER || codigoDeTecla === TECLA_ESPACIO) {
        this.pantallaDeHistoria++;
        // Si ya se vieron todas las pantallas de historia, empieza la partida
        if (this.pantallaDeHistoria >= TEXTOS_HISTORIA.length) {
          this.empezarPartida();
        }
      }
      if (codigoDeTecla === ESCAPE) {
        this.empezarPartida();
      }
    } else if (this.estado === "instrucciones" || this.estado === "creditos") {
      if (codigoDeTecla === ESCAPE || codigoDeTecla === ENTER) {
        this.estado = "menu";
      }
    } else if (this.estado === "jugando") {
      if (codigoDeTecla === TECLA_ESPACIO) {
        this.jugador.disparar(this.balas);
      }
      if (codigoDeTecla === ESCAPE) {
        this.estado = "menu";
      }
    } else if (this.estado === "gameover" || this.estado === "victoria") {
      if (codigoDeTecla === ENTER) {
        this.estado = "menu";
      }
    }
  }

  // Logica
  actualizar() {
    if (this.estado !== "jugando") {
      return;
    }

    this.jugador.actualizar();
    // Mantener la barra espaciadora apretada dispara en ráfaga
    if (keyIsDown(TECLA_ESPACIO)) {
      this.jugador.disparar(this.balas);
    }

    this.moverEnemigos();
    this.hacerQueUnEnemigoDispare();

    for (let indiceDeBala = 0; indiceDeBala < this.balas.length; indiceDeBala++) {
      this.balas[indiceDeBala].mover();
    }

    this.resolverColisiones();
    this.eliminarObjetosDestruidos();
    this.revisarSiTerminoLaPartida();
  }

  moverEnemigos() {
    // Cuantos más enemigos eliminó el jugador, más rápido se mueven los que quedan
    let totalDeEnemigos = this.filasDeEnemigos * this.columnasDeEnemigos;
    let enemigosEliminados = totalDeEnemigos - this.enemigos.length;
    let factorDeAceleracion = 1 + (enemigosEliminados / totalDeEnemigos) * 0.5;
    let desplazamiento = this.direccionEnemigos * this.velocidadHorizontalEnemigos * factorDeAceleracion;

    let margenDeLaPantalla = 8;
    let algunoTocoElBorde = false;
    for (let indiceDeEnemigo = 0; indiceDeEnemigo < this.enemigos.length; indiceDeEnemigo++) {
      let enemigo = this.enemigos[indiceDeEnemigo];
      enemigo.posicionX += desplazamiento;

      let bordeDerecho = enemigo.posicionX + enemigo.ancho;
      if (enemigo.posicionX < margenDeLaPantalla || bordeDerecho > ANCHO_LIENZO - margenDeLaPantalla) {
        algunoTocoElBorde = true;
      }
    }

    // Si alguno tocó un borde: cambian de dirección y todos bajan un escalón
    if (algunoTocoElBorde) {
      this.direccionEnemigos = this.direccionEnemigos * -1;
      let empujeHaciaAdentro = 4;
      let pixelesQueBajan = 5;
      for (let indiceDeEnemigo = 0; indiceDeEnemigo < this.enemigos.length; indiceDeEnemigo++) {
        this.enemigos[indiceDeEnemigo].posicionX += this.direccionEnemigos * empujeHaciaAdentro;
        this.enemigos[indiceDeEnemigo].posicionY += pixelesQueBajan;
      }
    }
  }

  hacerQueUnEnemigoDispare() {
    this.cuadrosDesdeUltimoDisparoEnemigo++;

    let pasoSuficienteTiempo = this.cuadrosDesdeUltimoDisparoEnemigo >= this.cuadrosEntreDisparosEnemigos;
    if (pasoSuficienteTiempo && this.enemigos.length > 0) {
      this.cuadrosDesdeUltimoDisparoEnemigo = 0;

      // Elegir un enemigo al azar: random(n) da un decimal entre 0 y n, int() lo vuelve entero
      let posicionDelElegido = int(random(this.enemigos.length));
      let enemigoQueDispara = this.enemigos[posicionDelElegido];

      let centroX = enemigoQueDispara.posicionX + enemigoQueDispara.ancho / 2;
      let bordeInferior = enemigoQueDispara.posicionY + enemigoQueDispara.alto;
      this.balas.push(new Bala(centroX, bordeInferior, this.velocidadBalaEnemiga, this.tamanioBalaEnemiga, false));
    }
  }

  resolverColisiones() {
    for (let indiceDeBala = 0; indiceDeBala < this.balas.length; indiceDeBala++) {
      let bala = this.balas[indiceDeBala];
      if (bala.estaActiva === false) {
        continue;
      }

      // Choque contra las paredes (las balas de los dos bandos chocan con ellas)
      for (let indiceDePared = 0; indiceDePared < this.paredes.length; indiceDePared++) {
        let pared = this.paredes[indiceDePared];
        if (pared.estaDestruida() === false && hayColision(bala, pared)) {
          pared.recibirGolpe();
          bala.estaActiva = false;
          break;
        }
      }
      if (bala.estaActiva === false) {
        continue;
      }

      if (bala.esDelJugador) {
        // Bala del jugador contra los enemigos
        for (let indiceDeEnemigo = 0; indiceDeEnemigo < this.enemigos.length; indiceDeEnemigo++) {
          let enemigo = this.enemigos[indiceDeEnemigo];
          if (enemigo.estaMuerto() === false && hayColision(bala, enemigo)) {
            enemigo.recibirGolpe();
            bala.estaActiva = false;
            if (enemigo.estaMuerto()) {
              this.puntaje += this.puntosPorEnemigo;
              sonidoExplosion.play();
            }
            break;
          }
        }
      } else if (hayColision(bala, this.jugador)) {
        // Bala enemiga contra el jugador
        bala.estaActiva = false;
        this.jugador.recibirGolpe();
      }
    }
  }

  // Saca de las listas las balas inactivas, los enemigos muertos y las paredes destruidas.
  eliminarObjetosDestruidos() {
    for (let indiceDeBala = this.balas.length - 1; indiceDeBala >= 0; indiceDeBala--) {
      if (this.balas[indiceDeBala].estaActiva === false) {
        this.balas.splice(indiceDeBala, 1);
      }
    }
    for (let indiceDeEnemigo = this.enemigos.length - 1; indiceDeEnemigo >= 0; indiceDeEnemigo--) {
      if (this.enemigos[indiceDeEnemigo].estaMuerto()) {
        this.enemigos.splice(indiceDeEnemigo, 1);
      }
    }
    for (let indiceDePared = this.paredes.length - 1; indiceDePared >= 0; indiceDePared--) {
      if (this.paredes[indiceDePared].estaDestruida()) {
        this.paredes.splice(indiceDePared, 1);
      }
    }
  }

  revisarSiTerminoLaPartida() {
    // Pierde si se queda sin vidas
    if (this.jugador.vidasRestantes <= 0) {
      this.terminarPartida("gameover", sonidoDerrota);
      return;
    }

    // Pierde si un enemigo llega a la altura de las paredes o toca al jugador
    for (let indiceDeEnemigo = 0; indiceDeEnemigo < this.enemigos.length; indiceDeEnemigo++) {
      let enemigo = this.enemigos[indiceDeEnemigo];
      let bordeInferiorDelEnemigo = enemigo.posicionY + enemigo.alto;
      if (bordeInferiorDelEnemigo >= this.alturaDeLasParedes || hayColision(enemigo, this.jugador)) {
        this.jugador.vidasRestantes = 0;
        this.terminarPartida("gameover", sonidoDerrota);
        return;
      }
    }

    // Gana si no queda ningún enemigo
    if (this.enemigos.length === 0) {
      this.terminarPartida("victoria", sonidoVictoria);
    }
  }

  terminarPartida(estadoFinal, sonidoFinal) {
    this.estado = estadoFinal;
    musicaDeFondo.stop();
    sonidoFinal.play();
  }

  dibujar() {
    image(imagenFondo, 0, 0, ANCHO_LIENZO, ALTO_LIENZO);

    if (this.estado === "menu") {
      this.dibujarMenu();
    } else if (this.estado === "historia") {
      this.dibujarHistoria();
    } else if (this.estado === "instrucciones") {
      this.dibujarInstrucciones();
    } else if (this.estado === "creditos") {
      this.dibujarListaDeTextos(CREDITOS, 50, 17);
    } else {

      this.dibujarPartida();
      if (this.estado === "gameover") {
        this.dibujarCartel("GAME OVER", "Puntaje: " + this.puntaje + "   |   R: reiniciar   ENTER: menú");
      } else if (this.estado === "victoria") {
        this.dibujarPantallaFinal();
      }
    }
  }

  dibujarPartida() {
    for (let indiceDePared = 0; indiceDePared < this.paredes.length; indiceDePared++) {
      this.paredes[indiceDePared].dibujar();
    }
    for (let indiceDeEnemigo = 0; indiceDeEnemigo < this.enemigos.length; indiceDeEnemigo++) {
      this.enemigos[indiceDeEnemigo].dibujar();
    }
    for (let indiceDeBala = 0; indiceDeBala < this.balas.length; indiceDeBala++) {
      this.balas[indiceDeBala].dibujar();
    }
    this.jugador.dibujar();
    this.dibujarMarcador();
  }

  // Puntaje y vidas
  dibujarMarcador() {
    noStroke();
    fill(255);
    textAlign(LEFT, TOP);
    textSize(14);
    text("Puntaje: " + this.puntaje, 10, 8);
    text("Vidas:", 160, 8);

    // Un cuadradito por vida: rojo si todavía la tiene, gris si la perdió
    for (let numeroDeVida = 0; numeroDeVida < this.jugador.vidasIniciales; numeroDeVida++) {
      if (numeroDeVida < this.jugador.vidasRestantes) {
        fill(255, 70, 90);
      } else {
        fill(60);
      }
      rect(215 + numeroDeVida * 20, 8, 14, 14, 3);
    }

    fill(180);
    textAlign(RIGHT, TOP);
    text("R: reiniciar | ESC: menú", ANCHO_LIENZO - 10, 8);
  }

  // Un velo oscuro sobre toda la pantalla con un título y una línea más chica abajo
  dibujarCartel(titulo, subtitulo) {
    noStroke();
    fill(0, 0, 0, 170);
    rect(0, 0, ANCHO_LIENZO, ALTO_LIENZO);
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(40);
    text(titulo, ANCHO_LIENZO / 2, ALTO_LIENZO / 2 - 20);
    textSize(16);
    text(subtitulo, ANCHO_LIENZO / 2, ALTO_LIENZO / 2 + 30);
  }

  // Una caja semitransparente al pie de la pantalla con un texto grande y otro chico
  dibujarCajaDeTexto(textoPrincipal, textoInferior) {
    noStroke();
    fill(0, 0, 0, 190);
    rect(30, ALTO_LIENZO - 120, ANCHO_LIENZO - 60, 95, 10);
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(20);
    text(textoPrincipal, 50, ALTO_LIENZO - 115, ANCHO_LIENZO - 100, 70);
    fill(170);
    textSize(12);
    text(textoInferior, ANCHO_LIENZO / 2, ALTO_LIENZO - 35);
  }

  dibujarHistoria() {
    image(imagenesHistoria[this.pantallaDeHistoria], 0, 0, ANCHO_LIENZO, ALTO_LIENZO);
    this.dibujarCajaDeTexto("“" + TEXTOS_HISTORIA[this.pantallaDeHistoria] + "”",
      "ENTER / ESPACIO: continuar   |   ESC: saltear");
  }

  dibujarPantallaFinal() {
    image(imagenFinal, 0, 0, ANCHO_LIENZO, ALTO_LIENZO);
    noStroke();
    fill(255, 220, 90);
    textAlign(CENTER, CENTER);
    textSize(36);
    text("¡GANASTE!", ANCHO_LIENZO / 2, 40);
    this.dibujarCajaDeTexto("“" + TEXTO_FINAL + "”",
      "Puntaje: " + this.puntaje + "   |   R: jugar de nuevo   ENTER: menú");
  }

  dibujarMenu() {
    textAlign(CENTER, CENTER);
    noStroke();
    fill(190, 90, 255);
    textSize(34);
    text("CATATONIA", ANCHO_LIENZO / 2, 90);
    fill(255);
    textSize(18);
    text("ENTER  ->  Jugar", ANCHO_LIENZO / 2, 180);
    text("I  ->  Instrucciones", ANCHO_LIENZO / 2, 215);
    text("C  ->  Créditos", ANCHO_LIENZO / 2, 250);
    fill(160);
    textSize(13);
    text("R reinicia el juego en cualquier momento", ANCHO_LIENZO / 2, 340);
  }

  dibujarInstrucciones() {
    let textosDeInstrucciones = [
      "INSTRUCCIONES",
      "",
      "Flechas  o  A / D  ->  mover al investigador",
      "ESPACIO  ->  disparar (mantené para ráfaga)",
      "R  ->  reiniciar el juego",
      "ESC  ->  volver al menú",
      "",
      "Eliminá a todos los bichitos mentales para ganar.",
      "Cada bichito aguanta 2 golpes y te dispara desde arriba.",
      "Las paredes destructibles tapan los tiros, tuyos y de ellos.",
      "Si te golpean 3 veces o te alcanzan, perdés.",
      "",
      "ENTER para volver"
    ];
    this.dibujarListaDeTextos(textosDeInstrucciones, 40, 15);
  }

  dibujarListaDeTextos(listaDeTextos, posicionYInicial, tamanioDeLetra) {
    noStroke();
    textAlign(CENTER, TOP);
    for (let numeroDeLinea = 0; numeroDeLinea < listaDeTextos.length; numeroDeLinea++) {
      let posicionY = posicionYInicial + numeroDeLinea * (tamanioDeLetra + 8);
      if (numeroDeLinea === 0) {
        fill(190, 90, 255);
        textSize(26);
      } else {
        fill(235);
        textSize(tamanioDeLetra);
        posicionY = posicionY + 12;
      }
      text(listaDeTextos[numeroDeLinea], ANCHO_LIENZO / 2, posicionY);
    }
  }
}