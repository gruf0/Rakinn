"use strict";

const NIVEL_MAXIMO = 75;
const PREGUNTAS_POR_RETO = 5;
const COOLDOWN_DIARIO_MS = 24 * 60 * 60 * 1000;
const COOLDOWN_SEMANAL_MS = 7 * 24 * 60 * 60 * 1000;

const BANDERAS_PAIS = Object.freeze({
  "Chile": "🏔️",
  "Argentina": "☀️",
  "México": "🌵",
  "Mexico": "🌵",
  "Colombia": "☕",
  "Perú": "🏛️",
  "Peru": "🏛️",
  "España": "🌞",
  "Espana": "🌞",
  "Estados Unidos": "🦅",
  "Brasil": "🌴",
  "Uruguay": "🌊"
});

function normalizarPais(pais) {
  const limpio = String(pais || "").trim();
  if (!limpio) return "Chile";
  if (BANDERAS_PAIS[limpio]) {
    if (limpio === "Mexico") return "México";
    if (limpio === "Peru") return "Perú";
    if (limpio === "Espana") return "España";
    return limpio;
  }
  const lower = limpio.toLowerCase();
  if (lower.includes("chile")) return "Chile";
  if (lower.includes("argentina")) return "Argentina";
  if (lower.includes("méxico") || lower.includes("mexico")) return "México";
  if (lower.includes("colombia")) return "Colombia";
  if (lower.includes("perú") || lower.includes("peru")) return "Perú";
  if (lower.includes("españa") || lower.includes("espana")) return "España";
  if (lower.includes("estados unidos") || lower.includes("ee.uu") || lower.includes("usa")) return "Estados Unidos";
  if (lower.includes("brasil")) return "Brasil";
  if (lower.includes("uruguay")) return "Uruguay";
  return limpio;
}

function obtenerBandera(pais) {
  const canon = normalizarPais(pais);
  return BANDERAS_PAIS[canon] || "🌎";
}

function generarNombreInvitadoAleatorio() {
  const sufijos = ["Nova", "Rex", "Pixel", "Orbit", "Vortex", "Koda", "Echo", "Zeta"];
  const palabra = sufijos[Math.floor(Math.random() * sufijos.length)];
  const numero = Math.floor(1000 + Math.random() * 9000);
  return `GuestUser_${palabra}${numero}`;
}

