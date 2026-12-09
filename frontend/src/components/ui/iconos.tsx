import type { ReactNode, SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Íconos propios de turismomach: cuadrícula de 24, trazo de 1.75 con puntas redondas y, para lo activo,
 * una versión rellena con los detalles calados (la puerta de la casa, la cordillera del pin, el corte del boleto).
 * Llevan detalles andinos donde suma: el anfitrión es un chullo y los lugares tienen cordillera.
 * Al activarse hacen un pequeño "pop" (respeta prefers-reduced-motion por la regla global).
 */
export type NombreIcono = "inicio" | "explorar" | "lugares" | "mensajes" | "avisos" | "planes" | "anfitrion" | "crear" | "buscar" | "admin" | "perfil" | "sol" | "luna" | "auto" | "ajustes"
  // De viaje: reemplazan a los genéricos donde el ícono cuenta algo de la salida.
  | "fecha" | "nuevaSalida" | "altitud" | "duracion" | "nuevaFoto" | "grupo";

type Dibujo = (lleno: boolean) => ReactNode;

/**
 * Figura con detalles calados: vacía, se dibuja el contorno y los `trazos`; llena, se rellena y se le recortan
 * los `huecos` (evenodd, sin trazo, para que el borde no los tape) y el contorno se dibuja aparte.
 */
function calada(forma: string, huecos: string, trazos?: string): Dibujo {
  return function dibujar(lleno) {
    return lleno ? (
      <>
        <path fillRule="evenodd" fill="currentColor" stroke="none" d={forma + huecos} />
        <path d={forma} />
      </>
    ) : (
      <>
        <path d={forma} />
        {trazos && <path d={trazos} />}
      </>
    );
  };
}

const relleno = (lleno: boolean) => (lleno ? "currentColor" : "none");
const circulo = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

const DIBUJOS: Record<NombreIcono, Dibujo> = {
  // Casa de techo a dos aguas con puerta en arco.
  inicio: calada(
    "M4 10.3 12 3.9l8 6.4V19a1.75 1.75 0 0 1-1.75 1.75H5.75A1.75 1.75 0 0 1 4 19Z",
    "M10.6 20.75V16.6a1.4 1.4 0 0 1 2.8 0v4.15Z",
    "M10 20.75V16.2a2 2 0 0 1 4 0v4.55",
  ),
  // Brújula con aguja en rombo.
  explorar: calada(circulo(12, 12, 8.75), "M14.9 9.1l-1.75 4.05-4.05 1.75 1.75-4.05Z", "M15.4 8.6l-1.9 4.9-4.9 1.9 1.9-4.9Z"),
  // Pin con la cordillera adentro.
  lugares: calada(
    "M12 21.25s-7-5.85-7-11.5a7 7 0 0 1 14 0c0 5.65-7 11.5-7 11.5Z",
    "M8.6 12.5l2.4-3.45 1.6 2.15 1.05-1.3 1.85 2.6Z",
    "m8.4 12.6 2.6-3.7 1.6 2.15 1.05-1.3 2 2.85Z",
  ),
  // Burbuja de conversación; llena, muestra los tres puntos de "escribiendo".
  mensajes: calada(
    "M12 3.75c4.85 0 8.25 3.3 8.25 7.6s-3.4 7.6-8.25 7.6c-.95 0-1.86-.13-2.7-.36L4.75 20.3l1.2-3.75C4.55 15.2 3.75 13.35 3.75 11.35c0-4.3 3.4-7.6 8.25-7.6Z",
    circulo(8.5, 11.35, 1.1) + circulo(12, 11.35, 1.1) + circulo(15.5, 11.35, 1.1),
  ),
  avisos: (lleno) => (
    <>
      <path fill={relleno(lleno)} d="M6.25 16.25V11a5.75 5.75 0 0 1 11.5 0v5.25l1.5 1.75H4.75Z" />
      <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  // Boleto con muescas y línea de corte.
  planes: calada(
    "M3.75 7.25a1.5 1.5 0 0 1 1.5-1.5h13.5a1.5 1.5 0 0 1 1.5 1.5V9.6a2.4 2.4 0 0 0 0 4.8v2.35a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5V14.4a2.4 2.4 0 0 0 0-4.8Z",
    "M14 7.6h1.2v1.7H14ZM14 11.15h1.2v1.7H14ZM14 14.7h1.2v1.7H14Z",
    "M14.6 7.6v1.4M14.6 11.3v1.4M14.6 15v1.4",
  ),
  // Chullo: el gorro andino con pompón, franja en zigzag y orejeras con borlas. Es "el anfitrión".
  anfitrion: (lleno) => (
    <>
      <path fill={relleno(lleno)} d={circulo(12, 3.9, 1.25)} />
      <path fill={relleno(lleno)} d="M5.5 13.6V12a6.5 6.5 0 0 1 13 0v1.6Z" />
      <path fill={relleno(lleno)} d="M5.5 13.6v3.1l1.75 1.6L9 16.7v-3.1ZM15 13.6v3.1l1.75 1.6 1.75-1.6v-3.1Z" />
      <path d="M7.25 18.3v2.2M16.75 18.3v2.2" />
      <path className={lleno ? "stroke-fondo" : undefined} strokeWidth={1.5} d="m7 11 1.25-1.25L9.5 11l1.25-1.25L12 11l1.25-1.25L14.5 11l1.25-1.25L17 11" />
    </>
  ),
  crear: calada(
    "M7.25 3.75h9.5a3.5 3.5 0 0 1 3.5 3.5v9.5a3.5 3.5 0 0 1-3.5 3.5h-9.5a3.5 3.5 0 0 1-3.5-3.5v-9.5a3.5 3.5 0 0 1 3.5-3.5Z",
    "M11.1 7.6h1.8v3.5h3.5v1.8h-3.5v3.5h-1.8v-3.5H7.6v-1.8h3.5Z",
    "M12 8.25v7.5M8.25 12h7.5",
  ),
  buscar: () => <path d="M10.75 4.25a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13ZM15.6 15.6l4.4 4.4" />,
  admin: (lleno) => (
    <>
      <path fill={relleno(lleno)} d="M12 3.25 19.25 6v5.4c0 4.6-3.1 8.1-7.25 9.35C7.85 19.5 4.75 16 4.75 11.4V6Z" />
      <path className={lleno ? "stroke-fondo" : undefined} d="m9 12 2.1 2.1 3.9-4.1" />
    </>
  ),
  sol: (lleno) => (
    <>
      <path fill={relleno(lleno)} d={circulo(12, 12, 3.9)} />
      <path d="M12 3v1.75M12 19.25V21M3 12h1.75M19.25 12H21M5.64 5.64l1.24 1.24M17.12 17.12l1.24 1.24M5.64 18.36l1.24-1.24M17.12 6.88l1.24-1.24" />
    </>
  ),
  luna: (lleno) => <path fill={relleno(lleno)} d="M19.75 14.6A7.9 7.9 0 0 1 9.4 4.25a7.9 7.9 0 1 0 10.35 10.35Z" />,
  // Automático: mitad clara y mitad oscura.
  auto: () => (
    <>
      <path d={circulo(12, 12, 8.25)} />
      <path fill="currentColor" stroke="none" d="M12 3.75a8.25 8.25 0 0 1 0 16.5Z" />
    </>
  ),
  // Configuración: tres reguladores; activo, las perillas se rellenan.
  ajustes: (lleno) => (
    <>
      <path d="M4 7h3M11.5 7H20M4 12h8.5M17 12h3M4 17h2M10.5 17H20" />
      <path fill={relleno(lleno)} d={circulo(9.25, 7, 2.25) + circulo(14.75, 12, 2.25) + circulo(8.25, 17, 2.25)} />
    </>
  ),
  // La hoja del calendario con el sol saliendo: el día de la salida.
  fecha: (lleno) => (
    <>
      <path fill={relleno(lleno)} d="M6.25 5.25h11.5a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5H6.25a2.5 2.5 0 0 1-2.5-2.5v-10a2.5 2.5 0 0 1 2.5-2.5Z" />
      <path className={lleno ? "stroke-fondo" : undefined} d="M3.75 10h16.5M7.75 17.25h8.5M9.4 17.25a2.6 2.6 0 0 1 5.2 0M12 12.6v.4M8.75 13.9l.3.3M15.25 13.9l-.3.3" />
      <path d="M8.5 3.5v3.25M15.5 3.5v3.25" />
    </>
  ),
  // Calendario con un "+": armar una salida.
  nuevaSalida: () => (
    <>
      <path d="M6.25 5.25h11.5a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5H6.25a2.5 2.5 0 0 1-2.5-2.5v-10a2.5 2.5 0 0 1 2.5-2.5ZM3.75 10h16.5M8.5 3.5v3.25M15.5 3.5v3.25" />
      <path d="M12 12.6v5M9.5 15.1h5" />
    </>
  ),
  // Un apu nevado con el sol al lado: la altitud.
  altitud: (lleno) => (
    <>
      <path fill={relleno(lleno)} d="M2.75 19.25 9 8.5l3.2 5.2 2.3-3.7 6.75 9.25Z" />
      <path className={lleno ? "stroke-fondo" : undefined} d="m7.2 11.6.9.7.9-.8.9.8 1-.7" />
      <path fill={relleno(lleno)} d={circulo(18, 5.25, 1.6)} />
    </>
  ),
  // Un sol con reloj adentro: cuánto dura (de día).
  duracion: () => (
    <>
      <path d={circulo(12, 12, 5.5)} />
      <path d="M12 9.25V12l1.9 1.4" />
      <path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.64 5.64l1.06 1.06M17.3 17.3l1.06 1.06M5.64 18.36l1.06-1.06M17.3 6.7l1.06-1.06" />
    </>
  ),
  // Un marco con cerro y sol, y un "+": subir fotos.
  nuevaFoto: () => (
    <>
      <path d="M13 4.75H6.25a2.5 2.5 0 0 0-2.5 2.5v9.5a2.5 2.5 0 0 0 2.5 2.5h11.5a2.5 2.5 0 0 0 2.5-2.5V11" />
      <path d="m4 16.4 4.25-4.4 3.75 3.75 2.25-2.25 5.6 5.3" />
      <path d={circulo(9, 8.6, 1.35)} />
      <path d="M18.25 2.75v6M15.25 5.75h6" />
    </>
  ),
  // Dos personas: la que va y la que se suma.
  grupo: (lleno) => (
    <>
      <path fill={relleno(lleno)} d={circulo(9.25, 8.5, 3.25)} />
      <path fill={relleno(lleno)} d="M3.25 19.75c.5-3.6 3-5.75 6-5.75s5.5 2.15 6 5.75Z" />
      <path d="M15 5.55a3.1 3.1 0 1 1 .9 5.95M17.4 14.2c1.95.5 3.2 2.4 3.5 5.3" />
    </>
  ),
  perfil: (lleno) => (
    <>
      <path fill={relleno(lleno)} d={circulo(12, 8.25, 3.75)} />
      <path fill={relleno(lleno)} d="M5 20.75c.7-3.6 3.6-5.6 7-5.6s6.3 2 7 5.6Z" />
    </>
  ),
};

export function Icono({
  nombre,
  activo = false,
  className,
  ...props
}: { nombre: NombreIcono; activo?: boolean } & Omit<SVGProps<SVGSVGElement>, "children">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      // La clave cambia con el estado: así la animación "pop" se reproduce cada vez que se activa.
      key={activo ? "activo" : "inactivo"}
      className={cn("size-6 shrink-0", activo && "animate-pop", className)}
      {...props}
    >
      {DIBUJOS[nombre](activo)}
    </svg>
  );
}
