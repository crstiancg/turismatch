"use client";

/** Los colores de la marca (violeta, inti, chicha, lago), un rosa de fiesta y blanco. */
const COLORES = ["#8a3ffc", "#ffc53d", "#7d45b8", "#3348ff", "#ff4d8d", "#ffffff"];

type Disparo = { x: number; y: number; desde: number; hasta: number; fuerzaMin: number; fuerzaMax: number; cuantos: number; retraso: number };

function papel(capa: HTMLElement, i: number, d: Disparo, alto: number) {
  const el = document.createElement("span");
  const rombo = i % 3 !== 0;
  const lado = 8 + Math.random() * 7;
  el.style.cssText = [
    "position:absolute",
    `left:${d.x}px`,
    `top:${d.y}px`,
    `width:${rombo ? lado : lado * 0.45}px`,
    `height:${rombo ? lado : lado * 1.7}px`,
    `background:${COLORES[i % COLORES.length]}`,
    "border-radius:2px",
  ].join(";");
  capa.append(el);

  const angulo = ((d.desde + Math.random() * (d.hasta - d.desde)) * Math.PI) / 180;
  const fuerza = d.fuerzaMin + Math.random() * (d.fuerzaMax - d.fuerzaMin);
  const dx = Math.cos(angulo) * fuerza;
  const dy = Math.sin(angulo) * fuerza;
  // La "gravedad": después de subir, cae bastante más abajo de donde salió.
  const caida = alto * (0.45 + Math.random() * 0.35);
  const giro = (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720);
  const vaiven = (Math.random() - 0.5) * 120;
  return el.animate(
    [
      { transform: "translate(-50%, -50%) rotate(45deg) scale(0.5)", opacity: 1 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${45 + giro / 3}deg) scale(1)`, opacity: 1, offset: 0.3 },
      { transform: `translate(calc(-50% + ${dx + vaiven}px), calc(-50% + ${dy + caida * 0.6}px)) rotate(${45 + (giro * 2) / 3}deg) scale(1)`, opacity: 1, offset: 0.7 },
      { transform: `translate(calc(-50% + ${dx + vaiven * 1.5}px), calc(-50% + ${dy + caida}px)) rotate(${45 + giro}deg) scale(0.9)`, opacity: 0 },
    ],
    { duration: 2200 + Math.random() * 900, easing: "cubic-bezier(0.15, 0.6, 0.35, 1)", delay: d.retraso + Math.random() * 120, fill: "both" },
  );
}

/**
 * Lluvia de papelitos para festejar: dos cañones desde las esquinas de abajo de la pantalla y un estallido desde
 * `origen` (el aviso de "publicada"). Rombos y tiras como de tejido, en los colores de la marca. Usa la Web Animations
 * API y se borra sola. Con `prefers-reduced-motion` no hace nada.
 */
export function lanzarFestejo(origen: HTMLElement | null) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ancho = window.innerWidth;
  const alto = window.innerHeight;
  const capa = document.createElement("div");
  capa.setAttribute("aria-hidden", "true");
  capa.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:100;overflow:hidden";
  document.body.append(capa);

  const fuerte = { fuerzaMin: alto * 0.55, fuerzaMax: alto * 1.05 };
  const disparos: Disparo[] = [
    { x: 0, y: alto, desde: -78, hasta: -48, ...fuerte, cuantos: ancho < 640 ? 26 : 40, retraso: 0 },
    { x: ancho, y: alto, desde: -132, hasta: -102, ...fuerte, cuantos: ancho < 640 ? 26 : 40, retraso: 80 },
  ];
  if (origen) {
    const r = origen.getBoundingClientRect();
    disparos.push({ x: r.left + r.width / 2, y: r.top + 24, desde: -165, hasta: -15, fuerzaMin: 120, fuerzaMax: 320, cuantos: 30, retraso: 180 });
  }

  let i = 0;
  const animaciones = disparos.flatMap((d) => Array.from({ length: d.cuantos }, () => papel(capa, i++, d, alto)));
  void Promise.allSettled(animaciones.map((a) => a.finished)).then(() => capa.remove());
}
