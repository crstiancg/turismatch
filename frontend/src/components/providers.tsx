"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { ProveedorApp } from "@/components/app/contexto";
import type { Idioma } from "@/i18n/config";
import type { Diccionario } from "@/i18n/diccionarios";
import { renovarSesion } from "@/lib/api/cliente";
import { recordarQueConoce } from "@/lib/portada";
import { useSesion } from "@/lib/sesion/almacen";

let queryClientNavegador: QueryClient | undefined;

function obtenerQueryClient() {
  const crear = () =>
    new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } });
  // En el servidor, uno por render (no se comparte caché entre usuarios); en el navegador, uno solo.
  if (typeof window === "undefined") return crear();
  queryClientNavegador ??= crear();
  return queryClientNavegador;
}

/**
 * Al abrir la app se intenta recuperar la sesión con la cookie; al cerrarla se borra la caché.
 * Con sesión, el navegador queda marcado como "ya conoce turismomach": la próxima vez entra directo al inicio, sin la portada.
 */
function CicloDeSesion({ queryClient }: { queryClient: QueryClient }) {
  const estado = useSesion((s) => s.estado);
  useEffect(() => {
    void renovarSesion();
  }, []);
  useEffect(() => {
    if (estado === "autenticado") recordarQueConoce();
  }, [estado]);
  const anterior = useRef(estado);
  useEffect(() => {
    const habiaSesion = anterior.current === "autenticado";
    anterior.current = estado;
    // Solo al perder una sesión (cerrarla o que venza): al entrar como visitante no hay nada ajeno que borrar.
    // `resetQueries` y no `removeQueries`: las consultas que están en pantalla se vuelven a pedir; si se borraran en
    // pleno vuelo, su componente quedaría esperando para siempre.
    if (estado === "anonimo" && habiaSesion) void queryClient.resetQueries({ predicate: (q) => q.queryKey[0] !== "publico" });
  }, [estado, queryClient]);
  return null;
}

export function Providers({ idioma, comun, children }: { idioma: Idioma; comun: Diccionario["comun"]; children: ReactNode }) {
  const queryClient = obtenerQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <ProveedorApp idioma={idioma} comun={comun}>
        <CicloDeSesion queryClient={queryClient} />
        {children}
      </ProveedorApp>
      <Toaster position="top-center" richColors />
    </QueryClientProvider>
  );
}
