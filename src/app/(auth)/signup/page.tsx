"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema, type SignupFormValues } from "@/lib/validations";
import { signup } from "@/lib/auth-actions";
import { AuthBrandPanel } from "@/components/auth-brand-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignupPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({ resolver: zodResolver(signupSchema) });

  async function onSubmit(values: SignupFormValues) {
    setServerError(null);
    setLoading(true);
    const result = await signup(values.email, values.password, values.fullName, values.accountName);
    if (result?.error) {
      setServerError(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <AuthBrandPanel />

      {/* Form side */}
      <div className="flex flex-col items-center justify-center px-8 py-12 bg-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm space-y-8"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-linear-to-br from-fuchsia-500 to-violet-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="font-bold text-lg">Pixel Maker CRM</span>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-zinc-900">Crear cuenta</h1>
            <p className="text-zinc-500 text-sm">Empezá a gestionar tus clientes hoy</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="accountName" className="text-zinc-700 font-medium">Nombre de la empresa</Label>
              <Input id="accountName" placeholder="Mi Inmobiliaria S.A." className="h-11" {...register("accountName")} />
              {errors.accountName && <p className="text-xs text-destructive">{errors.accountName.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fullName" className="text-zinc-700 font-medium">Tu nombre completo</Label>
              <Input id="fullName" placeholder="Juan Pérez" className="h-11" {...register("fullName")} />
              {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-zinc-700 font-medium">Email</Label>
              <Input id="email" type="email" placeholder="tu@empresa.com" className="h-11" {...register("email")} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-zinc-700 font-medium">Contraseña</Label>
              <Input id="password" type="password" placeholder="••••••••" className="h-11" {...register("password")} />
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>

            {serverError && (
              <p className="text-sm text-destructive text-center bg-red-50 rounded-lg py-2 px-3">
                {serverError}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-linear-to-r from-fuchsia-500 to-violet-600 hover:from-fuchsia-600 hover:to-violet-700 text-white font-semibold border-0 shadow-lg shadow-fuchsia-500/25 transition-all duration-200"
            >
              {loading ? "Creando cuenta..." : "Crear cuenta →"}
            </Button>
          </form>

          <p className="text-center text-sm text-zinc-500">
            ¿Ya tenés cuenta?{" "}
            <Link href="/login" className="text-fuchsia-600 font-semibold hover:text-fuchsia-700">
              Ingresar
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
