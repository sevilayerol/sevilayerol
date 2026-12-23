import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Honeypot check
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const full_name = String(body.full_name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const institution = String(body.institution ?? "").trim();
    const subject = String(body.subject ?? "").trim();
    const message = String(body.message ?? "").trim();

    if (full_name.length < 2 || full_name.length > 120) {
      return NextResponse.json(
        { error: "Lütfen geçerli bir ad soyad giriniz." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
      return NextResponse.json(
        { error: "Lütfen geçerli bir e-posta adresi giriniz." },
        { status: 400 }
      );
    }

    if (subject.length < 3 || subject.length > 200) {
      return NextResponse.json(
        { error: "Konu alanı en az 3 karakter olmalıdır." },
        { status: 400 }
      );
    }

    if (message.length < 10 || message.length > 4000) {
      return NextResponse.json(
        { error: "Mesajınız en az 10 karakter olmalıdır." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { error } = await supabase.from("contact_messages").insert({
      full_name,
      email,
      institution: institution.slice(0, 160),
      subject,
      message,
      is_read: false,
    });

    if (error) {
      return NextResponse.json(
        { error: "Mesaj kaydedilirken bir sorun oluştu." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Geçersiz istek formatı." },
      { status: 400 }
    );
  }
}
