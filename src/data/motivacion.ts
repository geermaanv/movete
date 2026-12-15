/**
 * Motivación v1.4: dato del día, hitos y cómo sostener hábitos.
 * Copiado del prototipo (docs/prototipos/v1.4-dato-e-hitos/plantilla.html).
 * Solo datos con fuente verificada: docs/investigacion/ (informes y notas).
 * Lo que toca lo cardiológico queda para revisar con el cardiólogo antes de sumarlo.
 */

export interface Hito {
  day: number;
  teaser: string;
  text: string;
  src: string;
}

export interface ItemFacts {
  /** Clave: id del ejercicio o clave del hábito (ver factsKey). */
  id: string;
  name: string;
  fact: string;
  src: string;
  hitos: Hito[];
}

export interface Sost {
  fact: string;
  src: string;
}

export const AUTO: Hito = { day: 66, teaser: 'hábito automático', text: 'Los estudios ubican alrededor del día 66 la zona en que un hábito se vuelve automático (rango muy amplio: de 4 a 335 días).', src: 'Singh 2024, revisión sistemática · moderada' };

export const FACTS: ItemFacts[] = [
  { id: 'sentadilla', name: 'Sentadillas',
    fact: 'Cada mini-serie cuenta: la OMS sacó el mínimo de 10 minutos por bloque de actividad.', src: 'OMS 2020 · guía',
    hitos: [{ day: 28, teaser: 'primera mejora medible', text: 'En 28 días de mini-series en casa, personas de 65 a 80 mejoraron 31% en pararse y sentarse.', src: 'Perkin 2019 · indicios (estudio chico)' }, AUTO, { day: 84, teaser: 'fuerza en las piernas', text: 'A las 12 semanas, en ensayos, se sumaron 2 a 4 sentadillas más en 30 segundos.', src: 'Revisión PMC7920319 · moderada' }] },
  { id: 'menton', name: 'Mentón',
    fact: 'Con unas 8 semanas de ejercicios posturales, en ensayos la cabeza quedó unos 3° más alineada.', src: 'Xing 2026, metaanálisis · moderada',
    hitos: [{ day: 56, teaser: 'postura de la cabeza', text: 'Con unas 8 semanas de ejercicios posturales, en ensayos la cabeza quedó unos 3° más alineada.', src: 'Xing 2026 · moderada' }, AUTO] },
  { id: 'malasana', name: 'Malasana',
    fact: 'Estirar con constancia suma movilidad: en mayores, 10 semanas de estiramiento de pantorrilla dieron unos 9° más de tobillo.', src: 'Estudio PMC11625549 · indicios',
    hitos: [AUTO, { day: 70, teaser: 'movilidad de tobillo', text: 'En mayores, 10 semanas de estiramiento de pantorrilla dieron unos 9° más de movilidad de tobillo.', src: 'PMC11625549 · indicios' }] },
  { id: 'sinpan', name: 'Sin pan',
    fact: 'Por ley, el pan en Argentina puede tener hasta 501 mg de sodio cada 100 g: cada pan que no comés es sal que no sumás (aprox. 1,25 g cada 100 g).', src: 'Ley 26.905 + cálculo propio',
    hitos: [{ day: 42, teaser: 'balance de energía', text: 'En 6 semanas, cambiar refinados por integrales mejoró el balance de energía unas 90 kcal por día.', src: 'Karl 2017 · moderada' }, { day: 56, teaser: 'peso e inflamación', text: 'En 8 semanas, menos refinado y más integral bajó un poco el peso y marcadores de inflamación.', src: 'Roager 2019 · moderada' }, AUTO] },
  { id: 'pasos', name: 'Pasos',
    fact: 'Los 10.000 pasos nacieron de una campaña de un podómetro japonés, no de un estudio. Después de los 60, el beneficio se estabiliza entre 6.000 y 8.000.', src: 'Paluch 2022, metaanálisis · moderada',
    hitos: [AUTO] },
  { id: 'lectura', name: 'Lectura',
    fact: 'Un adulto lee unas 240 palabras por minuto: 20 minutos por día son unos 20 libros por año (aprox.).', src: 'Brysbaert 2019 + cálculo propio',
    hitos: [{ day: 28, teaser: 'cabeza activa', text: 'Leer al menos una vez por semana se asoció con cerca de la mitad de riesgo de deterioro cognitivo en 14 años.', src: 'Chang 2021 · moderada (observacional)' }, AUTO, { day: 100, teaser: 'lectores de libros', text: 'Leer libros se asocia con alrededor de 20% menos mortalidad en mayores de 50, en un estudio de 12 años.', src: 'Bavishi 2016 · moderada (observacional)' }] },
  { id: 'ruido', name: 'Ruido blanco',
    fact: 'El ruido blanco rinde mejor a volumen bajo y lejos de la cabeza: algunos aparatos superan los 85 dB al máximo.', src: 'Hugh 2014 · medición',
    hitos: [AUTO] },
  { id: 'bici', name: 'Bici fija',
    fact: 'La bici fija no carga el peso del cuerpo en las articulaciones y casi no pide equilibrio.', src: 'Bouaziz 2015, revisión · moderada',
    hitos: [{ day: 56, teaser: 'forma aeróbica', text: 'Pedaleando a un ritmo en el que se puede charlar, mayores de 70 mejoraron unos 16% su capacidad aeróbica en 8 semanas.', src: 'Bouaziz 2015 · indicios' }, AUTO] },
  { id: 'comer', name: 'Comer despacio',
    fact: 'Comer despacio hace que comas menos en esa comida, sin quedarte con más hambre después.', src: 'Robinson 2014, metaanálisis · moderada',
    hitos: [AUTO] },
  { id: 'yoga', name: 'Yoga flow',
    fact: 'En 12 estudios con adultos sanos, el yoga bajó el estrés percibido.', src: 'NIH NCCIH · moderada',
    hitos: [AUTO, { day: 84, teaser: 'equilibrio y piernas', text: 'Tras 8 a 12 semanas de yoga, mayores de 60 ganaron equilibrio, flexibilidad y fuerza en las piernas.', src: 'Sivaramakrishnan 2019 · moderada' }] },
  { id: 'medita', name: 'Meditación',
    fact: 'Comparada con charlas educativas, la meditación mejoró la calidad del sueño.', src: 'NIH NCCIH · moderada',
    hitos: [{ day: 56, teaser: 'menos ansiedad', text: '8 semanas es la duración clásica de mindfulness; ahí los estudios ven menos ansiedad y menos ánimo bajo.', src: 'Goyal 2014 · moderada' }, AUTO] },
  { id: 'taichi', name: 'Tai chi',
    fact: 'En 24 estudios, el tai chi no tuvo eventos graves atribuidos: es de lo más seguro que hay.', src: 'NIH NCCIH · moderada',
    hitos: [AUTO, { day: 84, teaser: 'menos caídas', text: 'El tai chi reduce alrededor de 20% la cantidad de personas mayores que se caen.', src: 'NIH NCCIH · alta' }] }
];

