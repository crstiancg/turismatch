import { Boton } from "./boton";

export function Paginacion({ pagina, totalPaginas, alCambiar, anterior, siguiente }: { pagina: number; totalPaginas: number; alCambiar: (p: number) => void; anterior: string; siguiente: string }) {
  if (totalPaginas <= 1) return null;
  return (
    <nav className="mt-8 flex items-center justify-center gap-3">
      <Boton variante="secundario" tamano="sm" disabled={pagina === 0} onClick={() => alCambiar(pagina - 1)}>
        {anterior}
      </Boton>
      <span className="text-sm text-tinta-suave tabular-nums">
        {pagina + 1} / {totalPaginas}
      </span>
      <Boton variante="secundario" tamano="sm" disabled={pagina + 1 >= totalPaginas} onClick={() => alCambiar(pagina + 1)}>
        {siguiente}
      </Boton>
    </nav>
  );
}
