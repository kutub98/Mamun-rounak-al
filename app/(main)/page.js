"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Package,
  Globe,
  Users,
} from "lucide-react";
import HeroCarousel from "@/components/heroSection";
import ProductGrid from "@/components/products";
import BestSelling from "@/components/BestSelling";

const slides = [
  {
    title: "RAFT",
    subtitle: "Excellence in Every Trade, Trust in Every Deal",
    image: "/raft-slide1.jpg",
    cta1: "Explore Services",
    cta2: "Contact Us",
  },
  {
    title: "Global Trading",
    subtitle: "Connecting Markets Across Borders with Professionalism",
    image: "/raft-slide2.jpg",
    cta1: "Learn More",
    cta2: "Get in Touch",
  },
  {
    title: "Reliable Solutions",
    subtitle: "Quality Products, Timely Delivery, Expert Advice",
    image: "/raft-slide3.jpg",
    cta1: "Our Services",
    cta2: "Contact Us",
  },
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () =>
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="font-sans relative bg-gray-50">
      {/* Hero Carousel */}
      <HeroCarousel />

      {/* Services Section */}
      <section id="services" className="py-28 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-12 text-gray-900">
            Our Premium Services
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition cursor-pointer"
            >
              <div className="flex justify-center mb-6 text-blue-600">
                <Package className="w-12 h-12" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">
                Import & Export
              </h3>
              <p className="text-gray-600">
                Efficient trading solutions bridging local and international
                markets with reliability.
              </p>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition cursor-pointer"
            >
              <div className="flex justify-center mb-6 text-green-500">
                <Globe className="w-12 h-12" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">
                Global Distribution
              </h3>
              <p className="text-gray-600">
                Reliable supply chain management delivering quality goods
                worldwide.
              </p>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition cursor-pointer"
            >
              <div className="flex justify-center mb-6 text-purple-500">
                <Users className="w-12 h-12" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">
                Consulting
              </h3>
              <p className="text-gray-600">
                Expert trading advice and market insights to maximize your
                business success.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        id="contact"
        className="py-28 bg-gradient-to-r from-blue-900 to-cyan-600 text-white text-center"
      >
        <h2 className="text-4xl md:text-5xl font-extrabold mb-6">
          {"Let's Collaborate"}
        </h2>
        <p className="mb-8 text-lg md:text-xl">
          Contact RAFT for partnerships, services, or inquiries. We are here to
          help your business grow.
        </p>
        <Link
          href="mailto:info@raft.com"
          className="inline-flex items-center gap-2 bg-white text-blue-900 px-8 py-4 rounded-xl font-semibold hover:shadow-lg transition transform hover:-translate-y-1"
        >
          Get in Touch <ArrowRight className="w-5 h-5" />
        </Link>
      </section>

      <ProductGrid />
      <BestSelling />
    </div>
  );
}
