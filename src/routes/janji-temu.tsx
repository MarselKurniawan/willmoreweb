import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PageIntro } from "@/components/page-sections";
import { PageShell } from "@/components/site-shell";
import { getAppointmentTimeOptions, isAvailableAppointmentTime } from "@/lib/appointment-schedule";
import { appointmentHours, appointmentWhatsappNumber } from "@/lib/site-content";

const clientCategories = [
  "Pemilik Rumah",
  "Arsitek",
  "Kontraktor",
  "Toko Bangunan",
  "Reseller",
  "Developer Proyek",
  "Desainer Interior",
] as const;

const appointmentSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100, "Nama maksimal 100 karakter."),
  origin: z.string().trim().min(2, "Isi asal atau kota Anda.").max(100, "Asal maksimal 100 karakter."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal pertemuan.").refine((value) => {
    const [yearPart, monthPart, dayPart] = value.split("-");
    const year = Number(yearPart);
    const month = Number(monthPart);
    const day = Number(dayPart);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }, "Tanggal tidak valid."),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Pilih jam pertemuan."),
  clientCategory: z.string().refine((value) => clientCategories.includes(value as (typeof clientCategories)[number]), "Pilih kategori klien."),
  purpose: z.string().trim().min(5, "Ceritakan tujuan pertemuan.").max(1000, "Tujuan pertemuan maksimal 1.000 karakter."),
  source: z.string().trim().min(2, "Isi sumber informasi tentang Willmore.").max(100, "Sumber maksimal 100 karakter."),
}).superRefine((draft, context) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.time)) return;
  const date = new Date(`${draft.date}T12:00:00`);
  if (!Number.isNaN(date.getTime()) && !isAvailableAppointmentTime(date, draft.time, appointmentHours)) {
    context.addIssue({ code: "custom", path: ["time"], message: "Pilih jam sesuai jadwal Willmore pada tanggal tersebut." });
  }
});

type AppointmentDraft = {
  name: string;
  origin: string;
  date: string;
  time: string;
  clientCategory: string;
  purpose: string;
  source: string;
  sourceOther: string;
};

const initialDraft: AppointmentDraft = {
  name: "",
  origin: "",
  date: "",
  time: "",
  clientCategory: "",
  purpose: "",
  source: "",
  sourceOther: "",
};

export const Route = createFileRoute("/janji-temu")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Buat Janji Temu dengan Willmore | Konsultasi Pintu" },
      { name: "description", content: "Ajukan jadwal pertemuan dengan Willmore untuk membahas kebutuhan pintu rumah, interior, atau proyek Anda." },
      { property: "og:title", content: "Buat Janji Temu dengan Willmore" },
      { property: "og:description", content: "Pilih jadwal dan ceritakan tujuan pertemuan bersama tim Willmore." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AppointmentPage,
});

