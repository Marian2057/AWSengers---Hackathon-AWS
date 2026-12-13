// Catálogo de juegos de ejemplo. Cada pregunta tiene una sola respuesta correcta.
export const MATERIAS = {
  matematica: "Matemática",
  lengua: "Lengua",
  ciencias: "Ciencias",
};

export const COMUNAS = Array.from({ length: 15 }, (_, i) => String(i + 1));

export const JUEGOS = [
  {
    id: "mision-fracciones",
    titulo: "Misión Fracciones",
    materia: "matematica",
    nivel: "5",
    contenido: "fracciones",
    preguntas: [
      { enunciado: "¿Cuál fracción es equivalente a 1/2?", opciones: ["2/3", "3/6", "1/4", "4/6"], correcta: 1 },
      { enunciado: "¿Cuánto es 1/4 + 1/4?", opciones: ["1/8", "2/8", "1/2", "2/4 + 1"], correcta: 2 },
      { enunciado: "¿Qué fracción es mayor?", opciones: ["1/3", "1/5", "1/8", "1/10"], correcta: 0 },
    ],
  },
  {
    id: "laboratorio-porcentajes",
    titulo: "Laboratorio de Porcentajes",
    materia: "matematica",
    nivel: "6",
    contenido: "porcentajes",
    preguntas: [
      { enunciado: "¿Cuánto es el 50% de 80?", opciones: ["20", "40", "50", "60"], correcta: 1 },
      { enunciado: "¿Cuánto es el 10% de 250?", opciones: ["2,5", "25", "10", "50"], correcta: 1 },
      { enunciado: "0,75 expresado como porcentaje es…", opciones: ["7,5%", "75%", "0,75%", "750%"], correcta: 1 },
    ],
  },
  {
    id: "detective-palabras",
    titulo: "Detective de Palabras",
    materia: "lengua",
    nivel: "5",
    contenido: "ortografía",
    preguntas: [
      { enunciado: "¿Cuál está bien escrita?", opciones: ["Haver", "Aber", "Haber", "Abér"], correcta: 2 },
      { enunciado: "¿Cuál lleva tilde?", opciones: ["Arbol", "Mesa", "Casa", "Libro"], correcta: 0 },
      { enunciado: "Elegí el sustantivo:", opciones: ["Correr", "Alegre", "Montaña", "Rápido"], correcta: 2 },
    ],
  },
  {
    id: "ciclo-del-agua",
    titulo: "Ciclo del Agua",
    materia: "ciencias",
    nivel: "5",
    contenido: "ciclo del agua",
    preguntas: [
      { enunciado: "¿Cómo se llama el paso de líquido a gas?", opciones: ["Condensación", "Evaporación", "Fusión", "Solidificación"], correcta: 1 },
      { enunciado: "Las nubes se forman por…", opciones: ["Condensación", "Evaporación", "Filtración", "Fusión"], correcta: 0 },
      { enunciado: "La lluvia es un tipo de…", opciones: ["Infiltración", "Escorrentía", "Precipitación", "Transpiración"], correcta: 2 },
    ],
  },
];
