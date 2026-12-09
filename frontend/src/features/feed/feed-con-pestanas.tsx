"use client";

import { Pestanas } from "@/components/ui/pestanas";
import type { Diccionario } from "@/i18n/diccionarios";
import { useFiltrosUrl } from "@/lib/use-filtros-url";
import { Feed } from "./feed";
import type { ModoFeed } from "./use-feed";

/**
 * «Para ti · Siguiendo» arriba del inicio, como en TikTok. La pestaña va en la URL (`?ver=siguiendo`): sobrevive al
 * "atrás" y se puede compartir.
 */
export function FeedConPestanas({ textos }: { textos: Diccionario["feed"] }) {
  const filtros = useFiltrosUrl();
  const modo: ModoFeed = filtros.leer("ver") === "siguiendo" ? "siguiendo" : "para-ti";
  return (
    <>
      <Pestanas<ModoFeed>
        etiqueta={textos.pestanas.etiqueta}
        idPanel="feed-panel"
        valor={modo}
        alCambiar={(v) => filtros.cambiar({ ver: v === "siguiendo" ? v : null })}
        opciones={[
          { valor: "para-ti", texto: textos.pestanas.paraTi },
          { valor: "siguiendo", texto: textos.pestanas.siguiendo },
        ]}
        className="mb-0 justify-center gap-6 text-base"
      />
      <div id="feed-panel" role="tabpanel" aria-label={modo === "siguiendo" ? textos.pestanas.siguiendo : textos.pestanas.paraTi}>
        <Feed key={modo} modo={modo} textos={textos} />
      </div>
    </>
  );
}
