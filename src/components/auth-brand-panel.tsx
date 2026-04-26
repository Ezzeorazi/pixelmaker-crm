"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const features = [
  { icon: "⚡", text: "Gestión de leads en tiempo real" },
  { icon: "🎯", text: "Pipeline de ventas visual" },
  { icon: "📊", text: "Métricas y reportes automáticos" },
  { icon: "🔒", text: "Datos separados por empresa (multi-tenant)" },
];

export function AuthBrandPanel() {
  return (
    <div className="relative hidden lg:flex flex-col justify-between h-full bg-[#0d0d0f] overflow-hidden px-12 py-12">
      {/* Gradient orb top-right */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-fuchsia-600/20 blur-3xl pointer-events-none" />
      {/* Gradient orb bottom-left */}
      <div className="absolute -bottom-40 -left-20 w-80 h-80 rounded-full bg-violet-700/20 blur-3xl pointer-events-none" />

      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Image
          src="/pixel-maker-isologo-text-white.svg"
          alt="Pixel Maker"
          width={180}
          height={40}
          className="object-contain"
          priority
        />
      </motion.div>

      {/* Main copy */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="space-y-6"
      >
        <div className="space-y-3">
          <span className="inline-block text-xs font-medium text-fuchsia-400 border border-fuchsia-500/40 rounded-full px-3 py-1 bg-fuchsia-500/10">
            Plataforma All-in-One
          </span>
          <h2 className="text-4xl font-extrabold text-white leading-tight">
            Gestión de clientes{" "}
            <span className="bg-linear-to-r from-fuchsia-400 to-violet-400 bg-clip-text text-transparent">
              sin límites
            </span>
          </h2>
          <p className="text-zinc-400 text-base leading-relaxed">
            Centraliza tus prospectos, automatizá tus ventas y escalá tu negocio desde un solo lugar.
          </p>
        </div>

        <ul className="space-y-3">
          {features.map((f, i) => (
            <motion.li
              key={f.text}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.08 }}
              className="flex items-center gap-3 text-zinc-300 text-sm"
            >
              <span className="text-base">{f.icon}</span>
              {f.text}
            </motion.li>
          ))}
        </ul>
      </motion.div>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.7 }}
        className="text-zinc-600 text-xs"
      >
        © {new Date().getFullYear()} Pixel Maker · Rosario, Argentina
      </motion.p>
    </div>
  );
}
