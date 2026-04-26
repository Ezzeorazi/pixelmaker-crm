import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedSection } from "@/components/animated-section";
import { Users, TrendingUp, UserCheck, Trophy } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("account_id, full_name")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");

  const accountId = profile.account_id;
  const firstName = profile.full_name?.split(" ")[0] ?? "Usuario";

  const now = new Date();
  const dayOfWeek = now.getDay();
  const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek).toISOString();

  const [totalResult, weekResult, contactedResult, wonResult] = await Promise.all([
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
    { title: "Total Contactos", value: totalResult.count ?? 0, icon: Users, gradient: "from-fuchsia-500 to-violet-600", bg: "bg-fuchsia-50", text: "text-fuchsia-600" },
    { title: "Nuevos esta semana", value: weekResult.count ?? 0, icon: TrendingUp, gradient: "from-emerald-400 to-teal-500", bg: "bg-emerald-50", text: "text-emerald-600" },
    { title: "Contactados", value: contactedResult.count ?? 0, icon: UserCheck, gradient: "from-amber-400 to-orange-500", bg: "bg-amber-50", text: "text-amber-600" },
    { title: "Ganados", value: wonResult.count ?? 0, icon: Trophy, gradient: "from-violet-500 to-purple-600", bg: "bg-violet-50", text: "text-violet-600" },
  ];

  const statusStyles: Record<string, string> = {
    nuevo: "bg-blue-100 text-blue-700",
    contactado: "bg-amber-100 text-amber-700",
    calificado: "bg-orange-100 text-orange-700",
    ganado: "bg-green-100 text-green-700",
    perdido: "bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <AnimatedSection delay={0}>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-zinc-900">
            Bienvenido, <span className="bg-linear-to-r from-fuchsia-500 to-violet-600 bg-clip-text text-transparent">{firstName}</span>
          </h1>
          <p className="text-zinc-500 text-sm">Aquí tenés un resumen de tu actividad.</p>
        </div>
      </AnimatedSection>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <AnimatedSection key={stat.title} delay={0.1 + i * 0.07}>
            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-zinc-500">{stat.title}</CardTitle>
                <div className={`h-8 w-8 rounded-lg bg-linear-to-br ${stat.gradient} flex items-center justify-center shadow-sm`}>
                  <stat.icon className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-zinc-900">{stat.value}</div>
              </CardContent>
            </Card>
          </AnimatedSection>
        ))}
      </div>

      {/* Recent contacts */}
      <AnimatedSection delay={0.45}>
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold text-zinc-900">Últimos contactos</CardTitle>
              <a href="/dashboard/contacts" className="text-xs text-fuchsia-600 hover:text-fuchsia-700 font-medium">
                Ver todos →
              </a>
            </div>
          </CardHeader>
          <CardContent>
            {!recentContacts?.length ? (
              <div className="text-center py-10 space-y-3">
                <div className="h-12 w-12 rounded-full bg-fuchsia-50 flex items-center justify-center mx-auto">
                  <Users className="h-6 w-6 text-fuchsia-400" />
                </div>
                <p className="text-sm text-zinc-400">
                  Aún no tenés contactos.{" "}
                  <a href="/dashboard/contacts" className="text-fuchsia-600 hover:underline font-medium">
                    Agregá tu primer lead
                  </a>
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentContacts.map((contact) => (
                  <div key={contact.id} className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/50 p-3 hover:bg-fuchsia-50/30 transition-colors duration-150">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-linear-to-br from-fuchsia-100 to-violet-100 flex items-center justify-center text-xs font-bold text-fuchsia-700">
                        {contact.full_name[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-sm text-zinc-800">{contact.full_name}</p>
                        <p className="text-xs text-zinc-400">{contact.email ?? "Sin email"}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[contact.status]}`}>
                      {contact.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </AnimatedSection>
    </div>
  );
}
