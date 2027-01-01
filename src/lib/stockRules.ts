export interface StockMovement {
  id: string;
  at: string;
  type: "creation" | "reservation" | "liberation" | "livraison" | "ajustement" | "preparation" | "reception";
  reference: string;
  physicalDelta: number;
  reservedDelta: number;
  note: string;
}

export interface StockProductLike {
  id: string;
  stock: number;
  reservedStock?: number;
  stockState: "en_stock" | "sur_commande" | "rupture";
  stockMovements?: StockMovement[];
}

export interface StockItem {
  productId: string;
  quantity: number;
}

export function availableStock(product: Pick<StockProductLike, "stock" | "reservedStock">) {
  return Math.max(0, product.stock - (product.reservedStock ?? 0));
}

function aggregate(items: StockItem[]) {
  const quantities = new Map<string, number>();
  for (const item of items) {
    if (!Number.isFinite(item.quantity) || item.quantity <= 0) return null;
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }
  return quantities;
}

function withMovement<T extends StockProductLike>(
  product: T,
  movement: Omit<StockMovement, "id">,
  physicalDelta: number,
  reservedDelta: number,
): T {
  const stock = product.stock + physicalDelta;
  const reservedStock = (product.reservedStock ?? 0) + reservedDelta;
  return {
    ...product,
    stock,
    reservedStock,
    stockState: stock - reservedStock > 0 ? "en_stock" : "rupture",
    stockMovements: [...(product.stockMovements ?? []), { ...movement, id: crypto.randomUUID() }],
  };
}

/** Reserve every line or none. The caller stores the returned array in the same update as the order. */
export function reserveStock<T extends StockProductLike>(products: T[], items: StockItem[], orderId: string, at: string): T[] | null {
  const quantities = aggregate(items);
  if (!quantities || quantities.size === 0) return null;
  for (const [productId, quantity] of quantities) {
    const product = products.find(p => p.id === productId);
    if (!product || availableStock(product) < quantity) return null;
  }
  return products.map(product => {
    const quantity = quantities.get(product.id) ?? 0;
    if (!quantity) return product;
    return withMovement(product, {
      at, type: "reservation", reference: orderId, physicalDelta: 0, reservedDelta: quantity,
      note: `${quantity} kg réservé(s) pour la commande ${orderId}`,
    }, 0, quantity);
  });
}

export function releaseStock<T extends StockProductLike>(products: T[], items: StockItem[], orderId: string, at: string): T[] {
  const quantities = aggregate(items) ?? new Map<string, number>();
  return products.map(product => {
    const requested = quantities.get(product.id) ?? 0;
    const quantity = Math.min(requested, product.reservedStock ?? 0);
    if (!quantity) return product;
    return withMovement(product, {
      at, type: "liberation", reference: orderId, physicalDelta: 0, reservedDelta: -quantity,
      note: `${quantity} kg libéré(s) après annulation de ${orderId}`,
    }, 0, -quantity);
  });
}

export function deliverStock<T extends StockProductLike>(products: T[], items: StockItem[], orderId: string, at: string): T[] | null {
  const quantities = aggregate(items);
  if (!quantities) return null;
  for (const [productId, quantity] of quantities) {
    const product = products.find(p => p.id === productId);
    if (!product || (product.reservedStock ?? 0) < quantity || product.stock < quantity) return null;
  }
  return products.map(product => {
    const quantity = quantities.get(product.id) ?? 0;
    if (!quantity) return product;
    return withMovement(product, {
      at, type: "livraison", reference: orderId, physicalDelta: -quantity, reservedDelta: -quantity,
      note: `${quantity} kg sorti(s) du stock à la livraison de ${orderId}`,
    }, -quantity, -quantity);
  });
}

export function preparationResult(physical: number, reserved: number, input: number, output: number) {
  if (![physical, reserved, input, output].every(Number.isFinite)) return false;
  return input > 0 && output >= 0 && output <= input && input <= availableStock({ stock: physical, reservedStock: reserved });
}
