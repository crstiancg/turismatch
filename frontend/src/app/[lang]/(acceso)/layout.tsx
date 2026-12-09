/**
 * Acceso (ingresar, crear cuenta, recuperar, bienvenida): fuera del marco de la app, sin barra ni pestañas.
 * Lleva `data-portada` porque es la continuación de la portada: va siempre en oscuro, con el morado de la marca
 * (ver globals.css).
 */
export default function LayoutAcceso({ children }: LayoutProps<"/[lang]">) {
  return (
    <div data-portada className="flex min-h-dvh flex-col bg-fondo text-tinta">
      {children}
    </div>
  );
}
