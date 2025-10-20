"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Heart, Sparkles, Smile } from "lucide-react";

export default function LoveBox() {
  const [openAsk, setOpenAsk] = useState(false);
  const [openForm, setOpenForm] = useState(false);
  const [openMessage, setOpenMessage] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    feelings: "",
    loveRate: "",
  });

  // 🌸 Handle Form Submission
  const handleFormSubmit = (e) => {
    e.preventDefault();
    e.preventDefault();
    setOpenForm(false);
    setOpenMessage(true);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-pink-100 via-rose-200 to-pink-300 p-6">
      {/* Animated Love Box */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1 }}
        className="bg-white shadow-2xl rounded-2xl p-10 text-center max-w-md w-full relative overflow-hidden"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="flex justify-center"
        >
          <Heart className="text-pink-500 w-16 h-16 animate-pulse drop-shadow-md" />
        </motion.div>

        <h1 className="text-3xl font-extrabold mt-6 text-gray-800">
          My Love Box 💌
        </h1>
        <p className="text-gray-600 mt-3">
          A little box filled with love, just for you my dearest ❤️
        </p>

        <motion.div
          className="mt-6"
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 200 }}
        >
          <Button
            onClick={() => setOpenAsk(true)}
            className="bg-pink-500 hover:bg-pink-600 text-white rounded-full shadow-md px-8 py-3"
          >
            Open with Love
          </Button>
        </motion.div>
      </motion.div>

      {/* First Dialog - Asking */}
      <Dialog open={openAsk} onOpenChange={setOpenAsk}>
        <DialogContent className="bg-gradient-to-br from-pink-50 to-rose-100 text-center shadow-lg border-none">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-pink-600 flex items-center justify-center gap-2">
              <Sparkles className="text-yellow-500 w-6 h-6" /> A Little Question
            </DialogTitle>
            <DialogDescription className="text-gray-700 mt-2 text-lg">
              Do you love me as much as I love you? 💞
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-center gap-4 mt-6">
            <Button
              onClick={() => {
                setConfirmed(true);
                setOpenAsk(false);
              }}
              className="bg-pink-500 hover:bg-pink-600 text-white"
            >
              Of Course 💖
            </Button>
            <Button
              onClick={() => {
                setOpenAsk(false);
                setOpenForm(true);
              }}
              variant="outline"
              className="text-gray-700 border-pink-300 hover:bg-pink-100"
            >
              Let Me Think 😅
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Second Dialog - Expression Form */}
      <Dialog open={openForm} onOpenChange={setOpenForm}>
        <DialogContent className="bg-white shadow-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-pink-600 font-bold text-xl text-center">
              Express Your Feelings 💕
            </DialogTitle>
            <DialogDescription className="text-gray-500 text-center">
              Write what’s in your heart — I promise I’ll read it carefully 💌
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4 mt-4">
            <div>
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                placeholder="Write your sweet name ❤️"
                className="mt-1"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>

            <div>
              <Label htmlFor="feelings">Your Feelings</Label>
              <Textarea
                id="feelings"
                placeholder="Write how you feel about me... 💭"
                className="mt-1 h-28"
                required
                value={formData.feelings}
                onChange={(e) =>
                  setFormData({ ...formData, feelings: e.target.value })
                }
              />
            </div>

            <div>
              <Label htmlFor="loveRate">Rate your love (1–10) ❤️</Label>
              <Input
                id="loveRate"
                type="number"
                min={1}
                max={10}
                className="mt-1"
                required
                value={formData.loveRate}
                onChange={(e) =>
                  setFormData({ ...formData, loveRate: e.target.value })
                }
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-pink-500 hover:bg-pink-600 text-white"
            >
              Send with Love 💌
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Third Dialog - Display Her Message */}
      <Dialog open={openMessage} onOpenChange={setOpenMessage}>
        <DialogContent className="bg-gradient-to-br from-pink-50 via-rose-100 to-pink-200 shadow-xl rounded-3xl text-center border-none">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-pink-600">
              Her Heartfelt Message 💖
            </DialogTitle>
            <DialogDescription className="text-gray-600 text-base">
              Straight from the heart of {formData.name || "your love"} 💌
            </DialogDescription>
          </DialogHeader>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mt-6 bg-white/70 p-6 rounded-xl shadow-inner"
          >
            <p className="text-gray-700 text-lg italic leading-relaxed">
              “{formData.feelings || "Her message will appear here..."}”
            </p>
            <p className="mt-4 font-semibold text-pink-600">
              ❤️ Love Level: {formData.loveRate || "∞"}/10
            </p>
          </motion.div>

          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="mt-6 flex justify-center"
          >
            <Heart className="text-pink-500 w-10 h-10 animate-pulse" />
          </motion.div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Animation */}
      {confirmed && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm"
        >
          <motion.div
            className="bg-white rounded-3xl p-10 shadow-2xl text-center max-w-sm"
            initial={{ y: 40 }}
            animate={{ y: 0 }}
          >
            <Smile className="text-pink-500 w-12 h-12 mx-auto animate-bounce" />
            <h2 className="text-2xl font-bold mt-4 text-gray-800">
              I knew it! 💕
            </h2>
            <p className="text-gray-600 mt-2">
              You’re the reason my heart beats so fast every day 💓
            </p>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
