// Catálogo inicial. Sin equipamiento, con ropa de calle, sin carga externa.
// Todo el catálogo está pendiente de revisión por el cardiólogo.

export type Block = 'postura' | 'piernas' | 'superior' | 'malasana';
export type Unit = 'reps' | 'seg';

export interface Exercise {
  id: string;
  name: string;
  /** Nombre corto para la casilla del tablero. */
  short: string;
  block: Block;
  unit: Unit;
  /** Objetivo diario inicial (total en el día, repartido entre snacks). */
  initialDailyTarget: number;
  /** Incremento semanal cuando se cumplen las condiciones. */
  weeklyIncrement: number;
  /** Máximo por serie: al llegar, se reparte en más snacks, nunca se agrega carga. */
  perSetCap: number;
  perSide?: boolean;
  breathing: string;
  technique: string[];
  howTo: string;
}

export const BLOCK_LABEL: Record<Block, string> = {
  postura: 'Postura',
  piernas: 'Piernas y glúteos',
  superior: 'Pecho, dorsales y bíceps',
  malasana: 'Malasana',
};

export const EXERCISES: Exercise[] = [
  {
    id: 'sentadilla',
    short: 'Sentadillas',
    name: 'Sentadilla a la silla',
    block: 'piernas',
    unit: 'reps',
    initialDailyTarget: 21,
    weeklyIncrement: 1,
    perSetCap: 25,
    breathing: 'Inhalá bajando, exhalá subiendo. Nunca trabes el aire.',
    technique: ['Bajada lenta (3 s), sin rebote', 'Talones apoyados', 'Rodillas en la dirección de los pies'],
    howTo: 'De pie frente a una silla. Bajá hasta rozarla y volvé a subir.',
  },
  {
    id: 'extension_cadera',
    short: 'Glúteo de pie',
    name: 'Extensión de cadera de pie',
    block: 'piernas',
    unit: 'reps',
    perSide: true,
    initialDailyTarget: 10,
    weeklyIncrement: 1,
    perSetCap: 20,
    breathing: 'Exhalá al llevar la pierna atrás.',
    technique: ['Apretá el glúteo arriba 1 s', 'Sin arquear la zona lumbar', 'Tronco quieto'],
    howTo: 'Manos en la pared o el respaldo. Llevá una pierna estirada hacia atrás y volvé.',
  },
  {
    id: 'menton',
    short: 'Mentón',
    name: 'Retracción de mentón',
    block: 'postura',
    unit: 'reps',
    initialDailyTarget: 10,
    weeklyIncrement: 1,
    perSetCap: 15,
    breathing: 'Respiración normal.',
    technique: ['Mirada al frente', 'Mentón hacia atrás, no hacia abajo', 'Pausa 2 s'],
    howTo: 'Sentado o de pie, llevá la cabeza hacia atrás como haciendo "papada".',
  },
  {
    id: 'escapulas',
    short: 'Escápulas',
    name: 'Retracción de escápulas',
    block: 'postura',
    unit: 'reps',
    initialDailyTarget: 12,
    weeklyIncrement: 1,
    perSetCap: 20,
    breathing: 'Exhalá al juntar.',
    technique: ['Hombros lejos de las orejas', 'Pausa 2 s juntando', 'Sin sacar costillas'],
    howTo: 'Brazos al costado, juntá las escápulas atrás y abajo, soltá.',
  },
  {
    id: 'angeles',
    short: 'Ángeles',
    name: 'Ángeles en la pared',
    block: 'postura',
    unit: 'reps',
    initialDailyTarget: 8,
    weeklyIncrement: 1,
    perSetCap: 15,
    breathing: 'Exhalá al subir los brazos.',
    technique: ['Espalda y cabeza contra la pared', 'Subí solo hasta donde mantengas contacto', 'Movimiento lento'],
    howTo: 'Espalda a la pared, brazos en "W", deslizá hacia arriba y volvé.',
  },
  {
    id: 'pectoral_puerta',
    short: 'Pectoral',
    name: 'Estiramiento de pectoral en la puerta',
    block: 'postura',
    unit: 'seg',
    perSide: true,
    initialDailyTarget: 30,
    weeklyIncrement: 5,
    perSetCap: 45,
    breathing: 'Respiración lenta y continua.',
    technique: ['Antebrazo apoyado en el marco a la altura del hombro', 'Sin dolor, solo tensión suave', 'Hombro abajo'],
    howTo: 'Apoyá el antebrazo en el marco y girá suavemente el cuerpo hacia el lado contrario.',
  },
  {
    id: 'flexion_pared',
    short: 'Flexión en pared',
    name: 'Flexión contra la pared',
    block: 'superior',
    unit: 'reps',
    initialDailyTarget: 10,
    weeklyIncrement: 1,
    perSetCap: 20,
    breathing: 'Inhalá bajando, exhalá empujando.',
    technique: ['Cuerpo en línea recta', 'Codos a 45°, no abiertos', 'Bajada lenta'],
    howTo: 'Manos en la pared a la altura del pecho. El ángulo no cambia: se progresa en técnica y repeticiones.',
  },
  {
    id: 'remo_puerta',
    short: 'Remo en la puerta',
    name: 'Remo en el marco de la puerta',
    block: 'superior',
    unit: 'reps',
    initialDailyTarget: 10,
    weeklyIncrement: 1,
    perSetCap: 20,
    breathing: 'Exhalá tirando, inhalá volviendo.',
    technique: ['Agarre con palmas hacia arriba (bíceps)', 'Juntá las escápulas al final', 'Inclinación suave, siempre la misma'],
    howTo: 'Agarrá el marco con ambas manos, inclinate apenas hacia atrás y tirá el cuerpo hacia la puerta.',
  },
  {
    id: 'malasana',
    short: 'Malasana',
    name: 'Malasana con apoyo',
    block: 'malasana',
    unit: 'seg',
    initialDailyTarget: 60,
    weeklyIncrement: 10,
    perSetCap: 90,
    breathing: 'Respiración tranquila. Si te cuesta respirar, subí.',
    technique: ['Agarrado al marco de la puerta', 'Talones lo más apoyados posible', 'Espalda larga, sin colapsar'],
    howTo: 'Bajá a una sentadilla profunda con pies algo abiertos. Es movilidad: quedate cómodo, sin forzar.',
  },
];

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
