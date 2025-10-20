"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Eye, Star, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useShop } from "@/contexts/shopContext";

export default function ProductShowcase() {
  const [hovered, setHovered] = useState(null);
  const [filter, setFilter] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { addToCart, toggleFavorite, isFavorite } = useShop(); // ✅ from context

  const productsData = [
    {
      id: 1,
      name: "Black Velvet Abaya",
      price: 149,
      category: "Abaya",
      rating: 4.5,
      image: "/assets/abay1.avif",
      description:
        "Premium black velvet abaya, perfect for formal and casual occasions.",
    },
    {
      id: 2,
      name: "Satin Beige Hijab",
      price: 59,
      category: "Hijab",
      rating: 4.2,
      image: "/assets/hijab1.jpg",
      description:
        "Soft satin beige hijab, lightweight and comfortable for daily wear.",
    },
    {
      id: 3,
      name: "Elegant Pearl Borka",
      price: 129,
      category: "Borka",
      rating: 4.8,
      image: "/assets/borka1.jpg",
      description:
        "Luxury pearl borka with delicate embroidery for a sophisticated look.",
    },
  ];

  const filteredProducts =
    filter === "All"
      ? productsData
      : productsData.filter((p) => p.category === filter);

  return (
    <section className="relative bg-[#fafafa] py-12 px-6 md:px-12">
      {/* Heading */}
      <div className="text-center mb-8">
        <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">
          Trending <span className="text-[#c4a149]">Abayas & Hijabs</span>
        </h2>
        <p className="text-gray-500 text-sm max-w-xl mx-auto">
          Elegant styles crafted with precision, comfort, and luxury design.
        </p>
      </div>

      {/* Filters */}
      <div className="flex justify-center gap-4 mb-8">
        {["All", "Abaya", "Hijab", "Borka"].map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={filter === cat ? "default" : "outline"}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </Button>
        ))}
      </div>

      {/* Product Grid */}
      <motion.div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 max-w-7xl mx-auto"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.1 } },
        }}
      >
        {filteredProducts.map((item) => (
          <motion.div
            key={item.id}
            onMouseEnter={() => setHovered(item.id)}
            onMouseLeave={() => setHovered(null)}
            whileHover={{ y: -5 }}
            className="group relative cursor-pointer"
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 },
            }}
          >
            <Card className="group relative overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-[300px]">
              {/* Favorite Icon */}
              <button
                onClick={() => toggleFavorite(item)}
                className="absolute top-2 right-2 z-10 bg-white/90 p-1.5 rounded-full shadow hover:scale-110 transition"
              >
                <Heart
                  size={16}
                  className={`${
                    isFavorite(item.id)
                      ? "text-red-500 fill-red-500"
                      : "text-gray-400"
                  }`}
                />
              </button>

              {/* Image */}
              <div className="relative h-[150px] w-full overflow-hidden rounded-t-2xl">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className={`object-cover transition-transform duration-700 ${
                    hovered === item.id ? "scale-110" : "scale-100"
                  }`}
                />
              </div>

              {/* Info */}
              <div className="flex-1 flex flex-col justify-between px-3 py-3">
                <div>
                  <h3 className="text-sm md:text-base font-semibold text-gray-900 truncate">
                    {item.name}
                  </h3>
                  <p className="text-xs text-gray-500">{item.category}</p>
                  <p className="text-base font-bold text-[#c4a149] mt-1">
                    ${item.price}
                  </p>

                  <div className="flex items-center gap-1 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        className={`${
                          i < Math.floor(item.rating)
                            ? "text-[#c4a149]"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                    <span className="text-xs text-gray-500 ml-1">
                      {item.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                {/* Buttons */}
                <div className="mt-3 flex flex-col sm:flex-row gap-2">
                  <Button
                    size="sm"
                    className="bg-[#c4a149] text-white flex-1 text-xs py-2 rounded-full hover:scale-105 transition"
                    onClick={() => addToCart(item)} // ✅ from context
                  >
                    <ShoppingBag size={14} className="mr-1" /> Add
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-[#c4a149] text-[#c4a149] flex-1 text-xs py-2 rounded-full hover:bg-[#c4a149] hover:text-white transition"
                  >
                    Buy
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="bg-white text-gray-800 flex-1 text-xs py-2 rounded-full border border-gray-200 hover:bg-gray-50 transition"
                    onClick={() => setSelectedProduct(item)}
                  >
                    <Eye size={14} /> View
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Product Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <Dialog
            open={!!selectedProduct}
            onOpenChange={() => setSelectedProduct(null)}
          >
            <DialogContent className="flex items-center justify-center p-0 max-w-2xl">
              <DialogHeader>
                <DialogTitle className="sr-only">
                  {selectedProduct.name}
                </DialogTitle>
              </DialogHeader>

              <div className="relative bg-white rounded-2xl shadow-2xl w-full flex flex-col sm:flex-row gap-6 p-6">
                <div className="relative w-full sm:w-1/2 h-56 sm:h-64 rounded-xl overflow-hidden">
                  <Image
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-col justify-between w-full sm:w-1/2">
                  <h3 className="text-2xl font-bold text-[#c4a149]">
                    {selectedProduct.name}
                  </h3>
                  <p className="text-gray-700 text-sm mb-2">
                    {selectedProduct.description}
                  </p>
                  <p className="font-bold text-xl text-[#c4a149] mb-3">
                    ${selectedProduct.price}
                  </p>

                  <Button
                    className="bg-[#c4a149] text-white w-full rounded-full"
                    onClick={() => addToCart(selectedProduct)}
                  >
                    <ShoppingBag size={16} className="mr-2" /> Add to Cart
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </section>
  );
}
