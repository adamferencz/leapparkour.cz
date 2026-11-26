import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { sendAdminEmail } from "@/lib/email/mailer";

export const dynamic = "force-dynamic";

const ALERT_COOLDOWN_MS = 6 * 60 * 60 * 1000;
let lastAlertAt = 0;

async function databaseIsUp() {
  try {
    const { url, anonKey } = getSupabaseConfig();
    const response = await fetch(`${url}/rest/v1/club_registrations?select=id&limit=1`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function GET() {
  if (await databaseIsUp()) {
    return NextResponse.json({ ok: true });
  }

  if (Date.now() - lastAlertAt > ALERT_COOLDOWN_MS) {
    lastAlertAt = Date.now();
    try {
      await sendAdminEmail({
        subject: "Web leapparkour.cz: databáze neodpovídá",
        text: [
          "Databáze (Supabase) právě neodpovídá, takže se nejde přihlásit do administrace a nefungují přihlášky.",
          "",
          "Nejčastější příčina: bezplatný projekt se po čase bez aktivity sám uspal.",
          "Oprava: přihlas se na https://supabase.com/dashboard/project/plbotwyfkcpfezvogrfu a klikni na šedé tlačítko Resume project (ne na zelené Upgrade to Pro).",
        ].join("\n"),
        html: `<p>Databáze (Supabase) právě neodpovídá, takže se nejde přihlásit do administrace a nefungují přihlášky.</p>
<p>Nejčastější příčina: bezplatný projekt se po čase bez aktivity sám uspal.</p>
<p><strong>Oprava:</strong> přihlas se na <a href="https://supabase.com/dashboard/project/plbotwyfkcpfezvogrfu">Supabase</a> a klikni na šedé tlačítko <em>Resume project</em> (ne na zelené Upgrade to Pro).</p>`,
      });
    } catch (error) {
      console.error("Odeslání upozornění na výpadek databáze selhalo:", error);
    }
  }

  return NextResponse.json({ ok: false }, { status: 503 });
}
