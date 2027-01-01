// Medianoche del 1 de enero de 2027, hora local (los meses empiezan en 0)
const PRUEBA = true; // true: cuenta de 5 segundos. false: espera la medianoche
const meta = PRUEBA ? new Date(Date.now() + 5000) : new Date(2027, 0, 1, 0, 0, 0);

let desfase = 0; // diferencia entre internet y tu reloj, en milisegundos
let yaMostrado = false;
let enMarcha = false;

function actualizar() {
  const resto = Math.max(0, Math.ceil((meta - (Date.now() + desfase)) / 1000));

  const valores = {
    dias: Math.floor(resto / 86400),
    horas: Math.floor(resto / 3600) % 24,
    minutos: Math.floor(resto / 60) % 60,
    segundos: resto % 60,
  };

  for (const [id, valor] of Object.entries(valores)) {
    document.getElementById(id).textContent = String(valor).padStart(2, "0");
  }

  if (resto === 0) {
    document.getElementById("titulo").textContent = "Feliz Año Nuevooooo mi reinaaaaaa! 🎉";
    if (!yaMostrado) mostrarFinal();
  }
}

setInterval(actualizar, 250);
actualizar();

async function sincronizar() {
  try {
    const inicio = Date.now();
    const respuesta = await fetch("https://www.cloudflare.com/cdn-cgi/trace", { cache: "no-store" });
    const texto = await respuesta.text();
    const segundos = Number(texto.match(/^ts=([\d.]+)/m)[1]);
    desfase = segundos * 1000 - (inicio + Date.now()) / 2;
  } catch {
    // Sin conexión: se queda con la hora del dispositivo
  }
}

if (!PRUEBA) sincronizar();

// ---------- Animación final ----------
const TOTAL_FOTOS = 8; // foto1.jpg ... foto8.jpg, en la misma carpeta
const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

// Dibuja el gusano desde la izquierda hasta "largo" (0 a 1000)
let largo = 0;
let destino = 0;

function reptar(tiempo) {
  largo += (destino - largo) * 0.05;
  let trazo = "";
  for (let x = 0; x <= largo; x += 5) {
    const y = 50 + Math.sin(x / 25 - tiempo / 150) * 22;
    trazo += `${trazo ? "L" : "M"}${x} ${y} `;
  }
  document.getElementById("cuerpo").setAttribute("d", trazo);
  requestAnimationFrame(reptar);
}
requestAnimationFrame(reptar);

function crearCirculo(i) {
  const circulo = document.createElement("div");
  circulo.className = "circulo";
  circulo.textContent = `foto${i}`; // se ve si falta el archivo
  const foto = document.createElement("img");
  foto.alt = "";
  foto.onerror = () => foto.remove();
  foto.src = `foto${i}.jpg`;
  circulo.append(foto);
  return circulo;
}

async function mostrarFinal() {
  if (enMarcha) return;
  enMarcha = yaMostrado = true;

  const final = document.getElementById("final");
  const circulos = document.getElementById("circulos");

  circulos.replaceChildren();
  largo = destino = 0;
  document.getElementById("postal").classList.remove("abierta");
  final.className = "";
  final.hidden = true;
  await saludar(); // la felicitación sola, 5 segundos
  final.hidden = false;
  await esperar(2500);
  final.classList.add("bajar"); // el 7 baja al 6
  await esperar(2000);
  final.classList.add("fotos"); // el año sube y aparece el gusano

  for (let i = 1; i <= TOTAL_FOTOS; i++) {
    const posicion = ((i - 0.5) / TOTAL_FOTOS) * 100;
    destino = posicion * 10;
    await esperar(1200);

    const circulo = crearCirculo(i);
    circulo.style.left = `${posicion}%`;
    circulos.append(circulo);
    await esperar(600);

    circulo.style.left = "50%";
    circulo.classList.add("cerca"); // se acerca
    final.classList.add("difuso");
    await esperar(2900); // 0.9 s de viaje + 2 s a la vista

    circulo.style.left = `${posicion}%`;
    circulo.classList.remove("cerca"); // regresa a la línea
    final.classList.remove("difuso");
    await esperar(1000);
  }

  destino = 1000;
  await esperar(2000);
  final.className = ""; // vuelve el 2027 grande al centro
  circulos.replaceChildren();
  await esperar(3000); // 2027 en grande
  final.className = "fin"; // el año sube
  document.getElementById("postal").classList.add("abierta");
  enMarcha = false;
}

// Presiona la tecla P para probar la animación sin esperar
document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "p") mostrarFinal();
});
// Presiona la tecla C para ver solo la carta mientras la escribes
document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() !== "c" || enMarcha) return;
  const final = document.getElementById("final");
  final.hidden = false;
  final.className = "fin";
  document.getElementById("postal").classList.add("abierta");
});

// ---------- Felicitación animada ----------
async function saludar() {
  const saludo = document.createElement("div");
  saludo.id = "saludo";

  const frase = document.createElement("h2");
  let n = 0;
  for (const palabra of "¡Feliz Año Nuevooooo mi reinaaaaaa!".split(" ")) {
    const grupo = document.createElement("em");
    for (const letra of palabra) {
      const b = document.createElement("b");
      b.textContent = letra;
      b.style.setProperty("--n", n++);
      grupo.append(b);
    }
    frase.append(grupo, " ");
  }
  saludo.append(frase);

  const adornos = ["🎉", "✨", "🎆", "💛", "💖", "🥳"];
  for (let i = 0; i < 45; i++) {
    const s = document.createElement("s");
    s.textContent = adornos[i % adornos.length];
    s.style.left = `${Math.random() * 100}%`;
    s.style.animationDelay = `${Math.random() * -4}s`;
    s.style.animationDuration = `${2.5 + Math.random() * 2}s`;
    saludo.append(s);
  }

  document.body.append(saludo);
  await esperar(4400);
  saludo.classList.add("adios");
  await esperar(600);
  saludo.remove();
}