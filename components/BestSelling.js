"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Eye, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import ZoomImage from "./zooming";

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
];

export default function BestSelling() {
  const [hovered, setHovered] = useState(null);
  const [filter, setFilter] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const filteredProducts =
    filter === "All"
      ? productsData
      : productsData.filter((p) => p.category === filter);

  const handleAddToCart = (product) => {
    // TODO: integrate cart logic
    alert(`${product.name} added to cart!`);
  };

  return (
    <section className="relative bg-white py-12 px-6 md:px-12">
      {/* Heading */}
      <div className="text-center mb-8">
        <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">
          Best <span className="text-[#c4a149]">Selling</span> Products
        </h2>
        <p className="text-gray-500 text-sm max-w-xl mx-auto">
          Our top picks loved by customers worldwide.
        </p>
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
        {productsData.map((item) => (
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
            <Card className="group relative overflow-hidden p-0 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-[300px]">
              {/* Best Seller Badge */}
              <span className="absolute top-2 left-2 bg-[#c4a149] text-white text-xs font-semibold px-2 py-0.5 rounded-full z-10 shadow">
                Best Seller
              </span>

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
                  <h3 className="text-base md:text-lg font-semibold text-gray-900 truncate">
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
                        className={
                          i < Math.floor(item.rating)
                            ? "text-[#c4a149]"
                            : "text-gray-300"
                        }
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
                    className="bg-[#c4a149] text-white flex-1 py-2 rounded-full shadow-md hover:bg-[#b1913d] hover:scale-105 transition transform flex items-center justify-center gap-1"
                    onClick={() => handleAddToCart(item)}
                  >
                    <ShoppingBag size={16} /> Add
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-[#c4a149] text-[#c4a149] flex-1 py-2 rounded-full hover:bg-[#c4a149] hover:text-white shadow-sm transition transform flex items-center justify-center gap-1"
                  >
                    Buy
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="bg-white text-gray-800 flex-1 py-2 rounded-full border border-gray-200 hover:shadow-lg hover:bg-gray-50 transition transform flex items-center justify-center gap-1"
                    onClick={() => setSelectedProduct(item)}
                  >
                    <Eye size={16} /> View
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>
      <AnimatePresence>
        {selectedProduct && (
          <Dialog
            open={!!selectedProduct}
            onOpenChange={() => setSelectedProduct(null)}
          >
            <DialogContent className="fixed  flex items-center justify-center p-0">
              <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full flex flex-col sm:flex-row gap-4 p-6">
                {/* Image */}
                {/* Inside DialogContent */}
                <div className="relative w-full sm:w-1/2 h-56 sm:h-64 rounded-xl overflow-hidden cursor-zoom-in">
                  <ZoomImage
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                  />
                </div>

                {/* Info */}
                <div className="flex flex-col justify-between w-full sm:w-1/2">
                  <h3 className="text-2xl font-bold text-[#c4a149]">
                    {selectedProduct.name}
                  </h3>
                  <p className="text-gray-700">{selectedProduct.description}</p>
                  <p className="font-bold text-xl text-[#c4a149] mb-4">
                    ${selectedProduct.price}
                  </p>
                  <div className="flex items-center gap-2 mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={18}
                        className={
                          i < Math.floor(selectedProduct.rating)
                            ? "text-[#c4a149]"
                            : "text-gray-300"
                        }
                      />
                    ))}
                    <span className="text-gray-500 ml-2">
                      {selectedProduct.rating.toFixed(1)}
                    </span>
                  </div>
                  <Button
                    className="bg-[#c4a149] text-white w-full"
                    onClick={() =>
                      alert(`${selectedProduct.name} added to cart!`)
                    }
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
