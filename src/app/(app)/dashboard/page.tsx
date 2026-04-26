import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, TrendingUp, UserCheck, Trophy } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("account_id, full_name")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");

  const accountId = profile.account_id;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString();

  const [
    { count: totalContacts },
    { count: newThisWeek },
    { count: contacted },
    { count: won },
  ] = await Promise.all([
    supabase.from("contacts").select("*", { count: "exact", head: true }).eq("account_id", accountId),
    supabase.from("contacts").select("*", { count: "exact", head: true }).eq("account_id", accountId).gte("created_at", startOfWeek),
    supabase.from("contacts").select("*", { count: "exact", head: true }).eq("account_id", accountId).eq("status", "contactado"),
    supabase.from("contacts").select("*", { count: "exact", head: true }).eq("account_id", accountId).eq("status", "ganado"),
  ]);

  const { data: recentContacts } = await supabase
    .from("contacts")
    .select("id, full_name, email, status, created_at")
    .eq("account_id", accountId)
    .order("created_at", { ascending: false })
    .limit(5);

  const stats = [
    { title: "Total Contactos", value: totalContacts ?? 0, icon: Users, color: "text-blue-600" },
    { title: "Nuevos esta semana", value: newThisWeek ?? 0, icon: TrendingUp, color: "text-green-600" },
    { title: "Contactados", value: contacted ?? 0, icon: UserCheck, color: "text-yellow-600" },
    { title: "Ganados", value: won ?? 0, icon: Trophy, color: "text-purple-600" },
  ];

  const statusColors: Record<string, string> = {
    nuevo: "bg-blue-100 text-blue-800",
    contactado: "bg-yellow-100 text-yellow-800",
    calificado: "bg-orange-100 text-orange-800",
    ganado: "bg-green-100 text-green-800",
    perdido: "bg-red-100 text-red-800",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Bienvenido, {profile.full_name?.split(" ")[0] ?? "Usuario"}
        </h1>
        <p className="text-muted-foreground">Aquí tienes un resumen de tu actividad.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Últimos contactos</CardTitle>
        </CardHeader>
        <CardContent>
          {!recentContacts?.length ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Aún no tienes contactos. ¡Agrega tu primer lead!
            </p>
          ) : (
            <div className="space-y-3">
              {recentContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="font-medium text-sm">{contact.full_name}</p>
                    <p className="text-xs text-muted-foreground">{contact.email ?? "Sin email"}</p>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusColors[contact.status]}`}
                  >
                    {contact.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
