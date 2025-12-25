 // --- JAVASCRIPT ---
        
        let indice = 0;
        const track = document.getElementById('track');
        const slides = document.querySelectorAll('.slide');
        const puntos = document.querySelectorAll('.punto');

        // Función para mover el slider con flechas o automático
        function mover(direccion) {
            indice += direccion;

            if (indice >= slides.length) {
                indice = 0; // Vuelve al principio
            } else if (indice < 0) {
                indice = slides.length - 1; // Va al final
            }

            actualizarSlider();
        }

        // Función para ir a un slide específico (al dar clic en un punto)
        function irAlSlide(n) {
            indice = n;
            actualizarSlider();
            resetearIntervalo(); // Reinicia el tiempo para que no cambie de golpe
        }

        // Función que actualiza la UI (mueve la foto y pinta el punto)
        function actualizarSlider() {
            // Mover la pista
            track.style.transform = `translateX(-${indice * 100}%)`;

            // Actualizar puntos
            puntos.forEach(punto => punto.classList.remove('activo'));
            puntos[indice].classList.add('activo');
        }

        // --- AUTOMATIZACIÓN ---
        
        // Cambiar cada 3 segundos (3000 ms)
        let autoPlay = setInterval(() => {
            mover(1);
        }, 3000);

        // Función para reiniciar el reloj si el usuario interactúa
        function resetearIntervalo() {
            clearInterval(autoPlay);
            autoPlay = setInterval(() => {
                mover(1);
            }, 3000);
        }

        // Pausar si el mouse está encima del slider
        const contenedor = document.querySelector('.slider-contenedor');
        
        contenedor.addEventListener('mouseenter', () => {
            clearInterval(autoPlay);
        });

        contenedor.addEventListener('mouseleave', () => {
            resetearIntervalo();
        });


        //Aqui comienza el peo de la sopa de letras//
        // --- CONFIGURACIÓN ---
const palabrasOcultas = ["SALUD", "VIDA", "AMOR", "AYUDA", "PAZ"];
const colores = ["#6a9c48", "#6a9c48", "#6a9c48", "#6a9c48", "#6a9c48"];

// GRID 7x6 (Palabras cruzadas)
const letrasString = 
    "PSALUDO" + // Fila 0
    "AEMIGOS" + // Fila 1
    "ZEOTEAS" + // Fila 2
    "MIRARSE" + // Fila 3
    "BIEVIDA" + // Fila 4
    "LLAYUDA";  // Fila 5

const grid = letrasString.split("");
const anchoGrid = 7; 

const tablero = document.getElementById('tablero');
let celdasHTML = [];

// 1. DIBUJAR EL TABLERO
grid.forEach((letra, index) => {
    const div = document.createElement('div');
    div.classList.add('letra');
    div.innerText = letra;
    div.dataset.index = index;
    tablero.appendChild(div);
    celdasHTML.push(div);
});

// 2. LÓGICA DEL JUEGO (MOUSE Y TÁCTIL)
let isDragging = false;
let startIndex = -1;
let currentPath = []; 

const iniciarJuego = (e) => {
    if (e.cancelable && e.type === 'mousedown') e.preventDefault();
    isDragging = true;
    const celda = obtenerCeldaBajoDedo(e);
    
    // Permitimos iniciar incluso sobre palabras ya encontradas (para cruces)
    if(celda) {
        startIndex = parseInt(celda.dataset.index);
        pintarSeleccion(startIndex, startIndex);
    }
};

const moverJuego = (e) => {
    if (!isDragging) return;
    if (e.cancelable) e.preventDefault(); // Evita scroll de pantalla
    const celda = obtenerCeldaBajoDedo(e);
    if (celda) {
        const currentIndex = parseInt(celda.dataset.index);
        pintarSeleccion(startIndex, currentIndex);
    }
};

const terminarJuego = () => {
    if (!isDragging) return;
    isDragging = false;
    verificarPalabra();
    // Limpiar rastro gris
    celdasHTML.forEach(c => c.classList.remove('seleccionando'));
};

// Eventos Mouse (PC)
tablero.addEventListener('mousedown', iniciarJuego);
tablero.addEventListener('mousemove', moverJuego);
window.addEventListener('mouseup', terminarJuego);

// Eventos Touch (Celular)
tablero.addEventListener('touchstart', iniciarJuego, {passive: false});
tablero.addEventListener('touchmove', moverJuego, {passive: false});
window.addEventListener('touchend', terminarJuego);


// 3. FUNCIONES AUXILIARES

function obtenerCeldaBajoDedo(e) {
    let clientX, clientY;
    if(e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }
    const elemento = document.elementFromPoint(clientX, clientY);
    if (elemento && elemento.classList.contains('letra')) return elemento;
    return null;
}

function pintarSeleccion(inicio, fin) {
    celdasHTML.forEach(c => c.classList.remove('seleccionando'));
    currentPath = [];

    const x1 = inicio % anchoGrid;
    const y1 = Math.floor(inicio / anchoGrid);
    const x2 = fin % anchoGrid;
    const y2 = Math.floor(fin / anchoGrid);
    
    let paso = 0;
    if (y1 === y2) paso = 1; // Horizontal
    else if (x1 === x2) paso = anchoGrid; // Vertical
    
    // Si no es línea recta, no pintamos camino
    if (paso === 0) {
         celdasHTML[inicio].classList.add('seleccionando');
         currentPath.push(inicio);
         return;
    }

    const min = Math.min(inicio, fin);
    const max = Math.max(inicio, fin);

    for (let i = min; i <= max; i += paso) {
        celdasHTML[i].classList.add('seleccionando');
        currentPath.push(i);
    }
}

function verificarPalabra() {
    let palabra = "";
    currentPath.sort((a,b) => a - b);
    currentPath.forEach(idx => { palabra += grid[idx]; });

    const invertida = palabra.split("").reverse().join("");
    const match = palabrasOcultas.find(p => p === palabra || p === invertida);

    if (match) {
        // Elegir color único
        const color = colores[palabrasOcultas.indexOf(match) % colores.length];
        
        currentPath.forEach(idx => {
            celdasHTML[idx].style.backgroundColor = color;
            celdasHTML[idx].style.color = "white";
            celdasHTML[idx].classList.add('encontrada');
            celdasHTML[idx].style.animation = "pop 0.4s ease";
        });
        
        // Rellenar hueco en el texto
        const hueco = document.getElementById(`word-${match}`);
        if (hueco && !hueco.classList.contains('resuelto')) {
            hueco.innerText = match;
            hueco.style.color = color;
            hueco.classList.add('resuelto');
        }
    }
}