function mezclarArray(items) {
  const copia = [...items];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function prepararPreguntaAleatoria(preg) {
  const pares = preg.opciones.map((texto, idx) => ({
    texto,
    esCorrecta: idx === preg.indiceCorrecto
  }));
  const mezcladas = mezclarArray(pares);
  return {
    ...preg,
    opciones: mezcladas.map((item) => item.texto),
    indiceCorrecto: mezcladas.findIndex((item) => item.esCorrecta)
  };
}

function xpRequeridoParaSubir(nivel) {
  const n = Math.max(1, Math.min(NIVEL_MAXIMO - 1, Number(nivel) || 1));
  return 100 + (n - 1) * 35;
}

function calcularProgresoNivel(xpTotal) {
  let xpRestante = Math.max(0, Number(xpTotal) || 0);
  let nivel = 1;

  while (nivel < NIVEL_MAXIMO) {
    const costo = xpRequeridoParaSubir(nivel);
    if (xpRestante >= costo) {
      xpRestante -= costo;
      nivel += 1;
    } else {
      break;
    }
  }

  const esMax = nivel >= NIVEL_MAXIMO;
  const necesarioSiguiente = esMax ? 1 : xpRequeridoParaSubir(nivel);
  const actualEnNivel = esMax ? necesarioSiguiente : xpRestante;
  const porcentaje = esMax ? 100 : Math.min(100, Math.round((actualEnNivel / necesarioSiguiente) * 100));
  const ligaIdx = Math.min(Math.floor(((nivel - 1) / NIVEL_MAXIMO) * 6), 5);

  return {
    nivel,
    actualEnNivel,
    necesarioSiguiente,
    porcentaje,
    ligaIdx,
    esMax
  };
}

const PESOS_XP = Object.freeze({
  facil: 20,
  media: 35,
  dificil: 55,
  maestro: 75
});

const PESOS_MONEDAS = Object.freeze({
  facil: 10,
  media: 15,
  dificil: 25,
  maestro: 40
});

const CONSEJOS_APRENDIZAJE = [
  "Para multiplicar por 25 mentalmente, divide entre 4 y agrega dos ceros (ej. 36 × 25 = 9 × 100 = 900).",
  "En acertijos de lógica, prueba primero con números pequeños o trabaja desde el resultado final hacia atrás.",
  "En geometría, dividir una figura irregular en triángulos o rectángulos suele revelar la respuesta rápido.",
  "En probabilidad, a veces calcular 1 - P(ninguno) es mucho más rápido que sumar todos los casos.",
  "Para sacar el 15% de un número, calcula el 10% y súmale su mitad (5%)."
];

const RETO_SEMANAL = {
  titulo: "La Balanza y los 12 Lingotes",
  enunciado: "Tienes 12 lingotes idénticos a simple vista, pero 1 tiene un peso distinto (puede ser más pesado o más liviano). Usando una balanza de platillos, ¿cuál es el número mínimo de pesajes garantizados para encontrarlo?",
  pista: "Cada pesaje de platillos tiene 3 resultados posibles (izquierda baja, derecha baja, equilibrio). Con n pesajes puedes distinguir hasta 3ⁿ estados.",
  opciones: ["2 pesajes", "3 pesajes", "4 pesajes", "5 pesajes"],
  indiceCorrecto: 1,
  xp: 250,
  monedas: 120,
  explicacion: "Con 3 pesajes se distinguen hasta 3³ = 27 casos, suficiente para los 12 lingotes × 2 direcciones (más pesado o más liviano) = 24 posibilidades."
};

const MODULOS_ESTUDIO = [
  {
    titulo: "🔢 Aritmética y Divisibilidad",
    formula: "MCD × mcm = a × b · % = (Parte / Total) × 100",
    resumen: "Factorización prima, congruencias básicas, fracciones y porcentajes encadenados."
  },
  {
    titulo: "📐 Álgebra y Ecuaciones",
    formula: "(a ± b)² = a² ± 2ab + b² · ax² + bx + c = 0",
    resumen: "Sistemas lineales, identidades algebraicas, desigualdades y raíces de ecuaciones."
  },
  {
    titulo: "📏 Geometría y Trigonometría",
    formula: "a² + b² = c² · sen²θ + cos²θ = 1",
    resumen: "Teorema de Pitágoras, semejanza, áreas sombreadas, radianes y ángulos notables."
  },
  {
    titulo: "∫ Cálculo, Estadística y Probabilidad",
    formula: "d/dx(xⁿ) = n·xⁿ⁻¹ · P(A) = Favorables / Posibles",
    resumen: "Derivadas, límites sencillos, combinatoria, media/mediana y probabilidad condicional."
  },
  {
    titulo: "🧩 Lógica, Cálculo Mental e Historia",
    formula: "Contradicción · Paridad · n² con fin en 5 = d(d+1)·100 + 25",
    resumen: "Razonamiento deductivo, trucos rápidos de cálculo y evolución de los sistemas numéricos."
  }
];

const PROBLEMAS_ESTUDIO_GUIADOS = [
  {
    tema: "Álgebra Avanzada",
    enunciado: "Si x + 1/x = 4, ¿cuál es el valor de x² + 1/x²?",
    solucion: "Eleva ambos lados al cuadrado: (x + 1/x)² = 4² => x² + 2 + 1/x² = 16 => x² + 1/x² = 14."
  },
  {
    tema: "Probabilidad y Combinatoria",
    enunciado: "Al lanzar dos dados justos, ¿cuál es la probabilidad de que la suma sea 9?",
    solucion: "Combinaciones que suman 9: (3,6), (4,5), (5,4), (6,3) => 4 casos favorables de 36 posibles => 4/36 = 1/9."
  },
  {
    tema: "Cálculo Diferencial",
    enunciado: "Encuentra la pendiente de la recta tangente a f(x) = x³ - 3x en x = 2.",
    solucion: "Derivamos: f'(x) = 3x² - 3. Evaluamos en x = 2: f'(2) = 3(4) - 3 = 9."
  },
  {
    tema: "Lógica Deductiva",
    enunciado: "Tres cajas están etiquetadas 'Manzanas', 'Naranjas' y 'Mezcla', pero todas las etiquetas están mal. Sacas 1 fruta de 'Mezcla' y es manzana. ¿Qué hay en 'Mezcla'?",
    solucion: "Como la etiqueta 'Mezcla' es falsa y sacaste una manzana, esa caja solo contiene Manzanas (100%)."
  },
  {
    tema: "Geometría Analítica / Plana",
    enunciado: "Un triángulo rectángulo tiene hipotenusa 13 y un cateto 5. ¿Cuál es su área?",
    solucion: "El otro cateto es √(13² - 5²) = √144 = 12. Área = (5 × 12) / 2 = 30."
  }
];

const ETIQUETAS_DIFICULTAD = Object.freeze({
  facil: { clase: "badge--easy", texto: "🟢 Fácil" },
  media: { clase: "badge--medium", texto: "🟡 Media" },
  dificil: { clase: "badge--hard", texto: "🔴 Difícil" },
  maestro: { clase: "badge--master", texto: "🟣 Maestro" }
});

const ETIQUETAS_SECCION = Object.freeze({
  aritmetica: "Aritmética",
  algebra: "Álgebra",
  geometria: "Geometría",
  trigonometria: "Trigonometría",
  calculo: "Cálculo",
  estadistica: "Estadística",
  probabilidad: "Probabilidad",
  "logica-acertijos": "Lógica y acertijos matemáticos",
  "calculo-mental": "Cálculo mental",
  "historia-matematicas": "Historia de las matemáticas"
});

const ETIQUETAS_EDAD = Object.freeze({
  "7-10": "🧒 7–10 años",
  "11-14": "🧑 11–14 años",
  "15-17": "🎓 15–17 años",
  "18+": "🧠 18+ años"
});

const ETIQUETAS_CATEGORIA_TIENDA = Object.freeze({
  skin: "🎨 Ambientes",
  avatar: "🎭 Avatares",
  frame: "✨ Marcos",
  boost: "⚡ Packs XP"
});

const CATALOGO_TIENDA = [
  { id: "skin_cyber", tipo: "skin", valor: "cyber", icono: "💎", precio: 35, titulo: "Cyber Azul", desc: "Ambiente tecnológico azul y rejilla luminosa" },
  { id: "skin_sunset", tipo: "skin", valor: "sunset", icono: "🌅", precio: 60, titulo: "Atardecer Solar", desc: "Ambiente solar cálido con resplandor de horizonte" },
  { id: "skin_amethyst", tipo: "skin", valor: "amethyst", icono: "🔮", precio: 95, titulo: "Amatista Real", desc: "Ambiente cósmico violeta y destellos magenta" },

  { id: "avatar_fox", tipo: "avatar", valor: "🦊", icono: "🦊", precio: 20, titulo: "Zorro Astuto", desc: "Agilidad mental para resolver acertijos" },
  { id: "avatar_robot", tipo: "avatar", valor: "🤖", icono: "🤖", precio: 40, titulo: "Androide Lógico", desc: "Compañero preciso de cálculo y patrones" },
  { id: "avatar_wizard", tipo: "avatar", valor: "🧙‍♂️", icono: "🧙‍♂️", precio: 80, titulo: "Sabio Matemático", desc: "Insignia de estrategia avanzada" },
  { id: "avatar_crown", tipo: "avatar", valor: "👑", icono: "👑", precio: 140, titulo: "Corona de Maestro", desc: "Emblema dorado de campeón Rakin" },

  { id: "frame_silver", tipo: "frame", valor: "silver", icono: "🥈", precio: 30, titulo: "Borde Plata", desc: "Contorno limpio y elegante en tu avatar" },
  { id: "frame_gold", tipo: "frame", valor: "gold", icono: "✨", precio: 75, titulo: "Marco Dorado", desc: "Borde luminoso dorado en tu perfil" },

  { id: "pack_xp_chico", tipo: "boost", xpBonus: 120, icono: "⚡", precio: 25, titulo: "Impulso +120 XP", desc: "Suma 120 XP directos a tu nivel actual" },
  { id: "pack_xp_medio", tipo: "boost", xpBonus: 260, icono: "🚀", precio: 50, titulo: "Impulso +260 XP", desc: "Suma 260 XP directos para acelerar tu subida" },
  { id: "pack_xp_grande", tipo: "boost", xpBonus: 580, icono: "🌌", precio: 110, titulo: "Mega Carga +580 XP", desc: "Gran impulso de experiencia para escalar ligas" }
];

const DESAFIOS_DIARIOS = [
  { id: "d_reto", icono: "⚔️", titulo: "Misión Diaria I · Estrategia", desc: "Cooldown de 24h al reclamar", xp: 60, monedas: 25 },
  { id: "d_racha", icono: "🔥", titulo: "Misión Diaria II · Precisión", desc: "Cooldown de 24h al reclamar", xp: 80, monedas: 35 },
  { id: "d_xp", icono: "🧠", titulo: "Misión Diaria III · Maestría", desc: "Cooldown de 24h al reclamar", xp: 110, monedas: 50 }
];

const LIGAS = ["🥉 Bronce", "🥈 Plata", "🥇 Oro", "💠 Zafiro", "♦️ Rubí", "👑 Diamante"];

const LOGROS = [
  { id: "first-hit", icon: "🎯", title: "Primer acierto", desc: "Acierta al menos 1 problema" },
  { id: "streak-3", icon: "🔥", title: "Racha x3", desc: "3 aciertos consecutivos" },
  { id: "high-acc", icon: "🧠", title: "Precisión 80%+", desc: "80% o más de aciertos" },
  { id: "perfect", icon: "👑", title: "Reto perfecto", desc: "100% de respuestas correctas" }
];

function crearPregunta(id, seccion, edad, dificultad, enunciado, opciones, indiceCorrecto, pista, explicacion) {
  return { id, seccion, edad, dificultad, enunciado, opciones, indiceCorrecto, pista, explicacion };
}

const BANCO_PREGUNTAS = [
  // ================= ARITMÉTICA =================
  crearPregunta(101, "aritmetica", "7-10", "facil", "¿Cuál es el resultado de 48 + 37?", ["75", "85", "83", "95"], 1, "Separa 37 en 30 + 7 y suma por partes.", "48 + 30 = 78; 78 + 7 = 85."),
  crearPregunta(102, "aritmetica", "7-10", "facil", "¿Cuál es el resultado de 9 × 7?", ["56", "63", "72", "49"], 1, "Piensa en 10 × 7 y réstale una vez 7.", "70 - 7 = 63."),
  crearPregunta(103, "aritmetica", "7-10", "facil", "¿Cuánto es 144 ÷ 12?", ["10", "11", "12", "14"], 2, "¿Qué número multiplicado por sí mismo da 144?", "12 × 12 = 144."),
  crearPregunta(104, "aritmetica", "7-10", "facil", "¿Cuánto es 120 - 45?", ["65", "75", "85", "55"], 1, "Resta 40 primero y luego 5.", "120 - 40 = 80; 80 - 5 = 75."),
  crearPregunta(105, "aritmetica", "7-10", "facil", "¿Cuál es el doble de 36?", ["62", "72", "68", "82"], 1, "Multiplica 36 por 2.", "36 × 2 = 72."),

  crearPregunta(106, "aritmetica", "11-14", "media", "¿Cuál es el residuo de dividir 29 entre 5?", ["2", "3", "4", "5"], 2, "Busca el múltiplo de 5 más cercano sin pasarte de 29.", "5 × 5 = 25, y 29 - 25 = 4."),
  crearPregunta(107, "aritmetica", "11-14", "media", "¿Cuál es el resultado de 1/4 + 3/8?", ["4/12", "5/8", "7/8", "1/2"], 1, "Convierte 1/4 a 2/8 y suma.", "2/8 + 3/8 = 5/8."),
  crearPregunta(108, "aritmetica", "11-14", "media", "¿Cuál es el MCD de 24 y 36?", ["6", "8", "12", "18"], 2, "Mayor divisor común de ambos números.", "El MCD de 24 y 36 es 12."),
  crearPregunta(109, "aritmetica", "11-14", "media", "¿Cuánto es 3/5 de 50?", ["15", "25", "30", "35"], 2, "Divide 50 entre 5 y multiplica por 3.", "10 × 3 = 30."),
  crearPregunta(110, "aritmetica", "11-14", "media", "¿Cuál es el valor de 2⁴ + 3²?", ["17", "25", "22", "19"], 1, "2⁴ = 16 y 3² = 9.", "16 + 9 = 25."),

  crearPregunta(111, "aritmetica", "15-17", "dificil", "¿Cuánto es el 15% de 200 más el 20% de 150?", ["50", "60", "65", "70"], 1, "15% de 200 = 30; 20% de 150 = 30.", "30 + 30 = 60."),
  crearPregunta(112, "aritmetica", "15-17", "dificil", "¿Cuál es el mínimo común múltiplo (mcm) de 12 y 18?", ["24", "36", "48", "72"], 1, "Factoriza: 12 = 2²·3 y 18 = 2·3².", "mcm = 2² · 3² = 36."),
  crearPregunta(113, "aritmetica", "15-17", "dificil", "Si un precio sube 10% y luego baja 10% sobre $100, ¿queda en?", ["$100", "$99", "$101", "$90"], 1, "100 -> 110 -> 110 - 11 = 99.", "Queda en $99 (1% menos)."),
  crearPregunta(114, "aritmetica", "15-17", "dificil", "¿Cuál es el resultado de (3/4) ÷ (9/8)?", ["2/3", "27/32", "3/2", "1/2"], 0, "Multiplica por el inverso: (3/4) × (8/9).", "24/36 = 2/3."),
  crearPregunta(115, "aritmetica", "15-17", "dificil", "¿Cuántos números primos hay entre 10 y 20?", ["3", "4", "5", "6"], 1, "Primos entre 10 y 20: 11, 13, 17 y 19.", "Son 4 números primos."),

  crearPregunta(116, "aritmetica", "18+", "maestro", "¿Cuál es el residuo de dividir 2²⁰ entre 3?", ["0", "1", "2", "3"], 1, "2 ≡ -1 (mod 3); eleva a 20.", "(-1)²⁰ = 1, residuo 1."),
  crearPregunta(117, "aritmetica", "18+", "maestro", "¿Cuántos divisores positivos tiene 72?", ["8", "10", "12", "15"], 2, "72 = 2³ × 3² => (3+1)(2+1).", "4 × 3 = 12 divisores."),
  crearPregunta(118, "aritmetica", "18+", "maestro", "¿Cuál es la última cifra de 7⁴³?", ["7", "9", "3", "1"], 2, "Las últimas cifras de 7ⁿ se repiten cada 4: 7, 9, 3, 1.", "43 mod 4 = 3 => termina en 3."),
  crearPregunta(119, "aritmetica", "18+", "maestro", "Suma de los primeros 20 números pares positivos (2 + 4 + ... + 40):", ["400", "420", "440", "380"], 1, "2 × (20 × 21 / 2) = 20 × 21.", "20 × 21 = 420."),
  crearPregunta(120, "aritmetica", "18+", "maestro", "¿Cuántos ceros finales tiene 100! (factorial de 100)?", ["20", "24", "25", "10"], 1, "Suma ⌊100/5⌋ + ⌊100/25⌋.", "20 + 4 = 24 ceros."),

  // ================= ÁLGEBRA =================
  crearPregunta(201, "algebra", "11-14", "facil", "Resuelve para x: x + 9 = 21", ["10", "11", "12", "13"], 2, "Resta 9 en ambos lados.", "x = 21 - 9 = 12."),
  crearPregunta(202, "algebra", "11-14", "facil", "Si 3x = 27, ¿cuánto vale x?", ["6", "7", "8", "9"], 3, "Divide 27 entre 3.", "x = 9."),
  crearPregunta(203, "algebra", "11-14", "facil", "Simplifica: 4a + 3b - 2a + b", ["2a + 4b", "6a + 4b", "2a + 2b", "6a + 2b"], 0, "Agrupa términos semejantes.", "2a + 4b."),
  crearPregunta(204, "algebra", "11-14", "facil", "Evalúa 2x + 5 cuando x = 4:", ["11", "12", "13", "14"], 2, "2(4) + 5.", "8 + 5 = 13."),
  crearPregunta(205, "algebra", "11-14", "facil", "Resuelve: x - 14 = 6", ["8", "18", "20", "10"], 2, "Suma 14 a ambos lados.", "x = 6 + 14 = 20."),

  crearPregunta(206, "algebra", "15-17", "media", "¿A qué es igual (x + 5)²?", ["x² + 25", "x² + 5x + 25", "x² + 10x + 25", "2x + 10"], 2, "Cuadrado de binomio: a² + 2ab + b².", "x² + 10x + 25."),
  crearPregunta(207, "algebra", "15-17", "media", "Factoriza x² - 16:", ["(x - 4)²", "(x - 8)(x + 2)", "(x - 4)(x + 4)", "(x - 16)(x + 1)"], 2, "Diferencia de cuadrados.", "(x - 4)(x + 4)."),
  crearPregunta(208, "algebra", "15-17", "media", "Si 2x - 4 = 10, ¿cuánto vale x + 2?", ["7", "9", "11", "5"], 1, "Halla x = 7 y suma 2.", "7 + 2 = 9."),
  crearPregunta(209, "algebra", "15-17", "media", "Resuelve el sistema: x + y = 10 y x - y = 4. ¿Cuánto vale x?", ["3", "7", "6", "5"], 1, "Suma ambas ecuaciones: 2x = 14.", "x = 7."),
  crearPregunta(210, "algebra", "15-17", "media", "Simplifica (3x²)³:", ["9x⁵", "27x⁶", "9x⁶", "27x⁵"], 1, "3³ = 27 y (x²)³ = x⁶.", "27x⁶."),

  crearPregunta(211, "algebra", "15-17", "dificil", "Raíces reales de x² - 5x + 6 = 0:", ["1 y 6", "2 y 3", "-2 y -3", "-1 y -6"], 1, "(x - 2)(x - 3) = 0.", "x = 2 y x = 3."),
  crearPregunta(212, "algebra", "18+", "dificil", "Si x + y = 7 y xy = 10, ¿cuánto vale x² + y²?", ["29", "39", "49", "21"], 0, "(x + y)² - 2xy.", "49 - 20 = 29."),
  crearPregunta(213, "algebra", "18+", "dificil", "Resuelve para x: 2^(x+1) = 16", ["2", "3", "4", "5"], 1, "16 = 2⁴ => x + 1 = 4.", "x = 3."),
  crearPregunta(214, "algebra", "18+", "dificil", "Si log₁₀(x) = 3, ¿cuánto vale x?", ["30", "100", "1000", "300"], 2, "10³ = x.", "x = 1000."),
  crearPregunta(215, "algebra", "18+", "dificil", "Suma de las raíces de 2x² - 8x + 5 = 0:", ["4", "-4", "2.5", "8"], 0, "Suma de raíces = -b/a = 8/2.", "4."),

  crearPregunta(216, "algebra", "18+", "maestro", "Si x + 1/x = 4, ¿cuál es el valor de x³ + 1/x³?", ["48", "52", "64", "36"], 1, "4³ - 3(4).", "64 - 12 = 52."),
  crearPregunta(217, "algebra", "18+", "maestro", "¿Para qué k la ecuación x² + kx + 9 = 0 tiene raíz doble positiva?", ["k = 6", "k = -6", "k = 3", "k = -3"], 1, "(x - 3)² = x² - 6x + 9.", "k = -6."),
  crearPregunta(218, "algebra", "18+", "maestro", "Si f(x) = 2x + 3 y g(x) = x², ¿cuánto vale f(g(2))?", ["11", "19", "25", "14"], 0, "g(2) = 4; luego f(4) = 2(4) + 3.", "11."),
  crearPregunta(219, "algebra", "18+", "maestro", "Resuelve: |2x - 6| = 10 y da la suma de soluciones:", ["6", "8", "10", "3"], 0, "2x - 6 = 10 (x=8) o 2x - 6 = -10 (x=-2).", "8 + (-2) = 6."),
  crearPregunta(220, "algebra", "18+", "maestro", "Si a + b + c = 0, ¿a qué equivale a³ + b³ + c³?", ["0", "3abc", "abc", "a²+b²+c²"], 1, "Identidad algebraica clásica cuando a+b+c = 0.", "3abc."),

  // ================= GEOMETRÍA =================
  crearPregunta(301, "geometria", "7-10", "facil", "Suma de ángulos interiores de un triángulo:", ["90°", "180°", "270°", "360°"], 1, "Equivale a un ángulo llano.", "180°."),
  crearPregunta(302, "geometria", "7-10", "facil", "¿Cuál es el área de un cuadrado de lado 6 cm?", ["24 cm²", "36 cm²", "12 cm²", "48 cm²"], 1, "Lado × lado.", "36 cm²."),
  crearPregunta(303, "geometria", "7-10", "facil", "¿Cuántos lados tiene un hexágono?", ["5", "6", "7", "8"], 1, "'Hexa' significa seis.", "6 lados."),
  crearPregunta(304, "geometria", "7-10", "facil", "¿Cuántos grados tiene un ángulo recto?", ["45°", "90°", "180°", "360°"], 1, "Es una esquina perpendicular.", "90°."),
  crearPregunta(305, "geometria", "7-10", "facil", "Perímetro de un cuadrado de lado 5 cm:", ["10 cm", "20 cm", "25 cm", "15 cm"], 1, "4 × 5.", "20 cm."),

  crearPregunta(306, "geometria", "11-14", "media", "Catetos 6 y 8 => Hipotenusa:", ["10", "12", "14", "9"], 0, "Pitágoras: √(36 + 64).", "10."),
  crearPregunta(307, "geometria", "11-14", "media", "Área de un triángulo de base 10 y altura 6:", ["60", "30", "16", "20"], 1, "(base × altura) / 2.", "30."),
  crearPregunta(308, "geometria", "11-14", "media", "Perímetro de un rectángulo de 7 cm por 4 cm:", ["28 cm", "11 cm", "22 cm", "14 cm"], 2, "2 × (7 + 4).", "22 cm."),
  crearPregunta(309, "geometria", "11-14", "media", "Área de un trapecio con bases 6 y 10 y altura 4:", ["32", "64", "20", "40"], 0, "((6 + 10) / 2) × 4.", "32."),
  crearPregunta(310, "geometria", "11-14", "media", "Ángulo suplementario de 65°:", ["25°", "115°", "125°", "35°"], 1, "Suman 180°: 180° - 65°.", "115°."),

  crearPregunta(311, "geometria", "15-17", "dificil", "Suma de ángulos interiores de un octágono regular:", ["720°", "900°", "1080°", "1260°"], 2, "180° × (8 - 2).", "1080°."),
  crearPregunta(312, "geometria", "15-17", "dificil", "Diagonal de un cuadrado de lado 5:", ["10", "5√2", "25", "10√2"], 1, "Diagonal = L√2.", "5√2."),
  crearPregunta(313, "geometria", "15-17", "dificil", "Longitud de circunferencia de radio 4:", ["4π", "8π", "16π", "2π"], 1, "2πr con r = 4.", "8π."),
  crearPregunta(314, "geometria", "15-17", "dificil", "Un ángulo exterior de un triángulo equivale a:", ["90°", "Suma de los dos interiores no adyacentes", "180°", "La mitad de la base"], 1, "Propiedad fundamental del ángulo exterior.", "Suma de los dos interiores no adyacentes."),
  crearPregunta(315, "geometria", "15-17", "dificil", "Volumen de un cubo de arista 3 cm:", ["9 cm³", "18 cm³", "27 cm³", "36 cm³"], 2, "3³.", "27 cm³."),

  crearPregunta(316, "geometria", "18+", "maestro", "Círculo de radio 6 y sector de 60°. ¿Área del sector?", ["6π", "12π", "36π", "3π"], 0, "(60/360) × π(36).", "6π."),
  crearPregunta(317, "geometria", "18+", "maestro", "Distancia entre (1, 2) y (4, 6):", ["4", "5", "7", "25"], 1, "√(3² + 4²).", "5."),
  crearPregunta(318, "geometria", "18+", "maestro", "Pendiente de la recta que pasa por (2, 3) y (6, 11):", ["1", "2", "3", "4"], 1, "(11 - 3) / (6 - 2) = 8 / 4.", "2."),
  crearPregunta(319, "geometria", "18+", "maestro", "Área de un triángulo equilátero de lado 4:", ["4√3", "8√3", "16√3", "2√3"], 0, "(L²√3) / 4 con L = 4.", "4√3."),
  crearPregunta(320, "geometria", "18+", "maestro", "Número de diagonales de un hexágono:", ["6", "9", "12", "15"], 1, "n(n - 3) / 2 con n = 6.", "6 × 3 / 2 = 9."),

  // ================= TRIGONOMETRÍA =================
  crearPregunta(401, "trigonometria", "15-17", "facil", "π radianes en grados:", ["90°", "180°", "270°", "360°"], 1, "Media vuelta en radianes.", "180°."),
  crearPregunta(402, "trigonometria", "15-17", "facil", "¿Cuánto vale π/2 radianes en grados?", ["45°", "60°", "90°", "120°"], 2, "180° / 2.", "90°."),
  crearPregunta(403, "trigonometria", "15-17", "facil", "¿Cuánto vale cos(0°)?", ["0", "1", "-1", "1/2"], 1, "Coordenada x en 0°.", "1."),
  crearPregunta(404, "trigonometria", "15-17", "facil", "¿Cuánto vale sin(0°)?", ["0", "1", "-1", "1/2"], 0, "Coordenada y en 0°.", "0."),
  crearPregunta(405, "trigonometria", "15-17", "facil", "2π radianes en grados:", ["90°", "180°", "270°", "360°"], 3, "Vuelta completa.", "360°."),

  crearPregunta(406, "trigonometria", "15-17", "media", "Valor de sin(30°):", ["0", "1/2", "√2/2", "√3/2"], 1, "Ángulo notable de 30°.", "1/2."),
  crearPregunta(407, "trigonometria", "15-17", "media", "¿Cuál es el valor de tan(45°)?", ["0", "1", "√3", "∞"], 1, "sin(45°) / cos(45°).", "1."),
  crearPregunta(408, "trigonometria", "15-17", "media", "¿A qué equivale sen²(θ) + cos²(θ)?", ["0", "1", "2", "tan(θ)"], 1, "Identidad pitagórica.", "1."),
  crearPregunta(409, "trigonometria", "15-17", "media", "Valor de sin(90°):", ["0", "1", "-1", "1/2"], 1, "Máximo del seno en [0, 2π].", "1."),
  crearPregunta(410, "trigonometria", "15-17", "media", "Valor de cos(90°):", ["0", "1", "-1", "1/2"], 0, "En 90°, x = 0.", "0."),

  crearPregunta(411, "trigonometria", "18+", "dificil", "Valor de cos(60°):", ["√3/2", "√2/2", "1/2", "0"], 2, "Igual a sin(30°).", "1/2."),
  crearPregunta(412, "trigonometria", "18+", "dificil", "Valor de sin(150°):", ["1/2", "-1/2", "√3/2", "-√3/2"], 0, "Cuadrante II, suplemento 30°.", "1/2."),
  crearPregunta(413, "trigonometria", "18+", "dificil", "Valor de cos(180°):", ["0", "1", "-1", "1/2"], 2, "En -1 en el eje x.", "-1."),
  crearPregunta(414, "trigonometria", "18+", "dificil", "Valor de sin(45°):", ["1/2", "√2/2", "√3/2", "1"], 1, "Ángulo notable de 45°.", "√2/2."),
  crearPregunta(415, "trigonometria", "18+", "dificil", "Valor de cos(30°):", ["1/2", "√2/2", "√3/2", "1"], 2, "Ángulo notable de 30°.", "√3/2."),

  crearPregunta(416, "trigonometria", "18+", "maestro", "Si sen(θ) = 3/5 y θ ∈ I cuadrante, ¿tan(θ)?", ["3/4", "4/3", "3/5", "4/5"], 0, "Triángulo 3-4-5 => adyacente = 4.", "3/4."),
  crearPregunta(417, "trigonometria", "18+", "maestro", "¿A qué es igual 2·sin(x)·cos(x)?", ["sin(2x)", "cos(2x)", "sin²(x)", "cos²(x)"], 0, "Identidad del ángulo doble del seno.", "sin(2x)."),
  crearPregunta(418, "trigonometria", "18+", "maestro", "¿A qué es igual cos²(x) - sin²(x)?", ["sin(2x)", "cos(2x)", "1", "0"], 1, "Identidad del ángulo doble del coseno.", "cos(2x)."),
  crearPregunta(419, "trigonometria", "18+", "maestro", "Valor de sin(210°):", ["1/2", "-1/2", "√3/2", "-√3/2"], 1, "Cuadrante III (seno negativo), referencia 30°.", "-1/2."),
  crearPregunta(420, "trigonometria", "18+", "maestro", "1 + tan²(θ) equivale a:", ["sec²(θ)", "csc²(θ)", "cot²(θ)", "1"], 0, "Identidad trigonométrica derivada.", "sec²(θ)."),

  // ================= CÁLCULO =================
  crearPregunta(501, "calculo", "18+", "facil", "Derivada de f(x) = 7:", ["7", "1", "0", "7x"], 2, "Derivada de constante = 0.", "0."),
  crearPregunta(502, "calculo", "18+", "facil", "Derivada de f(x) = x:", ["0", "1", "x", "2x"], 1, "d/dx(x) = 1.", "1."),
  crearPregunta(503, "calculo", "18+", "facil", "Derivada de f(x) = x²:", ["x", "2x", "x²", "2"], 1, "Baja el 2 y resta 1 al exponente.", "2x."),
  crearPregunta(504, "calculo", "18+", "facil", "Derivada de f(x) = 5x:", ["5", "5x", "0", "x"], 0, "d/dx(kx) = k.", "5."),
  crearPregunta(505, "calculo", "18+", "facil", "Derivada de f(x) = x³:", ["3x", "3x²", "x²", "9x²"], 1, "Baja el 3 y queda x².", "3x²."),

  crearPregunta(506, "calculo", "18+", "media", "Derivada de 4x³ - 5x² + 2x - 9:", ["12x² - 10x + 2", "12x² - 5x + 2", "4x² - 10x + 2", "12x³ - 10x²"], 0, "Deriva término a término.", "12x² - 10x + 2."),
  crearPregunta(507, "calculo", "18+", "media", "Límite cuando x -> 3 de (2x + 1):", ["5", "6", "7", "9"], 2, "Sustituye x = 3.", "2(3) + 1 = 7."),
  crearPregunta(508, "calculo", "18+", "media", "Integral indefinida ∫ 2x dx:", ["x² + C", "2x² + C", "x + C", "2 + C"], 0, "d/dx(x² + C) = 2x.", "x² + C."),
  crearPregunta(509, "calculo", "18+", "media", "Derivada de f(x) = x⁴ + 2x:", ["4x³ + 2", "4x³ + 2x", "x³ + 2", "12x² + 2"], 0, "4x³ + 2.", "4x³ + 2."),
  crearPregunta(510, "calculo", "18+", "media", "Límite cuando x -> 2 de x² + 1:", ["3", "4", "5", "6"], 2, "2² + 1.", "5."),

  crearPregunta(511, "calculo", "18+", "dificil", "Derivada de f(x) = e^(3x):", ["e^(3x)", "3e^(3x)", "3xe^(2x)", "e^(x)/3"], 1, "Regla de la cadena: 3 · e^(3x).", "3e^(3x)."),
  crearPregunta(512, "calculo", "18+", "dificil", "Límite cuando x -> 0 de sin(x)/x:", ["0", "1", "∞", "-1"], 1, "Límite notable fundamental.", "1."),
  crearPregunta(513, "calculo", "18+", "dificil", "Derivada de f(x) = ln(x) para x > 0:", ["1/x", "x", "e^x", "-1/x"], 0, "d/dx(ln x) = 1/x.", "1/x."),
  crearPregunta(514, "calculo", "18+", "dificil", "Derivada de f(x) = sin(2x):", ["cos(2x)", "2cos(2x)", "-2cos(2x)", "2sin(2x)"], 1, "Deriva el interior (2) y multiplica por cos(2x).", "2cos(2x)."),
  crearPregunta(515, "calculo", "18+", "dificil", "Integral indefinida ∫ cos(x) dx:", ["sin(x) + C", "-sin(x) + C", "cos(x) + C", "-cos(x) + C"], 0, "d/dx(sin x) = cos x.", "sin(x) + C."),

  crearPregunta(516, "calculo", "18+", "maestro", "Evalúa ∫₀² 3x² dx:", ["6", "8", "12", "24"], 1, "Antiderivada x³ evaluada de 0 a 2: 2³ - 0³.", "8."),
  crearPregunta(517, "calculo", "18+", "maestro", "¿En qué x tiene máximo local f(x) = -x² + 6x - 2?", ["x = -3", "x = 3", "x = 6", "x = 0"], 1, "f'(x) = -2x + 6 = 0 => x = 3.", "x = 3."),
  crearPregunta(518, "calculo", "18+", "maestro", "Derivada de f(x) = x · e^x:", ["e^x", "(x + 1)e^x", "x·e^x", "e^(2x)"], 1, "Regla del producto: 1·e^x + x·e^x.", "(x + 1)e^x."),
  crearPregunta(519, "calculo", "18+", "maestro", "Límite cuando x -> ∞ de (3x² + 2) / (x² - 1):", ["0", "1", "3", "∞"], 2, "Cociente de coeficientes principales: 3 / 1.", "3."),
  crearPregunta(520, "calculo", "18+", "maestro", "Evalúa ∫₀¹ 4x dx:", ["2", "4", "8", "1"], 0, "Antiderivada 2x² de 0 a 1: 2(1)² - 0.", "2."),

  // ================= ESTADÍSTICA =================
  crearPregunta(601, "estadistica", "11-14", "facil", "Media aritmética de [4, 6, 8, 10]:", ["6", "7", "8", "28"], 1, "28 / 4.", "7."),
  crearPregunta(602, "estadistica", "11-14", "facil", "¿Cuál es la moda en [2, 5, 5, 7, 9, 5, 2]?", ["2", "5", "7", "9"], 1, "Valor con mayor frecuencia.", "5."),
  crearPregunta(603, "estadistica", "11-14", "facil", "¿Cuál es el rango de [12, 4, 19, 8]?", ["8", "15", "19", "11"], 1, "Máximo - mínimo: 19 - 4.", "15."),
  crearPregunta(604, "estadistica", "11-14", "facil", "Media de [10, 20, 30]:", ["15", "20", "25", "60"], 1, "60 / 3.", "20."),
  crearPregunta(605, "estadistica", "11-14", "facil", "Moda en [1, 1, 3, 4, 4, 4, 2]:", ["1", "2", "3", "4"], 3, "El 4 aparece 3 veces.", "4."),

  crearPregunta(606, "estadistica", "11-14", "media", "Mediana de [3, 9, 5, 7, 11]:", ["5", "7", "9", "8"], 1, "Ordena [3, 5, 7, 9, 11] y toma el centro.", "7."),
  crearPregunta(607, "estadistica", "15-17", "media", "Si la media de 5 números es 12, ¿cuál es su suma?", ["17", "48", "60", "72"], 2, "12 × 5.", "60."),
  crearPregunta(608, "estadistica", "15-17", "media", "Mediana de [2, 4, 8, 10]:", ["5", "6", "7", "8"], 1, "(4 + 8) / 2.", "6."),
  crearPregunta(609, "estadistica", "15-17", "media", "Rango de [-5, 3, 12, 7]:", ["17", "7", "15", "9"], 0, "12 - (-5) = 17.", "17."),
  crearPregunta(610, "estadistica", "15-17", "media", "Media de [5, 5, 10, 20]:", ["8", "10", "12", "40"], 1, "40 / 4.", "10."),

  crearPregunta(611, "estadistica", "15-17", "dificil", "Si a todos los datos les sumas 5, ¿qué ocurre con la media?", ["Queda igual", "Aumenta en 5", "Se multiplica por 5", "Aumenta en 25"], 1, "Desplazamiento aditivo traslada la media.", "Aumenta en 5."),
  crearPregunta(612, "estadistica", "18+", "dificil", "Varianza poblacional de [2, 2, 2, 2]:", ["0", "2", "4", "1"], 0, "No hay dispersión.", "0."),
  crearPregunta(613, "estadistica", "18+", "dificil", "Si todos los datos se multiplican por 2, ¿qué pasa con la desviación estándar?", ["Queda igual", "Se duplica", "Se cuadruplica", "Se divide por 2"], 1, "Escala lineal positiva.", "Se duplica."),
  crearPregunta(614, "estadistica", "18+", "dificil", "Media de 6 datos es 15; se quita un dato de 15. Nueva media:", ["15", "14", "16", "12"], 0, "Quitar un valor igual a la media no la altera.", "15."),
  crearPregunta(615, "estadistica", "18+", "dificil", "Cuartil Q2 de un conjunto de datos equivale a:", ["La media", "La mediana", "El rango", "La moda"], 1, "Q2 es el percentil 50 o mediana.", "La mediana."),

  crearPregunta(616, "estadistica", "18+", "maestro", "Media de 4 números es 10; con un 5.º sube a 12. ¿5.º número?", ["12", "16", "20", "24"], 2, "60 - 40.", "20."),
  crearPregunta(617, "estadistica", "18+", "maestro", "Si los datos se multiplican por 3, ¿por cuánto se multiplica la varianza?", ["3", "6", "9", "√3"], 2, "3².", "9."),
  crearPregunta(618, "estadistica", "18+", "maestro", "Desviación estándar si la varianza es 49:", ["7", "49", "24.5", "14"], 0, "σ = √(σ²) = √49.", "7."),
  crearPregunta(619, "estadistica", "18+", "maestro", "Media de 3 números es 8; dos de ellos son 6 y 10. ¿Tercero?", ["6", "8", "10", "12"], 1, "24 - (6 + 10).", "8."),
  crearPregunta(620, "estadistica", "18+", "maestro", "Si la suma de desviaciones respecto a la media ∑(xᵢ - x̄) se calcula, siempre da:", ["1", "0", "n", "x̄"], 1, "Propiedad fundamental de la media aritmética.", "0."),

  // ================= PROBABILIDAD =================
  crearPregunta(701, "probabilidad", "11-14", "facil", "Probabilidad de cara en moneda justa:", ["1/4", "1/3", "1/2", "1"], 2, "1 caso favorable de 2.", "1/2."),
  crearPregunta(702, "probabilidad", "11-14", "facil", "Probabilidad de par en dado de 6 caras:", ["1/6", "1/3", "1/2", "2/3"], 2, "{2, 4, 6} -> 3 de 6.", "1/2."),
  crearPregunta(703, "probabilidad", "11-14", "facil", "Bolsa con 3 rojas y 1 azul. Probabilidad de azul:", ["1/3", "1/4", "3/4", "1/2"], 1, "1 de 4.", "1/4."),
  crearPregunta(704, "probabilidad", "11-14", "facil", "Probabilidad de sacar 7 en un dado normal de 6 caras:", ["1/6", "1/2", "0", "1"], 2, "Evento imposible.", "0."),
  crearPregunta(705, "probabilidad", "11-14", "facil", "Probabilidad de sacar un número del 1 al 6 en un dado:", ["1/6", "1/2", "1", "0"], 2, "Evento seguro.", "1."),

  crearPregunta(706, "probabilidad", "15-17", "media", "Si P(A) = 0.35, ¿probabilidad de que NO ocurra A?", ["0.35", "0.50", "0.65", "0.75"], 2, "1 - 0.35.", "0.65."),
  crearPregunta(707, "probabilidad", "15-17", "media", "Dos monedas: probabilidad de dos caras:", ["1/2", "1/3", "1/4", "3/4"], 2, "1/2 × 1/2.", "1/4."),
  crearPregunta(708, "probabilidad", "15-17", "media", "Dado: probabilidad de número mayor que 4:", ["1/6", "1/3", "1/2", "2/3"], 1, "{5, 6} -> 2/6.", "1/3."),
  crearPregunta(709, "probabilidad", "15-17", "media", "Dado: probabilidad de obtener exactamente 3:", ["1/6", "1/3", "1/2", "3/6"], 0, "1 caso de 6.", "1/6."),
  crearPregunta(710, "probabilidad", "15-17", "media", "Baraja de 10 cartas numeradas 1–10: P(múltiplo de 5):", ["1/10", "1/5", "1/2", "2/5"], 1, "{5, 10} -> 2/10 = 1/5.", "1/5."),

  crearPregunta(711, "probabilidad", "15-17", "dificil", "Dos dados: probabilidad de que sumen 7:", ["1/6", "1/9", "5/36", "1/12"], 0, "6 combinaciones de 36.", "1/6."),
  crearPregunta(712, "probabilidad", "18+", "dificil", "P(A) = 0.4 y P(B) = 0.5 independientes => P(A ∩ B):", ["0.9", "0.2", "0.1", "0.45"], 1, "0.4 × 0.5.", "0.2."),
  crearPregunta(713, "probabilidad", "18+", "dificil", "Dos dados: probabilidad de sacar doble (mismo número en ambos):", ["1/6", "1/12", "1/3", "1/36"], 0, "6 pares iguales de 36.", "1/6."),
  crearPregunta(714, "probabilidad", "18+", "dificil", "Urna con 4 blancas y 6 negras. P(blanca):", ["0.4", "0.6", "0.25", "0.5"], 0, "4 / 10.", "0.4."),
  crearPregunta(715, "probabilidad", "18+", "dificil", "Si P(A) = 0.3, P(B) = 0.4 y son disjuntos, P(A ∪ B):", ["0.7", "0.12", "0.1", "0.58"], 0, "0.3 + 0.4.", "0.7."),

  crearPregunta(716, "probabilidad", "18+", "maestro", "¿De cuántas formas se sientan 4 personas en fila?", ["12", "16", "24", "4"], 2, "4! = 24.", "24."),
  crearPregunta(717, "probabilidad", "18+", "maestro", "5 personas saludándose una vez entre sí: ¿cuántos saludos?", ["10", "15", "20", "25"], 0, "C(5,2) = 10.", "10."),
  crearPregunta(718, "probabilidad", "18+", "maestro", "Tres monedas: probabilidad de al menos un sello:", ["1/8", "3/8", "7/8", "1/2"], 2, "1 - P(tres caras) = 1 - 1/8.", "7/8."),
  crearPregunta(719, "probabilidad", "18+", "maestro", "Valor esperado de lanzar un dado justo de 6 caras:", ["3", "3.5", "4", "2.5"], 1, "(1+2+3+4+5+6)/6 = 21/6.", "3.5."),
  crearPregunta(720, "probabilidad", "18+", "maestro", "¿Cuántas contraseñas de 3 letras distintas se forman con {A, B, C, D}?", ["12", "24", "64", "6"], 1, "4 × 3 × 2.", "24."),

  // ================= LÓGICA Y ACERTIJOS =================
  crearPregunta(801, "logica-acertijos", "7-10", "facil", "Si hoy es miércoles, ¿qué día será en 7 días?", ["Jueves", "Viernes", "Miércoles", "Martes"], 2, "7 días = 1 semana.", "Miércoles."),
  crearPregunta(802, "logica-acertijos", "11-14", "facil", "Completa: 2, 4, 8, 16, ...", ["24", "30", "32", "64"], 2, "Multiplica por 2.", "32."),
  crearPregunta(803, "logica-acertijos", "7-10", "facil", "¿Qué número sigue en 5, 10, 15, 20, ...?", ["22", "25", "30", "40"], 1, "Suma 5 cada vez.", "25."),
  crearPregunta(804, "logica-acertijos", "7-10", "facil", "Si Ana tiene 3 manzanas y le dan 4, luego come 1: ¿cuántas tiene?", ["6", "7", "5", "4"], 0, "3 + 4 - 1.", "6."),
  crearPregunta(805, "logica-acertijos", "11-14", "facil", "¿Qué pesa más: 1 kg de hierro o 1 kg de algodón?", ["El hierro", "El algodón", "Pesan igual", "Depende del clima"], 2, "Ambos pesan exactamente 1 kg.", "Pesan igual."),

  crearPregunta(806, "logica-acertijos", "11-14", "media", "Caracol sube 3 m de día y baja 1 m de noche en pozo de 5 m. ¿Días?", ["2 días", "3 días", "4 días", "5 días"], 1, "En el día 3 alcanza la cima.", "3 días."),
  crearPregunta(807, "logica-acertijos", "15-17", "media", "Lápiz + borrador = $11; lápiz vale $10 más que borrador. ¿Borrador?", ["$1", "$0.50", "$5", "$1.50"], 1, "2b + 10 = 11 => b = $0.50.", "$0.50."),
  crearPregunta(808, "logica-acertijos", "15-17", "media", "Serie de Fibonacci: 1, 1, 2, 3, 5, 8, ...", ["11", "12", "13", "16"], 2, "5 + 8.", "13."),
  crearPregunta(809, "logica-acertijos", "15-17", "media", "3 gatos cazan 3 ratones en 3 min. ¿6 gatos en 6 min?", ["6", "9", "12", "18"], 2, "6 gatos × 2 ratones c/u.", "12 ratones."),
  crearPregunta(810, "logica-acertijos", "15-17", "media", "Completa: 3, 6, 11, 18, 27, ...", ["36", "38", "40", "42"], 1, "Diferencias: +3, +5, +7, +9, +11.", "27 + 11 = 38."),

  crearPregunta(811, "logica-acertijos", "18+", "dificil", "5 máquinas hacen 5 piezas en 5 min. ¿100 máquinas en 100 piezas?", ["100 min", "20 min", "5 min", "1 min"], 2, "Cada máquina tarda 5 min por pieza.", "5 min."),
  crearPregunta(812, "logica-acertijos", "18+", "dificil", "Bacteria duplica cada hora y llena en 10 h. ¿A qué hora estaba a la mitad?", ["Hora 5", "Hora 8", "Hora 9", "Hora 9.5"], 2, "Una hora antes de llenarse.", "Hora 9."),
  crearPregunta(813, "logica-acertijos", "18+", "dificil", "Si A > B y B > C, entonces:", ["C > A", "A > C", "A = C", "No se sabe"], 1, "Transitividad del orden.", "A > C."),
  crearPregunta(814, "logica-acertijos", "18+", "dificil", "Un reloj se adelanta 2 min por hora. ¿Cuánto se adelanta en 12 horas?", ["12 min", "24 min", "36 min", "48 min"], 1, "2 × 12.", "24 min."),
  crearPregunta(815, "logica-acertijos", "18+", "dificil", "¿Cuántos meses tienen 28 días?", ["1", "2", "12", "6"], 2, "Todos los meses tienen al menos 28 días.", "12."),

  crearPregunta(816, "logica-acertijos", "18+", "maestro", "10 parejas (20 personas). Todos saludan menos a su pareja. ¿Saludos?", ["180", "190", "200", "380"], 0, "(20 × 18) / 2.", "180."),
  crearPregunta(817, "logica-acertijos", "18+", "maestro", "8 esferas iguales y 1 más pesada. ¿Mínimo de pesajes en balanza?", ["1", "2", "3", "4"], 1, "Grupos de 3, 3 y 2.", "2."),
  crearPregunta(818, "logica-acertijos", "18+", "maestro", "Si en un torneo de eliminación directa juegan 16 equipos, ¿cuántos partidos hay?", ["15", "16", "8", "30"], 0, "Cada partido elimina 1 equipo; para quedar 1 se eliminan 15.", "15 partidos."),
  crearPregunta(819, "logica-acertijos", "18+", "maestro", "¿Cuál es la última cifra de 3¹⁰⁰?", ["1", "3", "9", "7"], 0, "Ciclo de 3ⁿ: 3, 9, 7, 1; 100 es múltiplo de 4.", "1."),
  crearPregunta(820, "logica-acertijos", "18+", "maestro", "Tienes 2 cuerdas que tardan 60 min en arder (no uniforme). ¿Cómo mides 45 min?", ["Imposible", "Enciende 1 cuerda por ambos lados y la 2.ª por 1 lado", "Corta cada cuerda a la mitad", "Usa 1 sola cuerda"], 1, "La 1.ª arde en 30 min; en ese momento enciende el otro extremo de la 2.ª (15 min más).", "Enciende la 1.ª en ambos extremos (30 min) y al terminar enciende el otro extremo de la 2.ª (+15 min)."),

  // ================= CÁLCULO MENTAL =================
  crearPregunta(901, "calculo-mental", "7-10", "facil", "25 × 4 =", ["80", "90", "100", "125"], 2, "Cuatro cuartos = 100.", "100."),
  crearPregunta(902, "calculo-mental", "7-10", "facil", "50 × 6 =", ["250", "300", "350", "600"], 1, "5 × 6 y agrega un cero.", "300."),
  crearPregunta(903, "calculo-mental", "11-14", "facil", "99 + 47 =", ["136", "145", "146", "147"], 2, "(100 + 47) - 1.", "146."),
  crearPregunta(904, "calculo-mental", "7-10", "facil", "20 × 9 =", ["160", "180", "200", "90"], 1, "2 × 9 = 18 y agrega cero.", "180."),
  crearPregunta(905, "calculo-mental", "11-14", "facil", "150 - 38 =", ["112", "122", "102", "118"], 0, "150 - 40 + 2.", "112."),

  crearPregunta(906, "calculo-mental", "11-14", "media", "36 × 25 =", ["800", "850", "900", "950"], 2, "(36 / 4) × 100.", "900."),
  crearPregunta(907, "calculo-mental", "15-17", "media", "19 × 11 =", ["199", "209", "219", "189"], 1, "220 - 11 = 209.", "209."),
  crearPregunta(908, "calculo-mental", "15-17", "media", "125 × 8 =", ["800", "900", "1000", "1200"], 2, "125 × 8 = 1000.", "1000."),
  crearPregunta(909, "calculo-mental", "11-14", "media", "45 × 2 =", ["80", "90", "95", "100"], 1, "Doble de 45.", "90."),
  crearPregunta(910, "calculo-mental", "15-17", "media", "200 - 67 =", ["133", "143", "123", "137"], 0, "200 - 60 - 7.", "133."),

  crearPregunta(911, "calculo-mental", "15-17", "dificil", "35 × 35 =", ["1025", "1125", "1225", "1325"], 2, "3 × 4 = 12 y pega 25.", "1225."),
  crearPregunta(912, "calculo-mental", "18+", "dificil", "75 × 75 =", ["5225", "5425", "5625", "5825"], 2, "7 × 8 = 56 y pega 25.", "5625."),
  crearPregunta(913, "calculo-mental", "15-17", "dificil", "44 × 25 =", ["1000", "1100", "1200", "900"], 1, "11 × 100.", "1100."),
  crearPregunta(914, "calculo-mental", "18+", "dificil", "85 × 85 =", ["7025", "7225", "7425", "7625"], 1, "8 × 9 = 72 y pega 25.", "7225."),
  crearPregunta(915, "calculo-mental", "18+", "dificil", "24 × 50 =", ["1000", "1200", "1400", "960"], 1, "12 × 100.", "1200."),

  crearPregunta(916, "calculo-mental", "18+", "maestro", "48 × 52 =", ["2400", "2496", "2500", "2504"], 1, "50² - 2² = 2500 - 4.", "2496."),
  crearPregunta(917, "calculo-mental", "18+", "maestro", "64 × 15 =", ["860", "920", "960", "1040"], 2, "640 + 320.", "960."),
  crearPregunta(918, "calculo-mental", "18+", "maestro", "95 × 95 =", ["8825", "9025", "9225", "9425"], 1, "9 × 10 = 90 y pega 25.", "9025."),
  crearPregunta(919, "calculo-mental", "18+", "maestro", "102 × 98 =", ["9996", "10000", "9904", "10096"], 0, "100² - 2² = 10000 - 4.", "9996."),
  crearPregunta(920, "calculo-mental", "18+", "maestro", "18 × 25 =", ["350", "400", "450", "500"], 2, "4.5 × 100.", "450."),

  // ================= HISTORIA DE LAS MATEMÁTICAS =================
  crearPregunta(1001, "historia-matematicas", "7-10", "facil", "Civilización con base 20 y cero posicional:", ["Mayas", "Romanos", "Fenicios", "Vikingos"], 0, "Sistema vigesimal mesoamericano.", "Mayas."),
  crearPregunta(1002, "historia-matematicas", "7-10", "facil", "¿Qué símbolo NO existía en la numeración romana clásica?", ["V", "L", "0 (cero)", "M"], 2, "No tenían símbolo para el cero.", "0 (cero)."),
  crearPregunta(1003, "historia-matematicas", "11-14", "facil", "Teorema geométrico asociado a Pitágoras:", ["Teorema de Tales", "Teorema de Pitágoras", "Teorema de Bayes", "Teorema de Rolle"], 1, "a² + b² = c².", "Teorema de Pitágoras."),
  crearPregunta(1004, "historia-matematicas", "7-10", "facil", "¿En romano, qué número representa 'X'?", ["5", "10", "50", "100"], 1, "X equivale a 10.", "10."),
  crearPregunta(1005, "historia-matematicas", "11-14", "facil", "¿En romano, qué número representa 'L'?", ["50", "100", "500", "1000"], 0, "L equivale a 50.", "50."),

  crearPregunta(1006, "historia-matematicas", "11-14", "media", "Autor de 'Los Elementos', obra clave de geometría:", ["Euclides", "Arquímedes", "Euler", "Gauss"], 0, "Padre de la geometría.", "Euclides."),
  crearPregunta(1007, "historia-matematicas", "15-17", "media", "Origen de los numerales decimales posicionales modernos:", ["India", "Egipto antiguo", "Grecia clásica", "Babilonia"], 0, "Numerales indo-arábigos nacidos en India.", "India."),
  crearPregunta(1008, "historia-matematicas", "15-17", "media", "Popularizó notaciones como f(x), e y π:", ["Leonhard Euler", "Isaac Newton", "Pierre de Fermat", "René Descartes"], 0, "Matemático suizo del siglo XVIII.", "Leonhard Euler."),
  crearPregunta(1009, "historia-matematicas", "11-14", "media", "¿Quién exclamó '¡Eureka!' al estudiar flotabilidad y volumen?", ["Arquímedes", "Tales", "Ptolomeo", "Hipatia"], 0, "Sabio de Siracusa.", "Arquímedes."),
  crearPregunta(1010, "historia-matematicas", "15-17", "media", "Matemático inglés codesarrollador del cálculo:", ["Isaac Newton", "Blaise Pascal", "Fibonacci", "Boole"], 0, "Junto con Leibniz sentó bases del cálculo.", "Isaac Newton."),

  crearPregunta(1011, "historia-matematicas", "15-17", "dificil", "Relacionó álgebra y geometría con coordenadas cartesianas:", ["René Descartes", "Blaise Pascal", "Fibonacci", "Al-Juarismi"], 0, "Plano cartesiano.", "René Descartes."),
  crearPregunta(1012, "historia-matematicas", "18+", "dificil", "El término 'álgebra' viene de la obra de:", ["Al-Juarismi", "Pitágoras", "Riemann", "Cantor"], 0, "Matemático del siglo IX.", "Al-Juarismi."),
  crearPregunta(1013, "historia-matematicas", "18+", "dificil", "Difundió en Europa la sucesión que lleva su nombre (1, 1, 2, 3, 5...):", ["Fibonacci", "Euler", "Gauss", "Fermat"], 0, "Leonardo de Pisa ('Liber Abaci').", "Fibonacci."),
  crearPregunta(1014, "historia-matematicas", "18+", "dificil", "Célebre por su 'Último teorema' resuelto en 1995:", ["Pierre de Fermat", "Blaise Pascal", "Archimedes", "Cauchy"], 0, "xⁿ + yⁿ = zⁿ sin soluciones enteras positivas para n > 2.", "Pierre de Fermat."),
  crearPregunta(1015, "historia-matematicas", "18+", "dificil", "Filósofa y matemática de Alejandría en la antigüedad tardía:", ["Hipatia", "Emmy Noether", "Ada Lovelace", "Sofia Kovalévskaya"], 0, "Destacó en astronomía, filosofía y matemáticas.", "Hipatia."),

  crearPregunta(1016, "historia-matematicas", "18+", "maestro", "Sumó rápido del 1 al 100 en su infancia (50 × 101 = 5050):", ["Carl Friedrich Gauss", "Alan Turing", "David Hilbert", "Georg Cantor"], 0, "Príncipe de los matemáticos.", "Carl Friedrich Gauss."),
  crearPregunta(1017, "historia-matematicas", "18+", "maestro", "Civilización con sistema sexagesimal (base 60):", ["Babilonios", "Incas", "Cartagineses", "Celtas"], 0, "Base de 60 segundos, 60 minutos y 360°.", "Babilonios."),
  crearPregunta(1018, "historia-matematicas", "18+", "maestro", "Desarrolló el álgebra booleana clave en lógica y computación:", ["George Boole", "Isaac Newton", "Leonhard Euler", "Euclides"], 0, "Operaciones lógicas AND, OR, NOT.", "George Boole."),
  crearPregunta(1019, "historia-matematicas", "18+", "maestro", "Considerada la primera programadora por su algoritmo para la máquina analítica:", ["Ada Lovelace", "Emmy Noether", "Sophie Germain", "Maryam Mirzakhani"], 0, "Trabajó sobre el motor analítico de Charles Babbage.", "Ada Lovelace."),
  crearPregunta(1020, "historia-matematicas", "18+", "maestro", "Creó la teoría de conjuntos transfinitos y números cardinales:", ["Georg Cantor", "Henri Poincaré", "Augustin Cauchy", "Évariste Galois"], 0, "Formalizó el infinito matemático.", "Georg Cantor.")
];

const STORAGE_USERS = "rakin_users_db";
const STORAGE_CURRENT_USER = "rakin_current_user";
const STORAGE_GUEST_PROFILE = "rakin_guest_profile";
const STORAGE_RANK_ENTRIES = "rakin_real_ranking_entries";

function leerJSONSeguro(clave, fallback) {
  try {
    const raw = localStorage.getItem(clave);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function crearCooldownsBase() {
  return { dailyUntil: {}, weeklyUntil: 0 };
}

function normalizarPerfil(perfil) {
  if (!perfil.cooldowns || typeof perfil.cooldowns !== "object") {
    perfil.cooldowns = crearCooldownsBase();
  }
  if (!perfil.cooldowns.dailyUntil || typeof perfil.cooldowns.dailyUntil !== "object") {
    perfil.cooldowns.dailyUntil = {};
  }
  if (typeof perfil.cooldowns.weeklyUntil !== "number") {
    perfil.cooldowns.weeklyUntil = 0;
  }
  if (!perfil.intentosPorReto || typeof perfil.intentosPorReto !== "object") {
    perfil.intentosPorReto = {};
  }
  perfil.country = normalizarPais(perfil.country);
  if (!Array.isArray(perfil.owned)) {
    perfil.owned = [];
  }
  if (typeof perfil.photoDataUrl !== "string") {
    perfil.photoDataUrl = "";
  }
  if (!perfil.username || !String(perfil.username).trim()) {
    perfil.username = generarNombreInvitadoAleatorio();
  }
  return perfil;
}

function formatearDuracion(ms) {
  const totalSeg = Math.max(0, Math.floor(ms / 1000));
  const dias = Math.floor(totalSeg / 86400);
  const horas = Math.floor((totalSeg % 86400) / 3600);
  const mins = Math.floor((totalSeg % 3600) / 60);
  const segs = totalSeg % 60;
  const hh = String(horas).padStart(2, "0");
  const mm = String(mins).padStart(2, "0");
  const ss = String(segs).padStart(2, "0");
  return dias > 0 ? `${dias}d ${hh}:${mm}:${ss}` : `${hh}:${mm}:${ss}`;
}

function crearCuentaPrivadaVIP() {
  return {
    username: "MartinBueno",
    password: "Martin2026!",
    country: "Chile",
    isPrivateVip: true,
    xp: 4800,
    coins: 9999,
    photoDataUrl: "",
    owned: CATALOGO_TIENDA.filter((item) => item.tipo !== "boost").map((item) => item.id),
    equippedSkin: "amethyst",
    equippedAvatar: "👑",
    equippedFrame: "gold",
    cooldowns: crearCooldownsBase(),
    intentosPorReto: {}
  };
}

function asegurarCuentaPrivadaVIP() {
  const db = leerJSONSeguro(STORAGE_USERS, {});
  if (!db.MartinBueno) {
    db.MartinBueno = crearCuentaPrivadaVIP();
    localStorage.setItem(STORAGE_USERS, JSON.stringify(db));
  } else {
    normalizarPerfil(db.MartinBueno);
    db.MartinBueno.owned = CATALOGO_TIENDA.filter((item) => item.tipo !== "boost").map((item) => item.id);
    if (Number(db.MartinBueno.coins) < 9999) db.MartinBueno.coins = 9999;
    localStorage.setItem(STORAGE_USERS, JSON.stringify(db));
  }
}

function crearPerfilBase(username, country = "Chile") {
  return {
    username: username || generarNombreInvitadoAleatorio(),
    country: normalizarPais(country),
    isPrivateVip: false,
    xp: 0,
    coins: 40,
    photoDataUrl: "",
    owned: [],
    equippedSkin: "default",
    equippedAvatar: "🎓",
    equippedFrame: "none",
    cooldowns: crearCooldownsBase(),
    intentosPorReto: {}
  };
}

function obtenerUsuarioActivo() {
  asegurarCuentaPrivadaVIP();
  const currentUsername = localStorage.getItem(STORAGE_CURRENT_USER);
  if (currentUsername) {
    const db = leerJSONSeguro(STORAGE_USERS, {});
    if (db[currentUsername]) {
      return normalizarPerfil(db[currentUsername]);
    }
  }
  const guest = leerJSONSeguro(STORAGE_GUEST_PROFILE, null);
  if (guest) {
    const normGuest = normalizarPerfil(guest);
    localStorage.setItem(STORAGE_GUEST_PROFILE, JSON.stringify(normGuest));
    return normGuest;
  }
  const nuevoGuest = crearPerfilBase(generarNombreInvitadoAleatorio(), "Chile");
  localStorage.setItem(STORAGE_GUEST_PROFILE, JSON.stringify(nuevoGuest));
  return nuevoGuest;
}

function guardarUsuarioActivo(perfil) {
  normalizarPerfil(perfil);
  const currentUsername = localStorage.getItem(STORAGE_CURRENT_USER);
  if (currentUsername) {
    const db = leerJSONSeguro(STORAGE_USERS, {});
    if (db[currentUsername]) {
      delete db[currentUsername];
      db[perfil.username] = perfil;
      localStorage.setItem(STORAGE_USERS, JSON.stringify(db));
      localStorage.setItem(STORAGE_CURRENT_USER, perfil.username);
    }
  } else {
    localStorage.setItem(STORAGE_GUEST_PROFILE, JSON.stringify(perfil));
  }
}

function renderAvatarEnElemento(el, perfil) {
  if (!el) return;
  if (perfil.photoDataUrl) {
    el.innerHTML = `<img src="${perfil.photoDataUrl}" alt="Foto de perfil de ${perfil.username}">`;
  } else {
    el.textContent = perfil.equippedAvatar || "🎓";
  }
}

function actualizarBadgeDiario() {
  const perfil = obtenerUsuarioActivo();
  const cd = perfil.cooldowns;
  const ahora = Date.now();
  const enCooldown = DESAFIOS_DIARIOS.filter((m) => (cd.dailyUntil[m.id] || 0) > ahora).length;
  const el = document.querySelector("#hud-daily-count");
  if (el) el.textContent = `${enCooldown}/${DESAFIOS_DIARIOS.length}`;
}

function registrarEnRankingReal(perfil) {
  if (!perfil.username) return;
  const entradas = leerJSONSeguro(STORAGE_RANK_ENTRIES, []);
  const { nivel } = calcularProgresoNivel(perfil.xp);
  const paisCanon = normalizarPais(perfil.country);
  const idx = entradas.findIndex((e) => e.name === perfil.username);

  const entrada = {
    name: perfil.username,
    country: paisCanon,
    xp: perfil.xp,
    level: nivel
  };

  if (idx >= 0) {
    entradas[idx] = entrada;
  } else {
    entradas.push(entrada);
  }
  localStorage.setItem(STORAGE_RANK_ENTRIES, JSON.stringify(entradas));
}

const estado = {
  seccionSeleccionada: "todas",
  dificultadSeleccionada: "todas",
  edadSeleccionada: "todas",
  ultimosPorClave: {},
  preguntasActivas: [],
  indiceActual: 0,
  vectorRespuestas: [],
  xpReto: 0,
  monedasReto: 0,
  racha: 0,
  mejorRacha: 0,
  respondida: false
};

function obtenerClaveRetoActual() {
  return `${estado.seccionSeleccionada}|${estado.dificultadSeleccionada}|${estado.edadSeleccionada}`;
}

function seleccionarSetAleatorioDe5() {
  let pool = BANCO_PREGUNTAS.filter((p) => {
    const okSec = estado.seccionSeleccionada === "todas" || p.seccion === estado.seccionSeleccionada;
    const okDif = estado.dificultadSeleccionada === "todas" || p.dificultad === estado.dificultadSeleccionada;
    const okEdad = estado.edadSeleccionada === "todas" || p.edad === estado.edadSeleccionada;
    return okSec && okDif && okEdad;
  });

  if (pool.length === 0 && estado.dificultadSeleccionada !== "todas") {
    pool = BANCO_PREGUNTAS.filter((p) => {
      const okSec = estado.seccionSeleccionada === "todas" || p.seccion === estado.seccionSeleccionada;
      const okEdad = estado.edadSeleccionada === "todas" || p.edad === estado.edadSeleccionada;
      return okSec && okEdad;
    });
  }

  if (pool.length === 0 && estado.edadSeleccionada !== "todas") {
    pool = BANCO_PREGUNTAS.filter((p) => p.edad === estado.edadSeleccionada);
  }

  if (pool.length === 0) {
    pool = BANCO_PREGUNTAS;
  }

  const claveRotacion = obtenerClaveRetoActual();
  const recientes = estado.ultimosPorClave[claveRotacion] || [];

  const noRecientes = pool.filter((p) => !recientes.includes(p.id));
  const yaVistos = pool.filter((p) => recientes.includes(p.id));

  const candidatos = [...mezclarArray(noRecientes), ...mezclarArray(yaVistos)];
  const elegidas = candidatos.slice(0, Math.min(PREGUNTAS_POR_RETO, candidatos.length));

  const acumulados = [...new Set([...recientes, ...elegidas.map((p) => p.id)])];
  estado.ultimosPorClave[claveRotacion] =
    acumulados.length >= pool.length ? elegidas.map((p) => p.id) : acumulados;

  return elegidas.map((preg) => prepararPreguntaAleatoria(preg));
}

let temaActual = localStorage.getItem("rakin_theme") || "system";
let ambitoRanking = "national";
let categoriaTiendaActiva = "todas";
let modoAuth = "register";
let indiceConsejo = 0;

const $ = (sel) => document.querySelector(sel);

const pantallas = {
  welcome: $("#screen-welcome"),
  quiz: $("#screen-quiz"),
  results: $("#screen-results"),
  daily: $("#screen-daily"),
  study: $("#screen-study"),
  "sections-panel": $("#screen-sections-panel")
};

function mostrarPantalla(nombre) {
  document.querySelectorAll(".screen").forEach((sec) => {
    sec.hidden = true;
  });
  if (pantallas[nombre]) {
    pantallas[nombre].hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function aplicarTema(tema) {
  temaActual = tema;
  localStorage.setItem("rakin_theme", tema);
  if (tema === "system") {
    document.body.removeAttribute("data-theme");
  } else {
    document.body.setAttribute("data-theme", tema);
  }
  actualizarCustomSelect("theme", tema);
}

function aplicarVisualesPerfil(perfil) {
  if (perfil.equippedSkin && perfil.equippedSkin !== "default") {
    document.body.setAttribute("data-skin", perfil.equippedSkin);
  } else {
    document.body.removeAttribute("data-skin");
  }

  renderAvatarEnElemento($("#account-avatar-wrap"), perfil);
  renderAvatarEnElemento($("#profile-big-avatar-slot"), perfil);

  const tieneMarcoDorado = perfil.equippedFrame === "gold";
  $("#account-btn").classList.toggle("has-gold-frame", tieneMarcoDorado);
  $("#profile-big-avatar-slot").classList.toggle("has-gold-frame", tieneMarcoDorado);
}

function actualizarHUD() {
  const perfil = obtenerUsuarioActivo();
  const { nivel, actualEnNivel, necesarioSiguiente, porcentaje, ligaIdx, esMax } = calcularProgresoNivel(perfil.xp);
  const currentUsername = localStorage.getItem(STORAGE_CURRENT_USER);
  const hayCuenta = Boolean(currentUsername);
  const displayName = perfil.username;
  const flag = obtenerBandera(perfil.country);

  $("#hud-league-badge").textContent = LIGAS[ligaIdx];
  $("#hud-level-text").textContent = `Nivel ${nivel}/${NIVEL_MAXIMO}`;
  $("#hud-xp-text").textContent = esMax ? "MAX XP" : `${actualEnNivel} / ${necesarioSiguiente} XP`;
  $("#hud-xp-fill").style.width = `${porcentaje}%`;
  $("#hud-coins").textContent = String(perfil.coins);
  $("#shop-coins-balance").textContent = String(perfil.coins);

  $("#account-name").textContent = displayName;
  $("#drawer-user-name").textContent = displayName;
  $("#drawer-user-crown").textContent = perfil.equippedAvatar === "👑" || currentUsername === "MartinBueno" ? "👑" : "🎮";
  $("#drawer-user-region").textContent = `${flag} ${perfil.country}`;

  const guestWrapper = $("#guest-name-wrapper");
  const guestInput = $("#student-name");
  const guestLabel = guestInput ? document.querySelector(`label[for="${guestInput.id}"]`) : null;

  if (guestWrapper) guestWrapper.hidden = hayCuenta;
  if (guestInput) {
    guestInput.hidden = hayCuenta;
    guestInput.required = false;
    if (!hayCuenta && !guestInput.value) {
      guestInput.placeholder = perfil.username;
    }
  }
  if (guestLabel) guestLabel.hidden = hayCuenta;

  $("#welcome-auth-cta").hidden = hayCuenta;

  aplicarVisualesPerfil(perfil);
  actualizarBadgeDiario();
}

function actualizarCustomSelect(selectName, value) {
  const wrapper = document.querySelector(`.custom-select[data-select="${selectName}"]`);
  if (!wrapper) return;
  const items = wrapper.querySelectorAll("li[role='option']");
  let selectedText = "";
  items.forEach((li) => {
    const match = li.dataset.value === String(value);
    li.setAttribute("aria-selected", String(match));
    if (match) selectedText = li.textContent;
  });
  const triggerLabel = wrapper.querySelector(".custom-select__value");
  if (triggerLabel && selectedText) {
    triggerLabel.textContent = selectedText;
  }
}

function alternarDrawer(abrir) {
  const drawer = $("#nav-drawer");
  const backdrop = $("#nav-drawer-backdrop");
  const btn = $("#drawer-toggle-btn");

  drawer.classList.toggle("is-open", abrir);
  backdrop.classList.toggle("is-open", abrir);
  drawer.setAttribute("aria-hidden", String(!abrir));
  backdrop.setAttribute("aria-hidden", String(!abrir));
  btn.setAttribute("aria-expanded", String(abrir));
}

function renderizarSeccionEstudios() {
  const grid = $("#study-modules-grid");
  grid.replaceChildren();

  MODULOS_ESTUDIO.forEach((mod) => {
    const card = document.createElement("article");
    card.className = "study-card";
    card.innerHTML = `
      <div>
        <h3 class="daily-card__title">${mod.titulo}</h3>
        <p class="field__hint">${mod.resumen}</p>
      </div>
      <div class="study-card__formula">${mod.formula}</div>
    `;
    grid.append(card);
  });

  const list = $("#study-problems-list");
  list.replaceChildren();

  PROBLEMAS_ESTUDIO_GUIADOS.forEach((prob, idx) => {
    const item = document.createElement("article");
    item.className = "study-problem-item";
    item.innerHTML = `
      <div class="study-problem-item__head">
        <span class="badge badge--section">${prob.tema}</span>
        <button type="button" class="mini-action-btn" data-sol-toggle="${idx}">Ver resolución</button>
      </div>
      <p style="margin:6px 0 8px;color:var(--ink);font-weight:700">${prob.enunciado}</p>
      <p id="study-sol-${idx}" class="field__hint" style="color:var(--accent);font-weight:700" hidden>✅ ${prob.solucion}</p>
    `;
    item.querySelector(`[data-sol-toggle="${idx}"]`).addEventListener("click", () => {
      const solEl = $(`#study-sol-${idx}`);
      solEl.hidden = !solEl.hidden;
    });
    list.append(item);
  });
}

function renderizarPanelSeccionesYEdades() {
  const grid = $("#sections-panel-grid");
  grid.replaceChildren();

  Object.entries(ETIQUETAS_SECCION).forEach(([clave, nombre]) => {
    const preguntasSeccion = BANCO_PREGUNTAS.filter((p) => p.seccion === clave);
    const preguntasFiltradas =
      estado.edadSeleccionada === "todas"
        ? preguntasSeccion
        : preguntasSeccion.filter((p) => p.edad === estado.edadSeleccionada);

    if (estado.edadSeleccionada !== "todas" && preguntasFiltradas.length === 0) {
      return;
    }

    const agesDisponibles = [...new Set(preguntasSeccion.map((p) => ETIQUETAS_EDAD[p.edad]))];
    const totalMostrar = preguntasFiltradas.length;

    const tile = document.createElement("article");
    tile.className = "section-tile";
    tile.innerHTML = `
      <div>
        <h3 class="daily-card__title">${nombre}</h3>
        <p class="field__hint">Edades: ${agesDisponibles.join(" · ")}</p>
        <span class="daily-card__reward">${
          estado.edadSeleccionada === "todas"
            ? `5 por dificultad (${totalMostrar} en sección · retos de 5)`
            : `${ETIQUETAS_EDAD[estado.edadSeleccionada]} · ${totalMostrar} disponibles`
        }</span>
      </div>
      <button type="button" class="btn btn--primary btn--compact">
        Practicar (${Math.min(PREGUNTAS_POR_RETO, totalMostrar)}) →
      </button>
    `;

    tile.querySelector("button").addEventListener("click", (e) => {
      e.preventDefault();
      estado.seccionSeleccionada = clave;
      actualizarCustomSelect("section", clave);
      iniciarQuiz();
    });

    grid.append(tile);
  });

  if (grid.children.length === 0) {
    const empty = document.createElement("p");
    empty.className = "field__hint";
    empty.textContent = "No hay secciones disponibles para este filtro de edad.";
    grid.append(empty);
  }
}

function renderizarMisionesYRetoSemanal() {
  const perfil = obtenerUsuarioActivo();
  const cd = perfil.cooldowns;
  const ahora = Date.now();
  const cont = $("#daily-missions-list");
  cont.replaceChildren();

  DESAFIOS_DIARIOS.forEach((m) => {
    const finMs = cd.dailyUntil[m.id] || 0;
    const restante = finMs - ahora;
    const activoCooldown = restante > 0;

    const card = document.createElement("div");
    card.className = "daily-card";
    card.innerHTML = `
      <div class="daily-card__info">
        <h3 class="daily-card__title">${m.icono} ${m.titulo}</h3>
        <p class="field__hint" style="margin-bottom:4px">${m.desc}</p>
        <span class="daily-card__reward">✨ +${m.xp} XP · 🪙 +${m.monedas}</span>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <span class="cooldown-pill">${activoCooldown ? `⏳ ${formatearDuracion(restante)}` : "✅ Lista"}</span>
        <button type="button" class="btn ${activoCooldown ? "btn--ghost" : "btn--primary"} btn--compact" ${activoCooldown ? "disabled" : ""}>
          ${activoCooldown ? "En cooldown" : "🎁 Reclamar"}
        </button>
      </div>
    `;

    card.querySelector("button").addEventListener("click", () => {
      if ((cd.dailyUntil[m.id] || 0) > Date.now()) return;
      perfil.xp += m.xp;
      perfil.coins += m.monedas;
      cd.dailyUntil[m.id] = Date.now() + COOLDOWN_DIARIO_MS;
      guardarUsuarioActivo(perfil);
      registrarEnRankingReal(perfil);
      actualizarHUD();
      renderizarMisionesYRetoSemanal();
    });

    cont.append(card);
  });

  renderizarRetoSemanal(perfil, cd, ahora);
}

function renderizarRetoSemanal(perfil, cd, ahora) {
  const restanteSemanal = (cd.weeklyUntil || 0) - ahora;
  const semanalEnCooldown = restanteSemanal > 0;

  $("#weekly-cooldown-badge").textContent = semanalEnCooldown
    ? `⏳ Cooldown: ${formatearDuracion(restanteSemanal)}`
    : "🔥 Disponible ahora";

  $("#weekly-problem-title").textContent = RETO_SEMANAL.titulo;
  $("#weekly-problem-statement").textContent = RETO_SEMANAL.enunciado;
  $("#weekly-hint-text").textContent = `💡 Pista: ${RETO_SEMANAL.pista}`;
  $("#weekly-hint-text").hidden = true;

  const opts = $("#weekly-options");
  opts.replaceChildren();
  const fb = $("#weekly-feedback");
  fb.hidden = true;

  RETO_SEMANAL.opciones.forEach((op, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    btn.disabled = semanalEnCooldown;
    btn.innerHTML = `<span class="option__key">${idx + 1}</span><span class="option__text">${op}</span>`;

    btn.addEventListener("click", () => {
      if ((cd.weeklyUntil || 0) > Date.now()) return;
      const ok = idx === RETO_SEMANAL.indiceCorrecto;
      opts.querySelectorAll("button").forEach((b, i) => {
        b.disabled = true;
        if (i === RETO_SEMANAL.indiceCorrecto) b.classList.add("is-correct");
        else if (i === idx) b.classList.add("is-wrong");
      });

      fb.hidden = false;
      if (ok) {
        perfil.xp += RETO_SEMANAL.xp;
        perfil.coins += RETO_SEMANAL.monedas;
        cd.weeklyUntil = Date.now() + COOLDOWN_SEMANAL_MS;
        guardarUsuarioActivo(perfil);
        registrarEnRankingReal(perfil);
        actualizarHUD();
        renderizarMisionesYRetoSemanal();
        const fbAfter = $("#weekly-feedback");
        fbAfter.hidden = false;
        fbAfter.className = "feedback feedback--correct";
        $("#weekly-feedback-text").textContent =
          `👑 ¡Reto Semanal superado! +${RETO_SEMANAL.xp} XP y +${RETO_SEMANAL.monedas} 🪙. Cooldown de 7 días activado. ${RETO_SEMANAL.explicacion}`;
      } else {
        fb.className = "feedback feedback--wrong";
        $("#weekly-feedback-text").textContent =
          `❌ No exactamente. ${RETO_SEMANAL.explicacion}`;
      }
    });

    opts.append(btn);
  });
}

function construirListaRankingReal(ambito) {
  const perfil = obtenerUsuarioActivo();
  const paisUsuario = normalizarPais(perfil.country);
  const entradas = leerJSONSeguro(STORAGE_RANK_ENTRIES, []);

  const normalizadas = entradas.map((e) => ({
    ...e,
    country: normalizarPais(e.country)
  }));

  const filtradas =
    ambito === "national"
      ? normalizadas.filter((e) => e.country === paisUsuario)
      : normalizadas;

  return filtradas.sort((a, b) => b.xp - a.xp).slice(0, 10);
}

function renderizarRankingEnContenedor(contenedorId, ambito) {
  const perfil = obtenerUsuarioActivo();
  const lista = $(contenedorId);
  const datos = construirListaRankingReal(ambito);
  lista.replaceChildren();

  if (datos.length === 0) {
    const empty = document.createElement("li");
    empty.className = "ranking-empty";
    empty.textContent = "🏆 Aún no hay jugadores registrados en este ranking. ¡Completa un reto para estrenarlo!";
    lista.append(empty);
    return;
  }

  datos.forEach((item, idx) => {
    const posNum = idx + 1;
    const li = document.createElement("li");
    let medalClass = "";
    let posDisplay = `#${posNum}`;

    if (posNum === 1) {
      medalClass = "rank-1";
      posDisplay = "👑 #1";
    } else if (posNum === 2) {
      medalClass = "rank-2";
      posDisplay = "🥈 #2";
    } else if (posNum === 3) {
      medalClass = "rank-3";
      posDisplay = "🥉 #3";
    }

    const paisCanon = normalizarPais(item.country);
    const flag = obtenerBandera(paisCanon);
    const isUser = perfil.username && item.name === perfil.username;
    li.className = `ranking-item ${medalClass} ${isUser ? "is-user" : ""}`;
    li.innerHTML = `
      <span class="ranking-item__pos">${posDisplay}</span>
      <span class="ranking-item__user">${flag} <strong>${item.name}</strong> <span class="field__hint">(${paisCanon} · Nv. ${item.level}/${NIVEL_MAXIMO})</span></span>
      <span class="ranking-item__pts">✨ ${item.xp} XP</span>
    `;
    lista.append(li);
  });
}

function finalizarQuiz(sumarRecompensas = true) {
  const perfil = obtenerUsuarioActivo();
  const claveReto = obtenerClaveRetoActual();
  const intentosUsados = perfil.intentosPorReto[claveReto] || 1;

  if (sumarRecompensas) {
    perfil.xp += estado.xpReto;
    perfil.coins += estado.monedasReto;
    guardarUsuarioActivo(perfil);
    registrarEnRankingReal(perfil);
    actualizarHUD();
  }

  const total = estado.preguntasActivas.length || 1;
  const aciertos = estado.vectorRespuestas.filter((r) => r.esCorrecta).length;
  const precision = Math.round((aciertos / total) * 100);
  const { nivel, actualEnNivel, necesarioSiguiente, porcentaje, ligaIdx, esMax } = calcularProgresoNivel(perfil.xp);

  $("#result-name").textContent = perfil.username;
  $("#result-message").textContent =
    precision >= 80
      ? `👑 Excelente dominio en ${intentosUsados} ${intentosUsados === 1 ? "intento" : "intentos"}. Estás subiendo rápido hacia el Nivel 75.`
      : precision >= 50
        ? `⚡ Buen ritmo (intento #${intentosUsados}). Cada reto consolida tus técnicas.`
        : `🎯 Intento #${intentosUsados} completado. Revisa las explicaciones y vuelve a jugar.`;

  $("#final-score").textContent = `+${estado.xpReto} XP`;
  $("#final-coins").textContent = `+${estado.monedasReto} 🪙`;
  $("#final-percentage").textContent = `${precision}%`;

  $("#res-league").textContent = LIGAS[ligaIdx];
  $("#res-level").textContent = `Nivel ${nivel} / ${NIVEL_MAXIMO}`;
  $("#res-xp-progress").textContent = esMax ? "MAX XP" : `${actualEnNivel} / ${necesarioSiguiente} XP`;
  $("#performance-fill").style.width = `${porcentaje}%`;

  $("#stat-correct").textContent = `${aciertos} / ${total}`;
  $("#stat-streak").textContent = String(estado.mejorRacha);
  $("#stat-attempts").textContent = String(intentosUsados);
  $("#stat-wallet").textContent = `${perfil.coins} 🪙`;

  const unlocked = new Set();
  if (aciertos >= 1) unlocked.add("first-hit");
  if (estado.mejorRacha >= 3) unlocked.add("streak-3");
  if (precision >= 80) unlocked.add("high-acc");
  if (aciertos === total) unlocked.add("perfect");

  const awardsList = $("#awards-list");
  awardsList.replaceChildren();
  LOGROS.forEach((aw) => {
    const ok = unlocked.has(aw.id);
    const div = document.createElement("div");
    div.className = `award-chip ${ok ? "is-unlocked" : "is-locked"}`;
    div.innerHTML = `
      <span class="award-chip__icon">${ok ? aw.icon : "🔒"}</span>
      <span>
        <span class="award-chip__title">${aw.title}</span>
        <span class="award-chip__desc">${aw.desc}</span>
      </span>
    `;
    awardsList.append(div);
  });

  renderizarRankingEnContenedor("#ranking-list", ambitoRanking);
  mostrarPantalla("results");
}

function renderizarTienda() {
  const perfil = obtenerUsuarioActivo();
  const grid = $("#shop-items-grid");
  $("#shop-coins-balance").textContent = String(perfil.coins);
  grid.replaceChildren();

  const itemsFiltrados =
    categoriaTiendaActiva === "todas"
      ? CATALOGO_TIENDA
      : CATALOGO_TIENDA.filter((item) => item.tipo === categoriaTiendaActiva);

  itemsFiltrados.forEach((item) => {
    const esBoost = item.tipo === "boost";
    const comprado = !esBoost && perfil.owned.includes(item.id);
    const equipado =
      !esBoost &&
      ((item.tipo === "skin" && perfil.equippedSkin === item.valor) ||
        (item.tipo === "avatar" && perfil.equippedAvatar === item.valor) ||
        (item.tipo === "frame" && perfil.equippedFrame === item.valor));

    const card = document.createElement("div");
    card.className = `shop-item ${equipado ? "is-equipped" : ""}`;

    let btnText = "";
    let btnDisabled = false;

    if (esBoost) {
      btnText = `⚡ Canjear · ${item.precio} 🪙`;
      btnDisabled = perfil.coins < item.precio;
    } else if (equipado) {
      btnText = "👑 Equipado";
      btnDisabled = true;
    } else if (comprado) {
      btnText = "⚡ Equipar";
      btnDisabled = false;
    } else {
      btnText = `🪙 Canjear · ${item.precio}`;
      btnDisabled = perfil.coins < item.precio;
    }

    card.innerHTML = `
      <div>
        <div class="shop-item__top">
          <div class="shop-item__icon">${item.icono}</div>
          <span class="shop-item__cat">${ETIQUETAS_CATEGORIA_TIENDA[item.tipo] || "Recompensa"}</span>
        </div>
        <h3 class="shop-item__title">${item.titulo}</h3>
        <p class="shop-item__desc">${item.desc}</p>
      </div>
      <button type="button" class="btn ${equipado ? "btn--ghost" : "btn--primary"} btn--compact" ${btnDisabled ? "disabled" : ""}>
        ${btnText}
      </button>
    `;

    card.querySelector("button").addEventListener("click", () => {
      if (esBoost) {
        if (perfil.coins < item.precio) return;
        perfil.coins -= item.precio;
        perfil.xp += Number(item.xpBonus) || 0;
        guardarUsuarioActivo(perfil);
        registrarEnRankingReal(perfil);
        actualizarHUD();
        renderizarTienda();
        return;
      }

      if (!comprado) {
        if (perfil.coins < item.precio) return;
        perfil.coins -= item.precio;
        perfil.owned.push(item.id);
      }
      if (item.tipo === "skin") perfil.equippedSkin = item.valor;
      if (item.tipo === "avatar") perfil.equippedAvatar = item.valor;
      if (item.tipo === "frame") perfil.equippedFrame = item.valor;

      guardarUsuarioActivo(perfil);
      actualizarHUD();
      renderizarTienda();
    });

    grid.append(card);
  });
}

function abrirModalAuth() {
  asegurarCuentaPrivadaVIP();
  const currentUsername = localStorage.getItem(STORAGE_CURRENT_USER);
  const perfil = obtenerUsuarioActivo();

  $("#profile-feedback").hidden = true;
  $("#profile-error").hidden = true;
  $("#auth-error").hidden = true;

  if (currentUsername) {
    $("#auth-logged-out-view").hidden = true;
    $("#auth-logged-in-view").hidden = false;
    $("#profile-username").textContent = perfil.username;
    const { nivel } = calcularProgresoNivel(perfil.xp);
    $("#profile-meta").textContent =
      `${obtenerBandera(perfil.country)} ${perfil.country} · Nivel ${nivel} / ${NIVEL_MAXIMO} · ${perfil.xp} XP · ${perfil.coins} 🪙`;
    $("#edit-profile-name").value = perfil.username;
    $("#edit-profile-country").value = perfil.country || "Chile";
    $("#current-password-input").value = "";
    $("#new-password-input").value = "";
    renderAvatarEnElemento($("#profile-big-avatar-slot"), perfil);
  } else {
    $("#auth-logged-out-view").hidden = false;
    $("#auth-logged-in-view").hidden = true;
  }
  $("#modal-auth").hidden = false;
}

function poblarSelectorProblemas() {
  const menu = $("#problem-menu");
  const total = estado.preguntasActivas.length;
  menu.replaceChildren();

  estado.preguntasActivas.forEach((preg, idx) => {
    const li = document.createElement("li");
    li.setAttribute("role", "option");
    li.dataset.value = String(idx);
    li.textContent = `Problema ${idx + 1}/${total} · ${ETIQUETAS_SECCION[preg.seccion]}`;
    li.setAttribute("aria-selected", String(idx === estado.indiceActual));
    menu.append(li);
  });

  actualizarCustomSelect("problem", estado.indiceActual);
  $("#prev-problem-btn").disabled = estado.indiceActual <= 0;
  $("#jump-next-problem-btn").disabled = estado.indiceActual >= total - 1;
}

function irAProblema(nuevoIndice) {
  if (nuevoIndice < 0 || nuevoIndice >= estado.preguntasActivas.length) return;
  estado.indiceActual = nuevoIndice;
  renderizarPregunta();
}

function responder(indiceSeleccionado) {
  if (estado.respondida) return;
  estado.respondida = true;

  const preg = estado.preguntasActivas[estado.indiceActual];
  const esCorrecta = indiceSeleccionado === preg.indiceCorrecto;
  const xp = esCorrecta ? (PESOS_XP[preg.dificultad] || 20) : 0;
  const monedas = esCorrecta ? (PESOS_MONEDAS[preg.dificultad] || 10) : 0;

  estado.vectorRespuestas.push({ esCorrecta, xp, monedas });

  if (esCorrecta) {
    estado.racha += 1;
    estado.mejorRacha = Math.max(estado.mejorRacha, estado.racha);
    estado.xpReto += xp;
    estado.monedasReto += monedas;
  } else {
    estado.racha = 0;
  }

  document.querySelectorAll("#options-container .option").forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === preg.indiceCorrecto) btn.classList.add("is-correct");
    else if (idx === indiceSeleccionado) btn.classList.add("is-wrong");
    else btn.classList.add("is-dimmed");
  });

  const fb = $("#feedback");
  fb.hidden = false;
  fb.className = `feedback ${esCorrecta ? "feedback--correct" : "feedback--wrong"}`;
  $("#feedback-text").textContent = esCorrecta
    ? `✅ ¡Correcto! +${xp} XP y +${monedas} 🪙. ${preg.explicacion}`
    : `❌ Incorrecto. La respuesta correcta es "${preg.opciones[preg.indiceCorrecto]}". ${preg.explicacion}`;

  $("#score-value").textContent = String(estado.xpReto);
  $("#session-coins-value").textContent = String(estado.monedasReto);
  $("#streak-value").textContent = String(estado.racha);

  const esUltima = estado.indiceActual === estado.preguntasActivas.length - 1;
  $("#next-label").textContent = esUltima ? "Ver resultados" : "Siguiente pregunta";
  $("#keyboard-hint").hidden = true;
  $("#next-btn").hidden = false;
  $("#next-btn").focus();
}

function renderizarPregunta() {
  const total = estado.preguntasActivas.length;
  const preg = estado.preguntasActivas[estado.indiceActual];
  const difMeta = ETIQUETAS_DIFICULTAD[preg.dificultad] || ETIQUETAS_DIFICULTAD.facil;
  const num = estado.indiceActual + 1;

  estado.respondida = false;

  $("#question-counter").textContent = `Pregunta ${num} de ${total}`;
  $("#section-badge").textContent = ETIQUETAS_SECCION[preg.seccion];
  $("#age-badge").textContent = ETIQUETAS_EDAD[preg.edad] || "Todas las edades";
  const diffBadge = $("#difficulty-badge");
  diffBadge.textContent = `${difMeta.texto} · ${PESOS_XP[preg.dificultad] || 20} XP`;
  diffBadge.className = `badge ${difMeta.clase}`;
  $("#quiz-progress-fill").style.width = `${(num / total) * 100}%`;

  $("#question-title").textContent = preg.enunciado;
  $("#study-hint-text").textContent = preg.pista || "Analiza los datos del enunciado paso a paso.";
  $("#study-hint-box").hidden = true;

  const container = $("#options-container");
  container.replaceChildren();

  preg.opciones.forEach((opcion, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    btn.innerHTML = `<span class="option__key">${idx + 1}</span><span class="option__text">${opcion}</span>`;
    btn.addEventListener("click", () => responder(idx));
    container.append(btn);
  });

  $("#feedback").hidden = true;
  $("#keyboard-hint").textContent = "Tip: presiona las teclas del 1 al 5 para responder.";
  $("#keyboard-hint").hidden = false;
  $("#next-btn").hidden = true;

  poblarSelectorProblemas();
}

function iniciarQuiz() {
  const perfil = obtenerUsuarioActivo();
  const claveReto = obtenerClaveRetoActual();
  perfil.intentosPorReto[claveReto] = (perfil.intentosPorReto[claveReto] || 0) + 1;
  guardarUsuarioActivo(perfil);

  estado.preguntasActivas = seleccionarSetAleatorioDe5();
  estado.indiceActual = 0;
  estado.vectorRespuestas = [];
  estado.xpReto = 0;
  estado.monedasReto = 0;
  estado.racha = 0;
  estado.mejorRacha = 0;
  estado.respondida = false;

  if ($("#score-value")) $("#score-value").textContent = "0";
  if ($("#session-coins-value")) $("#session-coins-value").textContent = "0";
  if ($("#streak-value")) $("#streak-value").textContent = "0";

  mostrarPantalla("quiz");
  renderizarPregunta();
}

function inicializarEventos() {
  $("#next-tip-btn").addEventListener("click", () => {
    indiceConsejo = (indiceConsejo + 1) % CONSEJOS_APRENDIZAJE.length;
    $("#daily-learn-tip").textContent = CONSEJOS_APRENDIZAJE[indiceConsejo];
  });

  $("#open-sections-from-welcome").addEventListener("click", () => {
    renderizarPanelSeccionesYEdades();
    mostrarPantalla("sections-panel");
  });

  document.querySelectorAll("[data-back-welcome]").forEach((btn) => {
    btn.addEventListener("click", () => mostrarPantalla("welcome"));
  });

  $("#drawer-toggle-btn").addEventListener("click", () => alternarDrawer(true));
  $("#drawer-close-btn").addEventListener("click", () => alternarDrawer(false));
  $("#nav-drawer-backdrop").addEventListener("click", () => alternarDrawer(false));

  $("#open-daily-btn").addEventListener("click", () => {
    renderizarMisionesYRetoSemanal();
    mostrarPantalla("daily");
  });

  $("#weekly-hint-btn").addEventListener("click", () => {
    const hint = $("#weekly-hint-text");
    hint.hidden = !hint.hidden;
  });

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      alternarDrawer(false);
      const destino = btn.dataset.nav;
      if (destino === "daily") renderizarMisionesYRetoSemanal();
      if (destino === "study") renderizarSeccionEstudios();
      if (destino === "sections-panel") renderizarPanelSeccionesYEdades();
      mostrarPantalla(destino);
    });
  });

  document.querySelectorAll(".age-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      estado.edadSeleccionada = chip.dataset.ageFilter;
      document.querySelectorAll(".age-chip").forEach((c) => c.classList.toggle("is-active", c === chip));
      renderizarPanelSeccionesYEdades();
    });
  });

  document.querySelectorAll(".shop-cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      categoriaTiendaActiva = btn.dataset.shopCat;
      document.querySelectorAll(".shop-cat-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderizarTienda();
    });
  });

  document.querySelectorAll("[data-modal-trigger]").forEach((btn) => {
    btn.addEventListener("click", () => {
      alternarDrawer(false);
      const modalId = btn.dataset.modalTrigger;
      if (modalId === "modal-auth") abrirModalAuth();
      if (modalId === "modal-shop") {
        renderizarTienda();
        $("#modal-shop").hidden = false;
      }
      if (modalId === "modal-rankings") {
        const perfil = obtenerUsuarioActivo();
        $("#rank-country-subtitle").textContent = `${obtenerBandera(perfil.country)} ${perfil.country}`;
        renderizarRankingEnContenedor("#modal-ranking-list", "national");
        $("#modal-rankings").hidden = false;
      }
    });
  });

  document.querySelectorAll(".custom-select").forEach((wrapper) => {
    const trigger = wrapper.querySelector(".custom-select__trigger");
    const menu = wrapper.querySelector(".custom-select__menu");
    const type = wrapper.dataset.select;

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const wasOpen = wrapper.classList.contains("is-open");
      document.querySelectorAll(".custom-select.is-open").forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".custom-select__trigger").setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        wrapper.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });

    menu.addEventListener("click", (e) => {
      const li = e.target.closest("li[role='option']");
      if (!li) return;
      const val = li.dataset.value;
      wrapper.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");

      if (type === "theme") aplicarTema(val);
      if (type === "section") {
        estado.seccionSeleccionada = val;
        actualizarCustomSelect("section", val);
      }
      if (type === "difficulty") {
        estado.dificultadSeleccionada = val;
        actualizarCustomSelect("difficulty", val);
      }
      if (type === "problem") {
        irAProblema(Number(val));
      }
    });
  });

  document.addEventListener("click", () => {
    document.querySelectorAll(".custom-select.is-open").forEach((el) => {
      el.classList.remove("is-open");
      el.querySelector(".custom-select__trigger").setAttribute("aria-expanded", "false");
    });
  });

  $("#start-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const perfil = obtenerUsuarioActivo();
    const currentUsername = localStorage.getItem(STORAGE_CURRENT_USER);
    const nameInput = $("#student-name");
    const nameError = $("#name-error");

    if (currentUsername) {
      if (nameError) nameError.hidden = true;
      iniciarQuiz();
      return;
    }

    const escrito = nameInput ? nameInput.value.trim() : "";
    if (!perfil.username || !perfil.username.trim()) {
      perfil.username = escrito.length >= 2 ? escrito : generarNombreInvitadoAleatorio();
    } else if (escrito.length >= 2) {
      perfil.username = escrito;
    }

    if (nameError) nameError.hidden = true;
    guardarUsuarioActivo(perfil);
    actualizarHUD();
    iniciarQuiz();
  });

  $("#hint-toggle-btn").addEventListener("click", () => {
    const box = $("#study-hint-box");
    box.hidden = !box.hidden;
  });

  $("#next-btn").addEventListener("click", () => {
    if (!estado.respondida) return;
    if (estado.indiceActual < estado.preguntasActivas.length - 1) {
      estado.indiceActual += 1;
      renderizarPregunta();
    } else {
      finalizarQuiz(true);
    }
  });

  $("#prev-problem-btn").addEventListener("click", () => irAProblema(estado.indiceActual - 1));
  $("#jump-next-problem-btn").addEventListener("click", () => irAProblema(estado.indiceActual + 1));

  $("#vip-login-btn").addEventListener("click", () => {
    asegurarCuentaPrivadaVIP();
    localStorage.setItem(STORAGE_CURRENT_USER, "MartinBueno");
    $("#modal-auth").hidden = true;
    actualizarHUD();
  });

  document.querySelectorAll(".auth-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      modoAuth = tab.dataset.authMode;
      document.querySelectorAll(".auth-tab").forEach((t) => t.classList.toggle("is-active", t === tab));
      $("#auth-country-field").hidden = modoAuth === "login";
      $("#auth-submit-btn").textContent = modoAuth === "register" ? "Crear cuenta" : "Iniciar sesión";
    });
  });

  $("#auth-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const username = $("#auth-username").value.trim();
    const password = $("#auth-password").value.trim();
    const country = normalizarPais($("#auth-country").value);
    const err = $("#auth-error");

    if (username.length < 2 || password.length < 3) {
      err.textContent = "Usuario (mín. 2) y contraseña (mín. 3) requeridos.";
      err.hidden = false;
      return;
    }

    asegurarCuentaPrivadaVIP();
    const db = leerJSONSeguro(STORAGE_USERS, {});

    if (modoAuth === "register") {
      if (db[username]) {
        err.textContent = "Ese usuario ya existe. Inicia sesión.";
        err.hidden = false;
        return;
      }
      const guest = obtenerUsuarioActivo();
      db[username] = {
        ...crearPerfilBase(username, country),
        password,
        xp: guest.xp,
        coins: guest.coins,
        photoDataUrl: guest.photoDataUrl || "",
        owned: [...guest.owned],
        equippedSkin: guest.equippedSkin,
        equippedAvatar: guest.equippedAvatar,
        equippedFrame: guest.equippedFrame,
        intentosPorReto: { ...guest.intentosPorReto }
      };
      localStorage.setItem(STORAGE_USERS, JSON.stringify(db));
      localStorage.setItem(STORAGE_CURRENT_USER, username);
      registrarEnRankingReal(db[username]);
    } else {
      if (!db[username] || db[username].password !== password) {
        err.textContent = "Credenciales incorrectas.";
        err.hidden = false;
        return;
      }
      normalizarPerfil(db[username]);
      localStorage.setItem(STORAGE_CURRENT_USER, username);
      registrarEnRankingReal(db[username]);
    }

    err.hidden = true;
    $("#modal-auth").hidden = true;
    actualizarHUD();
  });

  $("#profile-photo-input").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const perfil = obtenerUsuarioActivo();
      perfil.photoDataUrl = String(reader.result || "");
      guardarUsuarioActivo(perfil);
      actualizarHUD();
      $("#profile-feedback").textContent = "Foto de perfil cargada. Pulsa 'Guardar cambios' para confirmar.";
      $("#profile-feedback").hidden = false;
    };
    reader.readAsDataURL(file);
  });

  $("#remove-photo-btn").addEventListener("click", () => {
    const perfil = obtenerUsuarioActivo();
    perfil.photoDataUrl = "";
    $("#profile-photo-input").value = "";
    guardarUsuarioActivo(perfil);
    actualizarHUD();
    $("#profile-feedback").textContent = "Foto de perfil eliminada.";
    $("#profile-feedback").hidden = false;
  });

  $("#profile-customize-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const perfil = obtenerUsuarioActivo();
    const nuevoNombre = $("#edit-profile-name").value.trim();
    const nuevoPais = normalizarPais($("#edit-profile-country").value);
    const passActual = $("#current-password-input").value;
    const passNueva = $("#new-password-input").value.trim();
    const errEl = $("#profile-error");
    const okEl = $("#profile-feedback");

    errEl.hidden = true;
    okEl.hidden = true;

    if (nuevoNombre.length < 2) {
      errEl.textContent = "El nombre visible debe tener al menos 2 caracteres.";
      errEl.hidden = false;
      return;
    }

    if (passNueva.length > 0) {
      if (passActual !== perfil.password) {
        errEl.textContent = "La contraseña actual no coincide.";
        errEl.hidden = false;
        return;
      }
      if (passNueva.length < 3) {
        errEl.textContent = "La nueva contraseña debe tener al menos 3 caracteres.";
        errEl.hidden = false;
        return;
      }
      perfil.password = passNueva;
    }

    const nombreAnterior = perfil.username;
    perfil.username = nuevoNombre;
    perfil.country = nuevoPais;

    guardarUsuarioActivo(perfil);

    const entradas = leerJSONSeguro(STORAGE_RANK_ENTRIES, []);
    const idxRank = entradas.findIndex((item) => item.name === nombreAnterior);
    if (idxRank >= 0) {
      entradas[idxRank].name = nuevoNombre;
      entradas[idxRank].country = nuevoPais;
      localStorage.setItem(STORAGE_RANK_ENTRIES, JSON.stringify(entradas));
    } else {
      registrarEnRankingReal(perfil);
    }

    $("#current-password-input").value = "";
    $("#new-password-input").value = "";
    okEl.textContent = "✅ Cambios guardados correctamente.";
    okEl.hidden = false;
    actualizarHUD();
    abrirModalAuth();
  });

  $("#logout-btn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_CURRENT_USER);
    localStorage.removeItem(STORAGE_GUEST_PROFILE);
    $("#modal-auth").hidden = true;
    actualizarHUD();
  });

  $("#account-btn").addEventListener("click", abrirModalAuth);
  $("#welcome-auth-cta").addEventListener("click", abrirModalAuth);

  $("#open-shop-btn").addEventListener("click", () => {
    renderizarTienda();
    $("#modal-shop").hidden = false;
  });

  $("#results-shop-btn").addEventListener("click", () => {
    renderizarTienda();
    $("#modal-shop").hidden = false;
  });

  $("#open-rank-btn").addEventListener("click", () => {
    const perfil = obtenerUsuarioActivo();
    $("#rank-country-subtitle").textContent = `${obtenerBandera(perfil.country)} ${perfil.country}`;
    renderizarRankingEnContenedor("#modal-ranking-list", "national");
    $("#modal-rankings").hidden = false;
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.closeModal).hidden = true;
    });
  });

  document.querySelectorAll(".rank-tab[data-scope]").forEach((tab) => {
    tab.addEventListener("click", () => {
      ambitoRanking = tab.dataset.scope;
      document.querySelectorAll(".rank-tab[data-scope]").forEach((t) => t.classList.toggle("is-active", t === tab));
      renderizarRankingEnContenedor("#ranking-list", ambitoRanking);
    });
  });

  document.querySelectorAll(".rank-tab[data-modal-scope]").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".rank-tab[data-modal-scope]").forEach((t) => t.classList.toggle("is-active", t === tab));
      renderizarRankingEnContenedor("#modal-ranking-list", tab.dataset.modalScope);
    });
  });

  $("#restart-btn").addEventListener("click", iniciarQuiz);
  $("#home-btn").addEventListener("click", () => mostrarPantalla("welcome"));
  $("#brand-home").addEventListener("click", () => mostrarPantalla("welcome"));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      alternarDrawer(false);
    }
    if (pantallas.quiz.hidden || estado.respondida) return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const indice = ["1", "2", "3", "4"].indexOf(event.key);
    if (indice === -1) return;
    const boton = document.querySelectorAll("#options-container .option")[indice];
    if (boton) {
      event.preventDefault();
      boton.click();
    }
  });

  setInterval(() => {
    actualizarBadgeDiario();
    if (!pantallas.daily.hidden) {
      renderizarMisionesYRetoSemanal();
    }
  }, 1000);
}

try {
  inicializarEventos();
  asegurarCuentaPrivadaVIP();
  aplicarTema(temaActual);
  actualizarHUD();
} catch (err) {
  console.error("Error inicializando Rakin:", err);
}
