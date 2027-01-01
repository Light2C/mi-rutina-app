/* =========================================================================
   PROGRAMA — Recomposición corporal + VO2max · 3 días gym + 1 día running
   Lógica de programación:
   - 1 básico pesado por sesión (4 series, RPE 8, 5-8 reps) → estímulo de fuerza/tensión mecánica.
   - 1 segundo compuesto (3 series, 6-10 reps) → volumen efectivo.
   - 1 superserie antagonista (3 rondas, 8-15 reps) → densidad: más trabajo en menos tiempo.
   - 1 aislamiento con método 3/7 → alto estrés metabólico en ~5 min.
   Progresión: doble progresión. Cuando completas TODAS las series en el tope del
   rango de reps, subes carga (+2,5 kg tren superior, +5 kg tren inferior).
   ========================================================================= */

// scheme: 'straight' (series normales) | '37' (método 3/7)
// lower: true → incremento sugerido mayor
// ss: etiqueta de superserie (A1/A2)
window.PROGRAM = {
  days: [
    {
      id: 'd1',
      name: 'Día 1',
      title: 'Pierna (cuádriceps) + Empuje',
      focus: 'Sentadilla · Press · Hombro',
      color: '#bef264',
      warmup: [
        { t: 120, n: 'Remo o bici suave', d: 'Ritmo conversacional, sube pulsaciones poco a poco' },
        { t: 60, n: 'Círculos de cadera + balanceos de pierna', d: '10 por lado, frontal y lateral' },
        { t: 60, n: 'Cat-cow + rotaciones torácicas', d: 'En cuadrupedia, 8 reps lentas de cada' },
        { t: 60, n: "World's greatest stretch", d: '4 por lado, con rotación y mano al cielo' },
        { t: 60, n: 'Sentadilla goblet con pausa', d: 'Kettlebell ligera, 3 s abajo empujando rodillas afuera' },
        { t: 45, n: 'Pass-through con banda o pica', d: '12-15 reps, brazos estirados' },
        { t: 45, n: 'Band pull-aparts', d: '15-20 reps, retrae escápulas' },
        { t: 45, n: 'Puente de glúteo', d: '15 reps con pausa de 1 s arriba' },
        { t: 30, n: 'Pogo jumps / saltos suaves', d: 'Activa el sistema nervioso' },
        { t: 75, n: 'Series de aproximación', d: 'Barra vacía ×10 → 50 % ×5 → 70 % ×3 del primer ejercicio' }
      ],
      exercises: [
        { id: 'sq', sets: 4, reps: [5, 7], rpe: 8, rest: 150, lower: true,
          variants: ['Sentadilla trasera con barra', 'Sentadilla frontal', 'Hack squat (máquina)', 'Prensa 45°', 'Sentadilla en Smith'] },
        { id: 'bp', sets: 3, reps: [6, 8], rpe: 8, rest: 120,
          variants: ['Press banca con barra', 'Press banca con mancuernas', 'Press pecho en máquina', 'Press inclinado en Smith'] },
        { id: 'bss', sets: 3, reps: [8, 10], rpe: 8, rest: 60, lower: true, ss: 'A1', note: 'Reps por pierna',
          variants: ['Zancada búlgara con mancuernas', 'Zancada caminando', 'Step-up al cajón', 'Sentadilla goblet'] },
        { id: 'ohp', sets: 3, reps: [8, 10], rpe: 8, rest: 90, ss: 'A2',
          variants: ['Press militar mancuernas sentado', 'Press Arnold', 'Press de hombro en máquina', 'Landmine press'] },
        { id: 'qext', scheme: '37', reps: [3, 7], rest: 150, lower: true,
          variants: ['Extensión de cuádriceps', 'Extensión unilateral', 'Sissy squat asistida', 'Sentadilla cíclica en prensa'] }
      ]
    },
    {
      id: 'd2',
      name: 'Día 2',
      title: 'Tirón + Cadena posterior',
      focus: 'Bisagra · Dominadas · Remo',
      color: '#67e8f9',
      warmup: [
        { t: 120, n: 'Bici o remo suave', d: 'Progresivo, nariz-boca' },
        { t: 60, n: 'Movilidad 90/90 de cadera', d: 'Transiciones controladas, 5 por lado' },
        { t: 45, n: 'Cat-cow', d: '10 reps segmentando la columna' },
        { t: 60, n: 'Good morning con banda o pica', d: '12 reps, patrón de bisagra limpio' },
        { t: 60, n: 'Dead bug', d: '8 por lado, lumbar pegada al suelo' },
        { t: 60, n: 'Colgado activo + scap pull-ups', d: '20 s colgado + 8 scap pulls' },
        { t: 60, n: 'Band pull-aparts + face pull con banda', d: '12 + 12' },
        { t: 45, n: 'Puente de glúteo a una pierna', d: '8 por lado' },
        { t: 45, n: 'Kettlebell swing ligero', d: '15 reps explosivas' },
        { t: 45, n: 'Series de aproximación', d: '50 % ×5 → 70 % ×3 del peso muerto' }
      ],
      exercises: [
        { id: 'rdl', sets: 4, reps: [6, 8], rpe: 8, rest: 150, lower: true,
          variants: ['Peso muerto rumano con barra', 'Peso muerto convencional', 'Peso muerto con trap bar', 'Hip thrust con barra'] },
        { id: 'pu', sets: 3, reps: [6, 8], rpe: 8, rest: 120, note: 'En dominadas: kg = lastre',
          variants: ['Dominadas (lastradas si procede)', 'Jalón al pecho', 'Jalón agarre neutro', 'Dominadas asistidas'] },
        { id: 'row', sets: 3, reps: [8, 10], rpe: 8, rest: 60, ss: 'A1',
          variants: ['Remo con mancuerna a una mano', 'Remo en polea baja', 'Remo pecho apoyado', 'Remo en T'] },
        { id: 'hc', sets: 3, reps: [10, 12], rpe: 8, rest: 90, lower: true, ss: 'A2',
          variants: ['Curl femoral tumbado', 'Curl femoral sentado', 'Nordic curl', 'Curl femoral con fitball'] },
        { id: 'bic', scheme: '37', reps: [3, 7], rest: 150,
          variants: ['Curl bíceps inclinado con mancuernas', 'Curl con barra Z', 'Curl martillo', 'Curl en polea'] }
      ]
    },
    {
      id: 'd3',
      name: 'Día 3',
      title: 'Full Body · Torso y Glúteo',
      focus: 'Inclinado · Hip thrust · Hombro',
      color: '#f0abfc',
      warmup: [
        { t: 120, n: 'Remo suave', d: 'Técnica: piernas → tronco → brazos' },
        { t: 60, n: 'Open book (rotación torácica)', d: '8 por lado, tumbado de lado' },
        { t: 60, n: 'Círculos de hombro + wall slides', d: '10 + 10, costillas abajo' },
        { t: 45, n: 'Flexiones escapulares', d: '12 reps, protrae al final' },
        { t: 45, n: 'Band pull-aparts', d: '15-20 reps' },
        { t: 60, n: 'Sentadilla cosaca', d: '6 por lado, profundidad controlada' },
        { t: 45, n: 'Puente de glúteo', d: '15 reps, pausa arriba' },
        { t: 60, n: 'Inchworm + flexión', d: '5-6 reps lentas' },
        { t: 45, n: 'Y-T-W en banco inclinado', d: '6 de cada, sin peso o 1-2 kg' },
        { t: 60, n: 'Series de aproximación', d: '50 % ×6 → 70 % ×3 del press inclinado' }
      ],
      exercises: [
        { id: 'ip', sets: 4, reps: [6, 8], rpe: 8, rest: 120,
          variants: ['Press inclinado con mancuernas', 'Press inclinado con barra', 'Fondos lastrados', 'Press inclinado en máquina'] },
        { id: 'ht', sets: 3, reps: [8, 10], rpe: 8, rest: 120, lower: true,
          variants: ['Hip thrust con barra', 'Prensa 45° pies altos', 'Hip thrust en máquina', 'Sentadilla hack'] },
        { id: 'brow', sets: 3, reps: [8, 10], rpe: 8, rest: 90,
          variants: ['Remo con barra', 'Remo Pendlay', 'Remo en máquina', 'Jalón unilateral en polea'] },
        { id: 'lat', sets: 3, reps: [12, 15], rpe: 9, rest: 45, ss: 'A1',
          variants: ['Elevaciones laterales en polea', 'Elevaciones laterales mancuernas', 'Laterales en máquina', 'Y-raise inclinado'] },
        { id: 'fp', sets: 3, reps: [12, 15], rpe: 9, rest: 75, ss: 'A2',
          variants: ['Face pull en polea', 'Pájaros con mancuernas', 'Reverse pec deck', 'Remo al mentón con cuerda (codos abiertos)'] },
        { id: 'tri', scheme: '37', reps: [3, 7], rest: 150,
          variants: ['Extensión de tríceps en polea', 'Extensión sobre la cabeza en polea', 'Press francés barra Z', 'Fondos en banco'] }
      ]
    }
  ],

  /* ---------------- RUNNING · VO2max ---------------- */
  // Fases: k = tipo (warm, work, rec, cool), t = segundos
  runs: [
    {
      id: 'nor4x4',
      name: 'Noruego 4×4',
      tag: 'El estándar de oro para VO2max',
      why: 'Protocolo de la NTNU (Helgerud et al.). 4 intervalos de 4 min al 90-95 % de FCmáx con 3 min de recuperación activa. Maximiza el tiempo por encima del 90 % del VO2max con fatiga controlada.',
      intensity: 'Trabajo: RPE 8-9 · 90-95 % FCmáx · "solo puedo decir 2-3 palabras". Recuperación: trote RPE 3-4, 60-70 % FCmáx.',
      progression: 'Cuando el 4.º intervalo salga igual de rápido que el 1.º sin pasar de RPE 9, sube ritmo 5 s/km o añade un 5.º intervalo.',
      phases: () => [
        { k: 'warm', t: 600, n: 'Calentamiento', d: 'Trote suave Z1-Z2, RPE 3. Últimos 2 min incluye 3 aceleraciones de 15 s.' },
        ...rep(4, (i) => [
          { k: 'work', t: 240, n: `Intervalo ${i + 1}/4`, d: 'RPE 8-9 · 90-95 % FCmáx · ritmo 3K-5K' },
          ...(i < 3 ? [{ k: 'rec', t: 180, n: 'Recuperación activa', d: 'Trote suave, NO pares. RPE 3-4' }] : [])
        ]),
        { k: 'cool', t: 420, n: 'Vuelta a la calma', d: 'Trote muy suave o caminar. RPE 2' }
      ]
    },
    {
      id: 'billat',
      name: 'Billat 30/30',
      tag: 'Alto tiempo a VO2max, muy tolerable',
      why: 'Intervalos cortos a velocidad aeróbica máxima (vVO2max). Tras 4-5 repeticiones el consumo de oxígeno se mantiene cerca del máximo durante toda la serie, con menos carga mecánica que intervalos largos.',
      intensity: '30 s fuerte: RPE 9 · ritmo de 1500-3000 m. 30 s flotando: trote RPE 4 (no caminar).',
      progression: 'Empieza con 2×10. Progresa a 2×12, luego 3×10. Ritmo constante: todas las reps iguales.',
      phases: () => [
        { k: 'warm', t: 720, n: 'Calentamiento', d: 'Trote Z2 + 4 aceleraciones progresivas de 20 s' },
        ...rep(2, (s) => [
          ...rep(10, (i) => [
            { k: 'work', t: 30, n: `Serie ${s + 1} · Rep ${i + 1}/10`, d: 'RPE 9 · vVO2max' },
            { k: 'rec', t: 30, n: 'Flotar', d: 'Trote suave RPE 4' }
          ]),
          ...(s < 1 ? [{ k: 'rec', t: 180, n: 'Pausa entre series', d: 'Trote muy suave o caminar' }] : [])
        ]),
        { k: 'cool', t: 480, n: 'Vuelta a la calma', d: 'Trote muy suave' }
      ]
    },
    {
      id: 'daniels',
      name: 'Series 5×3′ (Daniels)',
      tag: 'Intervalos "I" clásicos',
      why: 'Intervalos de 3 min a ritmo I de Jack Daniels (≈ ritmo de 3K-5K). Duración óptima para alcanzar el VO2max en cada repetición con recuperación casi completa.',
      intensity: 'Trabajo: RPE 8-9, ritmo I (mira tus ritmos abajo). Recuperación: trote 2 min 30 s RPE 3.',
      progression: 'Semana a semana: 5×3′ → 6×3′ → 5×4′. No corras más rápido que el ritmo I: más rápido no es mejor.',
      phases: () => [
        { k: 'warm', t: 720, n: 'Calentamiento', d: 'Trote Z2 + 4×20 s progresivos' },
        ...rep(5, (i) => [
          { k: 'work', t: 180, n: `Intervalo ${i + 1}/5`, d: 'RPE 8-9 · ritmo I' },
          ...(i < 4 ? [{ k: 'rec', t: 150, n: 'Recuperación', d: 'Trote suave RPE 3' }] : [])
        ]),
        { k: 'cool', t: 480, n: 'Vuelta a la calma', d: 'Trote muy suave' }
      ]
    },
    {
      id: 'pyramid',
      name: 'Fartlek piramidal',
      tag: '1-2-3-4-3-2-1 min',
      why: 'Fartlek estructurado que combina estímulo de VO2max (tramos de 3-4 min) con potencia aeróbica (tramos cortos más rápidos). Rompe la monotonía y entrena cambios de ritmo.',
      intensity: 'Tramos de 1-2 min: RPE 9 (ritmo 3K). Tramos de 3-4 min: RPE 8 (ritmo 5K). Recuperación = la mitad del tramo, trote RPE 3.',
      progression: 'Añade un tramo de 5 min en la cima (1-2-3-4-5-4-3-2-1) cuando la pirámide se quede corta.',
      phases: () => [
        { k: 'warm', t: 600, n: 'Calentamiento', d: 'Trote Z2 progresivo' },
        ...[1, 2, 3, 4, 3, 2, 1].flatMap((m, i, a) => [
          { k: 'work', t: m * 60, n: `Tramo ${m}′`, d: m <= 2 ? 'RPE 9 · ritmo 3K' : 'RPE 8 · ritmo 5K' },
          ...(i < a.length - 1 ? [{ k: 'rec', t: m * 30, n: 'Recuperación', d: 'Trote suave RPE 3' }] : [])
        ]),
        { k: 'cool', t: 480, n: 'Vuelta a la calma', d: 'Trote muy suave' }
      ]
    }
  ],

  /* ---------------- FINISHERS · zona funcional ---------------- */
  // cat: cardio | lower | push | pull | core ; r = [min,max] reps ; u = unidad
  moves: [
    { n: 'Remo (ergómetro)', cat: 'cardio', r: [12, 15], u: 'cal', tab: 'Remo a tope' },
    { n: 'Assault bike', cat: 'cardio', r: [10, 15], u: 'cal', tab: 'Assault bike a tope' },
    { n: 'Burpees', cat: 'cardio', r: [8, 12], u: 'reps' },
    { n: 'Comba (dobles si puedes)', cat: 'cardio', r: [40, 60], u: 'saltos' },
    { n: 'Kettlebell swing (24/16 kg)', cat: 'pull', r: [15, 20], u: 'reps' },
    { n: 'Remo renegado mancuernas', cat: 'pull', r: [8, 12], u: 'reps' },
    { n: 'Dumbbell snatch alterno (22,5/15 kg)', cat: 'pull', r: [10, 16], u: 'reps' },
    { n: 'Kettlebell clean (ambas manos)', cat: 'pull', r: [8, 12], u: 'reps' },
    { n: 'Box jump (60/50 cm)', cat: 'lower', r: [8, 12], u: 'reps' },
    { n: 'Goblet squat', cat: 'lower', r: [12, 15], u: 'reps' },
    { n: 'Thrusters con mancuernas', cat: 'lower', r: [10, 12], u: 'reps' },
    { n: 'Zancadas con salto', cat: 'lower', r: [12, 20], u: 'reps' },
    { n: 'Wall balls (9/6 kg)', cat: 'lower', r: [12, 15], u: 'reps' },
    { n: 'Flexiones', cat: 'push', r: [10, 15], u: 'reps' },
    { n: 'Devil press (mancuernas)', cat: 'push', r: [6, 10], u: 'reps' },
    { n: 'Push press con mancuernas', cat: 'push', r: [10, 12], u: 'reps' },
    { n: 'Hand-release push-ups', cat: 'push', r: [8, 12], u: 'reps' },
    { n: 'Mountain climbers', cat: 'core', r: [20, 30], u: 'reps' },
    { n: 'V-ups', cat: 'core', r: [10, 15], u: 'reps' },
    { n: 'Toes to bar / rodillas al pecho colgado', cat: 'core', r: [8, 12], u: 'reps' },
    { n: 'Farmer carry (pesado)', cat: 'core', r: [30, 40], u: 'm' }
  ],

  // 10 fondos: imagen de Unsplash + degradado artístico de respaldo (offline)
  backgrounds: [
    { img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=70', g: 'radial-gradient(at 20% 10%, #1e293b 0, transparent 60%), radial-gradient(at 90% 90%, #365314 0, transparent 55%), #05070d' },
    { img: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1400&q=70', g: 'radial-gradient(at 80% 0%, #164e63 0, transparent 55%), radial-gradient(at 0% 100%, #1e1b4b 0, transparent 60%), #030712' },
    { img: 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=1400&q=70', g: 'radial-gradient(at 50% 0%, #4a044e 0, transparent 55%), radial-gradient(at 100% 100%, #0c4a6e 0, transparent 60%), #09090b' },
    { img: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1400&q=70', g: 'linear-gradient(160deg, #0f172a 0%, #1c1917 50%, #431407 100%)' },
    { img: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=1400&q=70', g: 'radial-gradient(at 10% 90%, #064e3b 0, transparent 55%), radial-gradient(at 90% 10%, #312e81 0, transparent 55%), #020617' },
    { img: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=1400&q=70', g: 'linear-gradient(200deg, #18181b 0%, #1e3a8a 60%, #0b0f19 100%)' },
    { img: 'https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=1400&q=70', g: 'radial-gradient(at 70% 30%, #7c2d12 0, transparent 50%), #0a0a0a' },
    { img: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=1400&q=70', g: 'linear-gradient(180deg, #0c4a6e 0%, #0f172a 55%, #020617 100%)' },
    { img: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1400&q=70', g: 'linear-gradient(180deg, #312e81 0%, #1e1b4b 40%, #0f172a 100%)' },
    { img: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1400&q=70', g: 'radial-gradient(at 50% 100%, #14532d 0, transparent 60%), linear-gradient(180deg, #1f2937, #030712)' }
  ]
};

function rep(n, fn) { return Array.from({ length: n }, (_, i) => fn(i)).flat(); }
