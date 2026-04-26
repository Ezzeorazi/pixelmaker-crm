"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ContactStatus } from "@/types/database";

export async function createContact(data: {
  full_name: string;
  email?: string;
  phone?: string;
  status: ContactStatus;
  source?: string;
  notes?: string;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "No autenticado" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("account_id")
    .eq("id", user.id)
    .single();

  if (!profile) return { error: "Perfil no encontrado" };

  const { error } = await supabase.from("contacts").insert({
    ...data,
    account_id: profile.account_id,
    email: data.email || null,
    phone: data.phone || null,
    source: data.source || null,
    notes: data.notes || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/dashboard/contacts");
  return { success: true };
}

export async function updateContact(
  id: string,
  data: {
    full_name?: string;
    email?: string;
    phone?: string;
    status?: ContactStatus;
    source?: string;
    notes?: string;
  }
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "No autenticado" };

  const { error } = await supabase
    .from("contacts")
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard/contacts");
  return { success: true };
}

export async function deleteContact(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "No autenticado" };

  const { error } = await supabase.from("contacts").delete().eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard/contacts");
  return { success: true };
}
