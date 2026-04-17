import { Badge } from './Badge';

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <Badge variant="danger">Sin stock</Badge>;
  if (stock <= 5) return <Badge variant="warning">Últimas {stock} unidades</Badge>;
  return <Badge variant="success">En stock</Badge>;
}
