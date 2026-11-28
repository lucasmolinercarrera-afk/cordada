import { DetalleQuedada } from "./DetalleQuedada";

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalleQuedada id={Number(id)} />;
}