function AppointmentPage() {
  const [draft, setDraft] = useState<AppointmentDraft>(initialDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [calendarOpen, setCalendarOpen] = useState(false);

  const updateField = (field: keyof AppointmentDraft, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const updateAppointmentDate = (date: Date) => {
    setDraft((current) => ({ ...current, date: format(date, "yyyy-MM-dd"), time: "" }));
    setErrors((current) => ({ ...current, date: "", time: "" }));
  };

  const submitAppointment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const source = draft.source === "Lainnya" ? draft.sourceOther : draft.source;
    const result = appointmentSchema.safeParse({ ...draft, source });

    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = String(issue.path[0] ?? "form");
        if (!nextErrors[field]) nextErrors[field] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const appointmentDate = new Date(`${result.data.date}T12:00:00`);
    const message = [
      "FORM REQUEST APPOINTMENT — WILLMORE",
      "",
      "Halo Willmore, saya ingin mengajukan pertemuan dengan detail berikut:",
      "",
      `Nama: ${result.data.name}`,
      `Asal / Kota: ${result.data.origin}`,
      `Tanggal: ${new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(appointmentDate)}`,
      `Jam: ${result.data.time}`,
      `Kategori Klien: ${result.data.clientCategory}`,
      `Tujuan Pertemuan: ${result.data.purpose}`,
      `Tahu Willmore dari: ${result.data.source}`,
    ].join("\n");

    window.open(`https://wa.me/${appointmentWhatsappNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  const selectedDate = draft.date ? new Date(`${draft.date}T12:00:00`) : undefined;
  const appointmentTimes = selectedDate ? getAppointmentTimeOptions(selectedDate, appointmentHours) : [];
  const displayDate = selectedDate
    ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(selectedDate)
    : "Pilih tanggal";

  return (
    <PageShell>
      <PageIntro
        eyebrow="Form Request Appointment"
        title="Atur waktu untuk bertemu."
        text="Ceritakan siapa Anda, waktu yang diinginkan, dan hal yang ingin dibahas bersama Willmore."
        action={false}
      />
      <section className="appointment-layout">
        <form className="appointment-form" onSubmit={submitAppointment} noValidate>
          <div className="appointment-field">
            <Label htmlFor="appointment-name">Nama</Label>
            <Input id="appointment-name" name="name" autoComplete="name" placeholder="Nama lengkap" maxLength={100} value={draft.name} onChange={(event) => updateField("name", event.target.value)} aria-invalid={Boolean(errors["name"])} aria-describedby={errors["name"] ? "appointment-name-error" : undefined} className="appointment-control" />
            {errors["name"] && <p className="appointment-error" id="appointment-name-error" role="alert">{errors["name"]}</p>}
          </div>
          <div className="appointment-field">
            <Label htmlFor="appointment-origin">Asal / Kota</Label>
            <Input id="appointment-origin" name="origin" placeholder="Contoh: Jakarta" maxLength={100} value={draft.origin} onChange={(event) => updateField("origin", event.target.value)} aria-invalid={Boolean(errors["origin"])} aria-describedby={errors["origin"] ? "appointment-origin-error" : undefined} className="appointment-control" />
            {errors["origin"] && <p className="appointment-error" id="appointment-origin-error" role="alert">{errors["origin"]}</p>}
          </div>
          <div className="appointment-field">
            <Label htmlFor="appointment-date">Tanggal</Label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button id="appointment-date" type="button" variant="outline" aria-invalid={Boolean(errors["date"])} aria-describedby={errors["date"] ? "appointment-date-error" : undefined} className="appointment-date-button">
                  <span>{displayDate}</span>
                  <CalendarDays aria-hidden="true" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="pointer-events-auto w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  disabled={(date) => date.getDay() === 0}
                  onSelect={(date) => {
                    if (!date) return;
                    updateAppointmentDate(date);
                    setCalendarOpen(false);
                  }}
                  initialFocus
                  className="pointer-events-auto p-3"
                />
              </PopoverContent>
            </Popover>
            {errors["date"] && <p className="appointment-error" id="appointment-date-error" role="alert">{errors["date"]}</p>}
          </div>
          <div className="appointment-field">
            <Label htmlFor="appointment-time">Jam</Label>
            <Select value={draft.time} onValueChange={(value) => updateField("time", value)} disabled={!selectedDate || appointmentTimes.length === 0}>
              <SelectTrigger id="appointment-time" aria-invalid={Boolean(errors["time"])} aria-describedby={errors["time"] ? "appointment-time-error" : undefined} className="appointment-control appointment-select">
                <SelectValue placeholder={selectedDate ? "Pilih jam tersedia" : "Pilih tanggal terlebih dahulu"} />
              </SelectTrigger>
              <SelectContent className="bg-background/60 backdrop-blur-xl border-white/10 shadow-xl">
                {appointmentTimes.map((time) => <SelectItem key={time} value={time}>{time.replace(":", ".")}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="appointment-form-note">Senin–Jumat 09.00–16.00 · Sabtu 09.00–13.00 · Minggu tidak tersedia. Pilihan setiap 30 menit.</p>
            {errors["time"] && <p className="appointment-error" id="appointment-time-error" role="alert">{errors["time"]}</p>}
          </div>
          <div className="appointment-field appointment-field-wide">
            <Label htmlFor="appointment-category">Kategori Klien</Label>
            <Select value={draft.clientCategory} onValueChange={(value) => updateField("clientCategory", value)}>
              <SelectTrigger id="appointment-category" aria-invalid={Boolean(errors["clientCategory"])} aria-describedby={errors["clientCategory"] ? "appointment-category-error" : undefined} className="appointment-control appointment-select">
                <SelectValue placeholder="Pilih kategori klien" />
              </SelectTrigger>
              <SelectContent className="bg-background/60 backdrop-blur-xl border-white/10 shadow-xl">
                {clientCategories.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}
              </SelectContent>
            </Select>
            {errors["clientCategory"] && <p className="appointment-error" id="appointment-category-error" role="alert">{errors["clientCategory"]}</p>}
          </div>
          <div className="appointment-field appointment-field-wide">
            <Label htmlFor="appointment-purpose">Tujuan Pertemuan</Label>
            <Textarea id="appointment-purpose" name="purpose" placeholder="Tuliskan hal yang ingin dibahas" rows={4} maxLength={1000} value={draft.purpose} onChange={(event) => updateField("purpose", event.target.value)} aria-invalid={Boolean(errors["purpose"])} aria-describedby={errors["purpose"] ? "appointment-purpose-error" : undefined} className="appointment-control" />
            {errors["purpose"] && <p className="appointment-error" id="appointment-purpose-error" role="alert">{errors["purpose"]}</p>}
          </div>
          <div className="appointment-field appointment-field-wide">
            <Label htmlFor="appointment-source">Tahu Willmore dari mana?</Label>
            <Select value={draft.source} onValueChange={(value) => updateField("source", value)}>
              <SelectTrigger id="appointment-source" aria-invalid={Boolean(errors["source"])} aria-describedby={errors["source"] ? "appointment-source-error" : undefined} className="appointment-control appointment-select">
                <SelectValue placeholder="Pilih sumber informasi" />
              </SelectTrigger>
              <SelectContent className="bg-background/60 backdrop-blur-xl border-white/10 shadow-xl">
                <SelectItem value="TikTok">TikTok</SelectItem>
                <SelectItem value="Instagram">Instagram</SelectItem>
                <SelectItem value="Google">Google</SelectItem>
                <SelectItem value="Iklan">Iklan</SelectItem>
                <SelectItem value="Mitra10">Mitra10</SelectItem>
                <SelectItem value="RKM">RKM</SelectItem>
                <SelectItem value="Lainnya">Lainnya, saya isi sendiri</SelectItem>
              </SelectContent>
            </Select>
            {draft.source === "Lainnya" && <Input id="appointment-source-other" name="sourceOther" placeholder="Tulis sumber lainnya" maxLength={100} value={draft.sourceOther} onChange={(event) => updateField("sourceOther", event.target.value)} aria-invalid={Boolean(errors["source"])} aria-describedby={errors["source"] ? "appointment-source-error" : undefined} className="appointment-control" />}
            {errors["source"] && <p className="appointment-error" id="appointment-source-error" role="alert">{errors["source"]}</p>}
          </div>
          <Button type="submit" size="lg" className="primary-button appointment-submit">Siapkan pesan WhatsApp <ArrowUpRight aria-hidden="true" /></Button>
          <p className="appointment-form-note">WhatsApp akan terbuka dengan pesan siap dikirim. Tekan “Kirim” di WhatsApp untuk menyelesaikan permintaan.</p>
        </form>
        <aside className="appointment-aside">
          <span>/01 — Persiapan Pertemuan</span>
          <h2>Mulai dari hal yang ingin dibahas.</h2>
          <p>Informasi formulir akan disusun menjadi pesan supaya tim Willmore bisa memahami konteks pertemuan yang kamu ajukan.</p>
          <ol>
            <li><span>01</span>Isi identitas, asal, dan waktu yang diinginkan.</li>
            <li><span>02</span>Pilih kategori klien dan tuliskan tujuan pertemuan.</li>
            <li><span>03</span>Periksa pesannya di WhatsApp, lalu kirim.</li>
          </ol>
        </aside>
      </section>
    </PageShell>
  );
}
