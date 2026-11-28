import type { Metadata } from "next";
import { ListaQuedadas } from "./ListaQuedadas";

export const metadata: Metadata = { title: "Quedadas" };

export default function Pagina() {
  return <ListaQuedadas />;
}
