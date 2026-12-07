"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Esquemas } from "@/lib/api/cliente";
import { confirmar, datos } from "@/lib/api/errores";
import { useSesion } from "@/lib/sesion/almacen";

export function useIngresar() {
  const abrir = useSesion((s) => s.abrir);
  return useMutation({
    mutationFn: async (body: Esquemas["LoginRequest"]) => datos(await api.POST("/api/auth/login", { body })),
    onSuccess: abrir,
  });
}

export function useRegistrarse() {
  const abrir = useSesion((s) => s.abrir);
  return useMutation({
    mutationFn: async (body: Esquemas["RegistroRequest"]) => datos(await api.POST("/api/auth/registro", { body })),
    onSuccess: abrir,
  });
}

export function useSalir() {
  const qc = useQueryClient();
  const quedarAnonimo = useSesion((s) => s.quedarAnonimo);
  return useMutation({
    mutationFn: async () => confirmar(await api.POST("/api/auth/logout")),
    // Aunque falle la red, en este dispositivo se cierra igual.
    onSettled: () => {
      quedarAnonimo();
      qc.clear();
    },
  });
}

export function usePedirRestablecer() {
  return useMutation({
    mutationFn: async (body: Esquemas["OlvidoPasswordRequest"]) => confirmar(await api.POST("/api/auth/password/olvido", { body })),
  });
}

export function useRestablecer() {
  return useMutation({
    mutationFn: async (body: Esquemas["RestablecerPasswordRequest"]) => confirmar(await api.POST("/api/auth/password/restablecer", { body })),
  });
}
