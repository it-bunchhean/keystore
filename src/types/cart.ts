export interface CartLine {
  productId: string;
  colorwayId: string;
  quantity: number;
}

export interface CartState {
  lines: CartLine[];
}
