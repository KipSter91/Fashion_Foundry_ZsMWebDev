"use client";
import { useState } from "react";
import { useCart, type CartItem } from "@/store/cart";
import { motion } from "framer-motion";
import { ShoppingCart, Plus, Minus, Check } from "lucide-react";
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
  const [justAdded, setJustAdded] = useState(false);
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
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
      setQuantity(1);
    } catch (error) {
      console.error("Failed to add to cart:", error);
    } finally {
      setIsAdding(false);
    }
  };

  if (isOutOfStock) {
    return (
      <motion.div
        className="w-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}>
        <div
          className="w-full px-4 py-2 rounded-lg text-center font-medium border border-dashed text-sm"
          style={{
            borderColor: "#dc2626",
            background: "color-mix(in oklab, #dc2626 5%, transparent)",
            color: "#dc2626",
          }}>
          Out of Stock
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}>
      {/* Quantity Selector (cart-aligned style) */}
      <div className="space-y-2">
        <label className="text-xs font-medium opacity-60">Quantity</label>
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1 rounded-lg p-1"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
            }}>
            <motion.button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="w-7 h-7 rounded flex items-center justify-center text-sm font-bold transition-all duration-200 disabled:opacity-40"
              style={{ color: "var(--muted)" }}
              whileHover={{
                scale: 1.1,
                backgroundColor:
                  "color-mix(in oklab, var(--accent) 10%, transparent)",
                color: "var(--accent)",
              }}
              whileTap={{ scale: 0.9 }}>
              <Minus size={14} />
            </motion.button>
            <motion.span
              className="w-8 text-center font-medium text-sm"
              key={quantity}
              initial={{ scale: 1.2, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2 }}>
              {quantity}
            </motion.span>
            <motion.button
              onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
              disabled={quantity >= maxQuantity}
              className="w-7 h-7 rounded flex items-center justify-center text-sm font-bold transition-all duration-200 disabled:opacity-40"
              style={{ color: "var(--muted)" }}
              whileHover={{
                scale: 1.1,
                backgroundColor:
                  "color-mix(in oklab, var(--accent) 10%, transparent)",
                color: "var(--accent)",
              }}
              whileTap={{ scale: 0.9 }}>
              <Plus size={14} />
            </motion.button>
          </div>
          {product.inventory &&
            product.inventory > 0 &&
            product.inventory <= 10 && (
              <span className="text-xs opacity-40 ml-1">
                (max {Math.min(product.inventory, 99)})
              </span>
            )}
        </div>
      </div>

      {currentInCart > 0 && (
        <motion.div
          className="text-xs px-2 py-1 rounded text-center"
          style={{
            background: "color-mix(in oklab, var(--accent) 10%, transparent)",
            color: "var(--accent)",
          }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}>
          {currentInCart} in cart
        </motion.div>
      )}

      <motion.div
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}>
        <Button
          onClick={handleAddToCart}
          size="lg"
          className="w-full justify-center"
          style={justAdded ? { background: "#059669" } : undefined}
          disabled={isAdding || quantity <= 0}>
          {isAdding ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
              <ShoppingCart size={16} />
            </motion.div>
          ) : justAdded ? (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500 }}>
              <Check size={16} />
            </motion.div>
          ) : (
            <ShoppingCart size={16} />
          )}
          <span>
            {isAdding ? "Adding..." : justAdded ? "Added!" : "Add to Cart"}
          </span>
        </Button>
      </motion.div>
    </motion.div>
  );
}
