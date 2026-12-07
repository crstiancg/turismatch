export const clavesChat = {
  todo: ["chat"] as const,
  bandeja: ["chat", "bandeja"] as const,
  noLeidos: ["chat", "no-leidos"] as const,
  mensajes: (conversacionId: string) => ["chat", "mensajes", conversacionId] as const,
};