export const ANCHORS: string[] = ['al levantarme', 'después del café', 'después de desayunar', 'al cerrar la compu', 'después de almorzar', 'antes de cenar', 'al acostarme'];

export const SOST_NO: Sost[] = [
  { fact: 'Un día sin hacerlo no borra lo que venís construyendo: en un estudio, saltear una vez no cambió la formación del hábito.', src: 'Lally y otros 2010, Eur J Soc Psychol · moderada' },
  { fact: 'En un estudio con más de 61.000 socios de gimnasios, lo que mejor funcionó fue premiar la vuelta después de faltar. Lo que cuenta es volver.', src: 'Milkman y otros 2021, Nature · alta' },
  { fact: 'Un "no" es un tropiezo, no un fracaso. Quien lo ve como algo puntual ("hoy se complicó") retoma más fácil que quien piensa "no tengo voluntad".', src: 'Larimer, Palmer y Marlatt 1999 · indicios (viene de estudios sobre alcohol)' },
  { fact: 'Después de un "no", tratarse con la amabilidad que tendrías con un amigo se asocia con retomar más fácil.', src: 'Adams y Leary 2007; Sirois 2015 · moderada / indicios' },
  { fact: 'Corredores que cortaron rachas de más de 100 días: todos los que podían físicamente siguieron corriendo, y la mayoría empezó otra racha.', src: 'Ingalls y otros 2026, PLoS One · indicios (cualitativo, 17 personas)' },
  { fact: 'Un hábito de salud tarda en promedio unos 2 meses en volverse automático, y en algunas personas mucho más. Que hoy cueste es parte del proceso.', src: 'Singh y otros 2024, metaanálisis · moderada' }
];
export const SOST_ARMAR: Sost[] = [
  { fact: 'Decidir de antemano "cuando pase X, hago Y" ayuda a pasar de la intención a la acción. En actividad física el efecto es más chico, pero está.', src: 'Gollwitzer y Sheeran 2006; Bélanger-Gravel 2013 · alta / moderada' },
  { fact: 'Hacerlo en el mismo momento del día se asocia con hábitos más fuertes.', src: 'Zhu y otros 2026, metaanálisis · moderada' },
  { fact: 'Marcar cada día cómo te fue ya ayuda: registrar el progreso mejora el cumplimiento de metas, más cuando queda anotado.', src: 'Harkin y otros 2016, metaanálisis · alta' },
  { fact: 'Lo simple y lo que se disfruta pega más: una versión corta también cuenta.', src: 'Kaushal y Rhodes 2015 · indicios-moderada' },
  { fact: 'Los hábitos de la mañana y los que uno mismo eligió se formaron con más fuerza.', src: 'Singh y otros 2024, metaanálisis · moderada' }
];
export const SOST_ANCLA: Sost = { fact: 'Atarlo a algo que ya hacés todos los días funcionó tan bien como ponerle una hora fija.', src: 'Keller y otros 2021, ensayo con 192 adultos de 18 a 77 años · moderada' };
export const SOST_INICIO: Sost = { fact: 'Arranca una semana nueva: las fechas de comienzo (lunes, principio de mes, cumpleaños) se asocian con más ganas de retomar.', src: 'Dai, Milkman y Riis 2014 · moderada (observacional)' };

/** Une un hábito de Loop o un ejercicio con sus datos. */
const HABIT_KEYS: [RegExp, string][] = [
  [/sin pan/, 'sinpan'],
  [/pasos/, 'pasos'],
  [/lectura|leer/, 'lectura'],
  [/ruido/, 'ruido'],
  [/bici/, 'bici'],
  [/comer despacio/, 'comer'],
  [/yoga/, 'yoga'],
  [/medita/, 'medita'],
  [/tai ?chi/, 'taichi'],
];

export function factsKey(kind: 'ejercicio' | 'habito', refIdOrName: string): string | null {
  if (kind === 'ejercicio') return refIdOrName;
  const n = refIdOrName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return HABIT_KEYS.find(([re]) => re.test(n))?.[1] ?? null;
}

export function factsFor(key: string | null): ItemFacts | undefined {
  return key ? FACTS.find((f) => f.id === key) : undefined;
}
