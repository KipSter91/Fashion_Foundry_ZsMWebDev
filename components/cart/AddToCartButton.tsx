"use client";
import { useState } from "react";
import { useCart, type CartItem } from "@/store/cart";
import { Button } from "@/components/ui/Button";

interface Props {
  product: {
    sku: string;
    productId?: string;
    displaySku?: string;
    title: string;
    price: number; // in cents
    inventory?: number;
    imageUrl?: string;
    slug: string;
  };
}

export function AddToCartButton({ product }: Props) {
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const { add, items } = useCart();

  // Check current quantity in cart
  const currentInCart =
    items.find((item) =>
      product.productId
        ? item.productId === product.productId
        : item.sku === product.sku
    )?.qty || 0;
  const maxQuantity = product.inventory
    ? Math.min(product.inventory - currentInCart, 99)
    : 99;
  const isOutOfStock = product.inventory === 0 || maxQuantity <= 0;

  const handleAddToCart = async () => {
    if (isOutOfStock || quantity <= 0) return;

    setIsAdding(true);
    try {
      const cartItem: Omit<CartItem, "qty"> = {
        sku: product.sku,
        productId: product.productId,
        displaySku: product.displaySku,
        title: product.title,
        price: product.price,
        imageUrl: product.imageUrl,
        inventory: product.inventory,
        slug: product.slug,
      };

      add(cartItem, quantity);

      // Reset quantity after adding
      setQuantity(1);
    } catch (error) {
      console.error("Failed to add to cart:", error);
    } finally {
      setIsAdding(false);
    }
  };

  if (isOutOfStock) {
    return (
      <Button
        disabled
        className="w-full">
        Out of Stock
      </Button>
    );
  }

  return (
    <div className="space-y-3">
      {/* Quantity Selector */}
      <div className="flex items-center gap-3">
        <label
          className="text-sm font-medium"
          style={{ color: "var(--fg)" }}>
          Quantity:
        </label>
        <div
          className="flex items-center border rounded"
          style={{ borderColor: "var(--border)" }}>
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            className="px-3 py-1 hover:bg-gray-100 disabled:opacity-50"
            style={{ background: "var(--surface)" }}>
            −
          </button>
          <input
            type="number"
            min="1"
            max={maxQuantity}
            value={quantity}
            onChange={(e) =>
              setQuantity(
                Math.min(
                  maxQuantity,
                  Math.max(1, parseInt(e.target.value) || 1)
                )
              )
            }
            className="w-16 px-2 py-1 text-center border-0 outline-none"
            style={{ background: "var(--bg)", color: "var(--fg)" }}
          />
          <button
            onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
            disabled={quantity >= maxQuantity}
            className="px-3 py-1 hover:bg-gray-100 disabled:opacity-50"
            style={{ background: "var(--surface)" }}>
            +
          </button>
        </div>
      </div>

      {/* Inventory Warning */}
      {product.inventory && product.inventory <= 5 && (
        <p
          className="text-sm"
          style={{ color: "var(--accent)" }}>
          Only {product.inventory} left in stock
        </p>
      )}

      {currentInCart > 0 && (
        <p
          className="text-sm"
          style={{ color: "var(--muted)" }}>
          {currentInCart} already in cart
        </p>
      )}

      {/* Add to Cart Button */}
      <Button
        onClick={handleAddToCart}
        disabled={isAdding || quantity <= 0}
        className="w-full">
        {isAdding ? "Adding..." : `Add to Cart`}
      </Button>
    </div>
  );
}
