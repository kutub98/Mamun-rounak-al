import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

function ZoomImage({ src, alt }) {
  const [hover, setHover] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  return (
    <div
      className="relative w-full h-64 sm:h-80 overflow-hidden rounded-xl cursor-zoom-in"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setMousePos({ x, y });
      }}
    >
      <motion.div
        className="w-full h-full"
        style={{
          originX: 0,
          originY: 0,
          scale: hover ? 2 : 1,
          translateX: hover ? `-${mousePos.x}%` : "0%",
          translateY: hover ? `-${mousePos.y}%` : "0%",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <Image src={src} alt={alt} fill className="object-cover rounded-xl" />
      </motion.div>
    </div>
  );
}

export default ZoomImage;
