import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ContactsTable } from "@/components/contacts/contacts-table";

export default async function ContactsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("account_id")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");

  const { data: contacts } = await supabase
    .from("contacts")
    .select("*")
    .eq("account_id", profile.account_id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Contactos</h1>
        <p className="text-muted-foreground">Gestiona tus leads y prospectos.</p>
      </div>
      <ContactsTable contacts={contacts ?? []} />
    </div>
  );
}
