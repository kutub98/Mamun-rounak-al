"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { X, Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useShop } from "@/contexts/shopContext";

export default function CartDrawer() {
  const { cart, removeFromCart, addToCart } = useShop();
  const [open, setOpen] = useState(false);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <>
      {/* 🛍 Floating Cart Button */}
      <motion.button
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.1 }}
        className=" relative  bg-[#c4a149] text-white p-3 rounded-full shadow-xl hover:bg-[#b0933c] transition-all  flex items-center gap-2"
      >
        <ShoppingBag size={20} />
        {cart.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-white text-[#c4a149] text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow">
            {cart.length}
          </span>
        )}
      </motion.button>

      {/* 🪟 Drawer */}
      <AnimatePresence>
        {open && (
          <>
            {/* Overlay */}
            <motion.div
              className="fixed inset-0 h-screen bg-black/40 backdrop-blur-sm z-40"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Cart Panel */}
            <motion.div
              className="fixed right-0 top-0 h-full w-full sm:w-[420px] bg-white shadow-2xl z-50 flex flex-col"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
            >
              {/* Header */}
              <div className="flex justify-between items-center p-5 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-800">
                  Your Cart ({cart.length})
                </h2>
                <button
                  onClick={() => setOpen(false)}
                  className="text-gray-500 hover:text-gray-800 transition"
                >
                  <X size={22} />
                </button>
              </div>

              {/* Cart Content */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center text-gray-500 py-16">
                    <ShoppingBag
                      size={36}
                      className="mx-auto mb-4 opacity-40"
                    />
                    <p>Your cart is empty</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      className="flex items-center gap-4 bg-gray-50 rounded-xl p-3 shadow-sm hover:shadow-md transition"
                    >
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm text-gray-900 truncate">
                          {item.name}
                        </h3>
                        <p className="text-xs text-gray-500">{item.category}</p>
                        <p className="font-bold text-[#c4a149] text-sm">
                          ${item.price * item.quantity}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-6 w-6 text-gray-700"
                            onClick={() =>
                              item.quantity > 1 ? removeFromCart(item.id) : null
                            }
                          >
                            <Minus size={12} />
                          </Button>
                          <span className="text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-6 w-6 text-gray-700"
                            onClick={() => addToCart(item)}
                          >
                            <Plus size={12} />
                          </Button>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-400 hover:text-red-500 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Footer */}
              {cart.length > 0 && (
                <div className="border-t border-gray-100 p-5">
                  <div className="flex justify-between text-sm font-medium mb-3">
                    <span>Subtotal</span>
                    <span className="text-[#c4a149] font-bold">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                  <Button className="w-full bg-[#c4a149] text-white hover:bg-[#b0933c] rounded-full">
                    Checkout
                  </Button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
