/* Motor de "Embalse La Aurora": misiones, evaluación y puntaje. Sin interfaz, para poder probarlo aparte. */
(function (g) {
  const n = (x, d = 2) => String(+x.toFixed(d));
  const co = k => (k === 1 ? '' : n(k));
  const pick = (r, a) => a[Math.floor(r() * a.length)];

  const ROLES = [
    { id: 'hid', nombre: 'Hidrología', poder: 'Lectura experta', efecto: 'Descarta dos opciones equivocadas del planteamiento.' },
    { id: 'com', nombre: 'Compuertas', poder: 'Segunda maniobra', efecto: 'Si la decisión falla, permite corregirla una vez.' },
    { id: 'est', nombre: 'Estructuras', poder: 'Refuerzo del muro', efecto: 'Baja el nivel de riesgo 12 puntos.' },
    { id: 'eme', nombre: 'Emergencias', poder: 'Línea directa', efecto: 'Muestra la pista sin perder puntos.' }
  ];

  const M = [
    {
      id: 'riemann', titulo: 'El radar ciego', tema: 'Sumas de Riemann', hora: '18:00', rol: 0, tipo: 'riemann', tol: [0.02, 0.06],
      make: r => ({ a: pick(r, [8, 10, 12]) }), I: [0, 6],
      f: (t, p) => p.a + t * t, ejeY: 'miles de m³/h',
      historia: 'Un rayo dañó el radar. Solo queda un sensor con batería para seis lecturas del caudal que baja de la montaña. El pronóstico de entrada para las próximas seis horas es:',
      tex: p => `q(t)=${p.a}+t^2,\\qquad 0\\le t\\le 6`,
      preg: '¿Qué expresión da el volumen exacto que entrará en esas seis horas?',
      ops: p => [`\\int_0^6 (${p.a}+t^2)\\,dt`, `q(6)-q(0)`, `6\\cdot q(6)`, `q'(6)-q'(0)`],
      orden: 'Elige cuántas lecturas tomar y en qué punto de cada intervalo. El cálculo debe quedar a menos de 2 % del volumen real.',
      unidad: 'miles de m³', ans: p => 6 * p.a + 72,
      pista: 'El caudal crece. Si mides al inicio de cada intervalo te quedas corto; si mides al final, te pasas. Busca un punto donde los dos errores se compensen.',
      sol: p => [`V=\\int_0^6(${p.a}+t^2)\\,dt=\\left[${p.a}t+\\tfrac{t^3}{3}\\right]_0^6=${6 * p.a + 72}`,
        `S_n=\\sum_{i=1}^{n} q(t_i^*)\\,\\Delta t,\\qquad \\Delta t=\\tfrac{6}{n}`],
      bien: 'La sala ya sabe cuánta agua viene. Medir en el punto medio compensa el error por exceso con el error por defecto.',
      mal: 'El volumen quedó mal estimado y la sala reacciona tarde a la primera creciente.'
    },
    {
      id: 'tfc', titulo: 'Abrir compuertas', tema: 'Teorema fundamental del cálculo', hora: '19:30', rol: 1, tipo: 'num', tol: [0.05, 0.15],
      make: r => ({ b: pick(r, [10, 14, 18]), D: pick(r, [8, 12, 16]) }), I: [0, 4],
      f: (t, p) => p.b + 12 * t - 3 * t * t, ejeY: 'miles de m³/h',
      historia: p => `Llega la primera creciente y dura cuatro horas. La compuerta principal evacúa un caudal constante c. Al final de la creciente el embalse debe tener ${p.D} mil m³ menos que ahora.`,
      tex: p => `q(t)=${p.b}+12t-3t^2,\\qquad 0\\le t\\le 4`,
      preg: '¿Cuál es una antiderivada del caudal de entrada?',
      ops: p => [`${p.b}t+6t^2-t^3`, `12-6t`, `${p.b}t+12t^2-3t^3`, `${p.b}+6t^2-t^3`],
      orden: p => `Fija el caudal constante c de la compuerta para que salga todo lo que entra y además ${p.D} mil m³.`,
      unidad: 'miles de m³/h', ans: p => p.b + 8 + p.D / 4,
      pista: 'Balance de cuatro horas: lo que sale es 4c. Lo que entra es F(4) − F(0). Iguala 4c con la entrada más el descenso que te piden.',
      sol: p => [`\\int_0^4 q(t)\\,dt=\\left[${p.b}t+6t^2-t^3\\right]_0^4=${4 * p.b + 32}`,
        `4c=${4 * p.b + 32}+${p.D}\\;\\Rightarrow\\; c=${n(p.b + 8 + p.D / 4)}`],
      bien: 'El agua baja justo lo pedido. La compuerta queda abierta con el caudal correcto.',
      mal: 'La compuerta no compensa la entrada y el embalse termina lejos del nivel pedido.'
    },
    {
      id: 'sust', titulo: 'Las bombas de respaldo', tema: 'Integración por sustitución', hora: '21:00', rol: 2, tipo: 'int',
      make: r => ({ k: pick(r, [1.5, 2, 3, 4]) }), I: [0, 4],
      f: (t, p) => p.k * t * Math.sqrt(t * t + 9), ejeY: 'miles de m³/h',
      historia: 'La quebrada vecina se desborda hacia la casa de máquinas. En cuatro horas, cada bomba de respaldo puede sacar 15 mil m³. Las bombas consumen el combustible que necesita el hospital, así que no conviene encender de más.',
      tex: p => `q(t)=${co(p.k)}\\,t\\sqrt{t^2+9},\\qquad 0\\le t\\le 4`,
      preg: p => 'Con u = t² + 9, ¿cómo queda la integral?',
      ops: p => [`\\frac{${n(p.k)}}{2}\\int_{9}^{25}\\sqrt{u}\\,du`, `\\frac{${n(p.k)}}{2}\\int_{0}^{4}\\sqrt{u}\\,du`, `${n(p.k)}\\int_{9}^{25}\\sqrt{u}\\,du`, `${n(2 * p.k)}\\int_{9}^{25}\\sqrt{u}\\,du`],
      orden: 'Calcula el volumen y decide el número mínimo de bombas que lo evacúa por completo.',
      unidad: 'bombas', ans: p => Math.ceil(p.k * 98 / 3 / 15), exacto: p => p.k * 98 / 3,
      pista: 'Si u = t² + 9, entonces du = 2t dt y los límites pasan a ser u(0) = 9 y u(4) = 25. Al final divide entre 15 y redondea hacia arriba: media bomba no existe.',
      sol: p => [`\\frac{${n(p.k)}}{2}\\int_9^{25}u^{1/2}\\,du=\\frac{${n(p.k)}}{3}\\left[u^{3/2}\\right]_9^{25}=\\frac{${n(p.k)}}{3}(125-27)=${n(p.k * 98 / 3)}`,
        `\\frac{${n(p.k * 98 / 3)}}{15}=${n(p.k * 98 / 45)}\\;\\Rightarrow\\;${Math.ceil(p.k * 98 / 45)}\\text{ bombas}`],
      bien: 'La casa de máquinas queda seca y el hospital conserva su combustible.',
      mal: 'El número de bombas no corresponde al volumen: o el agua entra a la casa de máquinas o el hospital se queda sin combustible.'
    },
    {
      id: 'partes', titulo: 'Agua turbia', tema: 'Integración por partes', hora: '22:30', rol: 3, tipo: 'num', tol: [0.05, 0.15],
      make: r => ({ A: pick(r, [10, 20, 30]) }), I: [0, 4],
      f: (t, p) => p.A * t * Math.exp(-t / 2), ejeY: 'toneladas/h',
      historia: 'Un derrumbe arroja sedimentos al embalse. Primero llegan muchos y luego el flujo se va apagando. La planta de agua potable debe aplicar una tonelada de coagulante por cada tonelada de sedimento.',
      tex: p => `s(t)=${p.A}\\,t\\,e^{-t/2},\\qquad 0\\le t\\le 4`,
      preg: 'Con u = t y dv = e^(−t/2) dt, ¿cuál es una antiderivada de t·e^(−t/2)?',
      ops: () => [`-2t\\,e^{-t/2}-4e^{-t/2}`, `-2t\\,e^{-t/2}+4e^{-t/2}`, `\\tfrac{t^2}{2}\\,e^{-t/2}`, `-\\tfrac12 t\\,e^{-t/2}-\\tfrac14 e^{-t/2}`],
      orden: 'Pide las toneladas de coagulante para las cuatro horas.',
      unidad: 'toneladas', ans: p => p.A * (4 - 12 * Math.exp(-2)),
      pista: 'v = −2e^(−t/2). Aplica uv − ∫v du y evalúa entre 0 y 4. En t = 0 el resultado no es cero. Puedes escribir la cuenta tal cual, por ejemplo 5*(4-exp(-2)).',
      sol: p => [`\\int t e^{-t/2}dt=-2te^{-t/2}+2\\int e^{-t/2}dt=-2te^{-t/2}-4e^{-t/2}+C`,
        `${p.A}\\left[-2te^{-t/2}-4e^{-t/2}\\right]_0^4=${p.A}\\,(4-12e^{-2})\\approx ${n(p.A * (4 - 12 * Math.exp(-2)))}`],
      bien: 'El pueblo sigue recibiendo agua potable durante la tormenta.',
      mal: 'La dosis no corresponde al sedimento y hay que cerrar la planta de agua por unas horas.'
    },
    {
      id: 'area', titulo: 'Luz para el hospital', tema: 'Área entre curvas', hora: '00:00', rol: 0, tipo: 'num', tol: [0.05, 0.15],
      make: r => ({ k: pick(r, [1, 1.5, 2]) }), I: [0, 6],
      f: (t, p) => 6 * t - t * t, g: (t, p) => p.k * t, ejeY: 'MW',
      historia: 'Se cae la red eléctrica. La turbina de emergencia genera g(t) y el hospital consume d(t). Mientras la generación supere al consumo, la energía sobrante se guarda en baterías para la madrugada.',
      tex: p => `g(t)=6t-t^2,\\qquad d(t)=${co(p.k)}t`,
      preg: '¿Qué integral mide la energía sobrante?',
      ops: p => { const L = n(6 - p.k), d = co(p.k) + 't'; return [`\\int_0^{${L}}\\left[(6t-t^2)-${d}\\right]dt`, `\\int_0^{6}\\left[(6t-t^2)-${d}\\right]dt`, `\\int_0^{${L}}\\left[${d}-(6t-t^2)\\right]dt`, `\\int_0^{${L}}(6t-t^2)\\,dt`]; },
      orden: 'Reserva la capacidad de baterías para guardar todo el sobrante.',
      unidad: 'MWh', ans: p => (6 - p.k) ** 3 / 6,
      pista: 'Primero halla dónde se cruzan las curvas: 6t − t² = d(t). Después de ese cruce ya no hay sobrante. Integra la curva de arriba menos la de abajo.',
      sol: p => { const L = 6 - p.k; return [`6t-t^2=${co(p.k)}t\\;\\Rightarrow\\;t=0,\\;t=${n(L)}`, `\\int_0^{${n(L)}}(${n(L)}t-t^2)\\,dt=\\left[\\tfrac{${n(L)}t^2}{2}-\\tfrac{t^3}{3}\\right]_0^{${n(L)}}\\approx ${n(L ** 3 / 6)}`]; },
      bien: 'El hospital pasa la madrugada con energía propia.',
      mal: 'Las baterías no corresponden al sobrante y el hospital debe racionar energía.'
    },
    {
      id: 'parciales', titulo: 'La grieta', tema: 'Fracciones parciales', hora: '01:30', rol: 1, tipo: 'num', tol: [0.05, 0.15],
      make: r => ({ A: pick(r, [80, 100, 120]) }), I: [0, 3],
      f: (t, p) => p.A / ((t + 1) * (t + 3)), ejeY: 'm³/h',
      historia: 'El muro muestra una filtración que se va sellando sola. Hay que inyectar un volumen de resina igual al agua que alcance a filtrarse en tres horas.',
      tex: p => `r(t)=\\frac{${p.A}}{(t+1)(t+3)},\\qquad 0\\le t\\le 3`,
      preg: '¿Cuál es la descomposición en fracciones parciales?',
      ops: p => [`${p.A / 2}\\left(\\frac{1}{t+1}-\\frac{1}{t+3}\\right)`, `${p.A / 2}\\left(\\frac{1}{t+1}+\\frac{1}{t+3}\\right)`, `${p.A}\\left(\\frac{1}{t+1}-\\frac{1}{t+3}\\right)`, `${p.A / 2}\\left(\\frac{1}{t+3}-\\frac{1}{t+1}\\right)`],
      orden: 'Pide el volumen de resina para las tres horas.',
      unidad: 'm³', ans: p => p.A / 2 * Math.log(2),
      pista: 'Cada fracción da un logaritmo: ln|t + 1| y ln|t + 3|. Evalúa en 3 y en 0 y usa que ln a − ln b = ln(a/b).',
      sol: p => [`\\int_0^3 r(t)\\,dt=${p.A / 2}\\left[\\ln\\frac{t+1}{t+3}\\right]_0^3`, `=${p.A / 2}\\left(\\ln\\tfrac{4}{6}-\\ln\\tfrac{1}{3}\\right)=${p.A / 2}\\ln 2\\approx ${n(p.A / 2 * Math.log(2))}`],
      bien: 'La resina llena la grieta y el muro deja de filtrar.',
      mal: 'La inyección no coincide con la filtración y la grieta queda activa.'
    },
    {
      id: 'volumen', titulo: 'El tapón', tema: 'Volumen de un sólido de revolución', hora: '03:00', rol: 2, tipo: 'num', tol: [0.05, 0.15],
      make: r => ({ r: pick(r, [1, 2, 3]) }), I: [0, 4],
      f: (t, p) => Math.sqrt(t) + p.r, ejeY: 'radio (m)', ejeX: 'x (m)',
      historia: 'Una galería de drenaje cedió y hay que cerrarla con un tapón de concreto. La pieza tiene la forma que resulta de girar este perfil alrededor del eje x:',
      tex: p => `y=\\sqrt{x}+${p.r},\\qquad 0\\le x\\le 4`,
      preg: '¿Qué integral da el volumen del tapón por el método de discos?',
      ops: p => [`\\pi\\int_0^4(\\sqrt{x}+${p.r})^2\\,dx`, `\\pi\\int_0^4(x+${p.r * p.r})\\,dx`, `\\pi\\int_0^4(\\sqrt{x}+${p.r})\\,dx`, `2\\pi\\int_0^4x(\\sqrt{x}+${p.r})\\,dx`],
      orden: 'Pide los metros cúbicos de concreto.',
      unidad: 'm³', ans: p => Math.PI * (8 + 32 * p.r / 3 + 4 * p.r * p.r),
      pista: p => 'Desarrolla el cuadrado completo: (√x + r)² = x + 2r√x + r². El término del medio es el que más se olvida.',
      sol: p => [`V=\\pi\\int_0^4\\left(x+${2 * p.r}\\sqrt{x}+${p.r * p.r}\\right)dx=\\pi\\left[\\tfrac{x^2}{2}+\\tfrac{${4 * p.r}}{3}x^{3/2}+${co(p.r * p.r)}x\\right]_0^4`,
        `V=\\pi\\left(8+\\tfrac{${32 * p.r}}{3}+${4 * p.r * p.r}\\right)\\approx ${n(Math.PI * (8 + 32 * p.r / 3 + 4 * p.r * p.r))}`],
      bien: 'El concreto alcanza justo y la galería queda sellada.',
      mal: 'El pedido de concreto no corresponde al volumen del tapón y la galería sigue abierta.'
    },
    {
      id: 'limite', titulo: 'La sirena', tema: 'Integral con límite variable', hora: '04:30', rol: 3, tipo: 'hora',
      make: r => pick(r, [{ b: 4, R: 45, T: 5 }, { b: 3, R: 40, T: 5 }, { b: 2, R: 48, T: 6 }, { b: 5, R: 36, T: 4 }]), I: [0, 7],
      f: (t, p) => 2 * t + p.b, ejeY: 'miles de m³/h',
      historia: p => `Llega la creciente más grande. Con todas las compuertas abiertas todavía entra más de lo que sale, y al embalse solo le caben ${p.R} mil m³ más. Evacuar el pueblo toma dos horas.`,
      tex: p => `q(t)=2t+${p.b}\\quad\\text{(entrada neta)}`,
      preg: 'Si T es la hora en que el embalse se llena, ¿qué ecuación cumple T?',
      ops: p => [`T^2+${p.b}T=${p.R}`, `2T+${p.b}=${p.R}`, `T^2+${p.b}=${p.R}`, `(2T+${p.b})\\,T=${p.R}`],
      orden: 'Decide a qué hora, contada desde ahora, suena la sirena. Debe ser lo más tarde posible sin poner a nadie en riesgo.',
      unidad: 'horas desde ahora', ans: p => p.T - 2,
      pista: 'Resuelve la ecuación cuadrática y quédate con la raíz positiva. Esa es la hora del desborde, no la de la sirena: faltan las dos horas de evacuación.',
      sol: p => [`\\int_0^T(2t+${p.b})\\,dt=T^2+${p.b}T=${p.R}\\;\\Rightarrow\\;T=${p.T}`, `t_{\\text{sirena}}=${p.T}-2=${p.T - 2}`],
      bien: 'El pueblo evacúa a tiempo. Cuando el agua corona el muro, no queda nadie abajo.',
      mal: 'La sirena no sonó a la hora correcta: o el pueblo sale sin necesidad en plena tormenta o no alcanza a salir.'
    }
  ];

  const riemann = (m, p, k, regla) => {
    const [a, b] = m.I, h = (b - a) / k, d = { izq: 0, med: .5, der: 1 }[regla]; let s = 0;
    for (let i = 0; i < k; i++) s += m.f(a + (i + d) * h, p) * h; return s;
  };
  // 'perf' | 'parcial' | 'fallo'
  const juzgar = (m, p, x) => {
    const A = m.ans(p); if (!isFinite(x)) return 'fallo';
    if (m.tipo === 'int') return x === A ? 'perf' : x === A + 1 ? 'parcial' : 'fallo';
    if (m.tipo === 'hora') return x <= A + .02 && x >= A - .25 ? 'perf' : x <= A + .25 && x >= A - .75 ? 'parcial' : 'fallo';
    const e = Math.abs(x - A) / Math.abs(A) - 1e-9; return e <= m.tol[0] ? 'perf' : e <= m.tol[1] ? 'parcial' : 'fallo';
  };
  const PTS = { plan: 100, perf: 200, parcial: 100, fallo: 0, rapido: 50, racha: 25, pista: -40, segundos: 180, meta: 1500 };
  const RIESGO = { inicio: 70, plan: 3, perf: -3, parcial: 5, fallo: 13, refuerzo: -12, tope: 100 };
  // o: {plan:bool, res, seg, pista:bool, racha:bool}
  const puntuar = o => Math.max(0, (o.plan ? PTS.plan : 0) + PTS[o.res] + (o.plan && o.res === 'perf' && o.seg <= PTS.segundos ? PTS.rapido : 0) + (o.plan && o.res === 'perf' && o.racha ? PTS.racha : 0) + (o.pista ? PTS.pista : 0));
  const riesgo = o => (o.plan ? 0 : RIESGO.plan) + RIESGO[o.res];
  const rango = (pts, nivel) => nivel >= RIESGO.tope ? 'El muro cedió' : pts < PTS.meta ? 'Turno en revisión' : pts < 2100 ? 'Operadores de turno' : pts < 2600 ? 'Ingenieros jefe' : 'Guardianes de La Aurora';

  // Calculadora: + - * / ^ ( ) sqrt raiz exp ln sen sin cos pi e, coma o punto decimal, producto implícito
  const calc = s => {
    const T = String(s).toLowerCase().replace(/,/g, '.').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').match(/\d*\.?\d+|[a-z]+|\S/g) || [];
    let i = 0; const F = { sqrt: Math.sqrt, raiz: Math.sqrt, exp: Math.exp, ln: Math.log, log: Math.log10, sen: Math.sin, sin: Math.sin, cos: Math.cos }, C = { pi: Math.PI, e: Math.E };
    const sum = () => { let v = mul(); while (T[i] === '+' || T[i] === '-') v = T[i++] === '+' ? v + mul() : v - mul(); return v; };
    const mul = () => { let v = neg(); for (;;) { if (T[i] === '*') { i++; v *= neg(); } else if (T[i] === '/') { i++; v /= neg(); } else if (T[i] && /^[a-z(]/.test(T[i])) v *= pow(); else return v; } };
    const neg = () => T[i] === '-' ? (i++, -neg()) : T[i] === '+' ? (i++, neg()) : pow();
    const pow = () => { const v = atom(); return T[i] === '^' ? (i++, v ** neg()) : v; };
    const atom = () => {
      const t = T[i++]; if (t === undefined) throw 0;
      if (/^[\d.]/.test(t)) { const v = +t; if (isNaN(v)) throw 0; return v; }
      if (t === '(') { const v = sum(); if (T[i++] !== ')') throw 0; return v; }
      if (Object.hasOwn(C, t)) return C[t];
      if (Object.hasOwn(F, t)) return F[t](atom()); throw 0;
    };
    try { const v = sum(); return i === T.length && isFinite(v) ? v : NaN; } catch { return NaN; }
  };
  const val = (x, p) => typeof x === 'function' ? x(p) : x;
  g.Motor = { ROLES, M, riemann, juzgar, puntuar, riesgo, rango, calc, val, PTS, RIESGO, n };
})(typeof window === 'undefined' ? globalThis : window);
