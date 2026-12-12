import posterCss from "@/components/poster/poster.css?url";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Download, ImagePlus, Loader2, Minus, Move, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PosterCanvas, exportPosterJpeg } from "@/components/poster/PosterCanvas";
import { usePosterTemplate } from "@/components/poster/usePosterTemplate";
import { clampTransform, type PhotoTransform } from "@/lib/poster";
import { FIRST_YEAR, LAST_YEAR, detailsSchema, type DetailsInput } from "@/lib/alumni.schema";
import { registerAlumni } from "@/lib/alumni.functions";

export const Route = createFileRoute("/myposter")({
  head: () => ({
    links: [{ rel: "stylesheet", href: posterCss }, { rel: "canonical", href: "https://sjkmjotana.org/myposter" }, { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;800&family=Noto+Serif+Gujarati:wght@700&display=swap" }],
    meta: [
      { title: "અમૃત મહોત્સવ 2026 – મારું પોસ્ટર | Amrut Mahotsav Poster" },
      {
        name: "description",
        content:
          "Create your personalized Amrut Mahotsav 2026 poster for Shri Ram Sarva Vidyalay, Jotana.",
      },
      { property: "og:title", content: "અમૃત મહોત્સવ 2026 – મારું પોસ્ટર" },
      {
        property: "og:description",
        content: "Create your personalized Amrut Mahotsav 2026 poster.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://sjkmjotana.org/myposter" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PosterPage,
});

type Lang = "gu" | "en";
const T = {
  title: { gu: "અમૃત મહોત્સવ 2026", en: "Amrut Mahotsav 2026" },
  subtitle: {
    gu: "શ્રી રામ સર્વ વિદ્યાલય, જોટાણા · તમારું વ્યક્તિગત પોસ્ટર બનાવો",
    en: "Shri Ram Sarva Vidyalay, Jotana · Create your personal poster",
  },
  fullName: { gu: "પૂરું નામ / Full Name", en: "પૂરું નામ / Full Name" },
  village: { gu: "ગામનું નામ / Village Name", en: "ગામનું નામ / Village Name" },
  mobile: { gu: "મોબાઇલ નંબર / Mobile Number", en: "મોબાઇલ નંબર / Mobile Number" },
  from: {
    gu: "અભ્યાસ શરૂ કરેલું વર્ષ / Year You Started Studying",
    en: "અભ્યાસ શરૂ કરેલું વર્ષ / Year You Started Studying",
  },
  to: {
    gu: "અભ્યાસનું છેલ્લું વર્ષ / Last Year You Studied",
    en: "અભ્યાસનું છેલ્લું વર્ષ / Last Year You Studied",
  },
  email: { gu: "ઈમેઇલ / Email (optional)", en: "ઈમેઇલ / Email (optional)" },
  address: {
    gu: "હાલનું સરનામું / Current Address (optional)",
    en: "હાલનું સરનામું / Current Address (optional)",
  },
  select: { gu: "પસંદ કરો", en: "Select" },
  upload: { gu: "ફોટો અપલોડ કરો / Upload Your Photo", en: "ફોટો અપલોડ કરો / Upload Your Photo" },
  uploadHint: {
    gu: "ચહેરો સ્પષ્ટ દેખાય તેવો ફોટો પસંદ કરો (JPG/PNG, 15 MB સુધી)",
    en: "Pick a clear photo of your face (JPG/PNG, up to 15 MB)",
  },
  dragHint: {
    gu: "ફોટો ખસેડવા પોસ્ટર પર ખેંચો, ઝૂમ માટે સ્લાઇડર કે બે આંગળી વાપરો.",
    en: "Drag on the poster to move, use the slider or pinch to zoom.",
  },
  zoom: { gu: "ઝૂમ", en: "Zoom" },
  resetPhoto: { gu: "ફરી ગોઠવો", en: "Reset position" },
  change: { gu: "ફોટો બદલો", en: "Change photo" },
  remove: { gu: "ફોટો કાઢો", en: "Remove photo" },
  download: { gu: "સાચવો અને JPG ડાઉનલોડ કરો", en: "Save & download JPG" },
  startOver: { gu: "નવું પોસ્ટર", en: "Start over" },
  preview: { gu: "પોસ્ટર પૂર્વાવલોકન", en: "Poster preview" },
  loading: { gu: "પોસ્ટર લોડ થાય છે…", en: "Loading poster…" },
} satisfies Record<string, Record<Lang, string>>;

const EMPTY: DetailsInput = {
  full_name: "",
  village: "",
  mobile: "",
  study_from: "",
  study_to: "",
  email: "",
  current_address: "",
};
const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => LAST_YEAR - i);
const NO_T: PhotoTransform = { zoom: 1, x: 0, y: 0 };
type Errors = { [K in keyof DetailsInput | "photo"]?: string | undefined };

async function loadPhoto(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      /* fall through to <img> decoding */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function PosterPage() {
  const tpl = usePosterTemplate();
  const [lang, setLang] = useState<Lang>("gu");
  const t = (k: keyof typeof T) => T[k][lang];
  const [form, setForm] = useState<DetailsInput>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [photo, setPhoto] = useState<ImageBitmap | HTMLImageElement | null>(null);
  const [transform, setTransform] = useState<PhotoTransform>(NO_T);
  const [saved, setSaved] = useState<null | "created" | "duplicate">(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [website, setWebsite] = useState("");

  const register = useServerFn(registerAlumni);
  const save = useMutation({ mutationFn: register });

  const set = <K extends keyof DetailsInput>(k: K, v: DetailsInput[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setSaved(null);
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validateDetails = () => {
    const r = detailsSchema.safeParse(form);
    const errs: Errors = {};
    if (!r.success)
      for (const i of r.error.issues) {
        const k = i.path[0] as keyof Errors | undefined;
        if (k && !errs[k]) errs[k] = i.message;
      }
    if (!photo) errs.photo = "કૃપા કરી ફોટો અપલોડ કરો / Please upload a photo";
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error("કૃપા કરી લાલ રંગની ભૂલો સુધારો / Please fix the highlighted fields");
      return false;
    }
    return true;
  };

  const onFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return setErrors((e) => ({
        ...e,
        photo: "ફક્ત ફોટો ફાઇલ પસંદ કરો / Please choose an image file",
      }));
    if (file.size > 15 * 1024 * 1024)
      return setErrors((e) => ({
        ...e,
        photo: "ફોટો 15 MB થી નાનો હોવો જોઈએ / Photo must be under 15 MB",
      }));
    setPhotoBusy(true);
    try {
      const img = await loadPhoto(file);
      setPhoto(img);
      setTransform(NO_T);
      setErrors((e) => ({ ...e, photo: undefined }));
    } catch {
      setErrors((e) => ({
        ...e,
        photo:
          "આ ફોટો ખોલી શકાયો નહીં, બીજો ફોટો અજમાવો / This photo could not be opened, try another",
      }));
    } finally {
      setPhotoBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const setZoom = useCallback(
    (z: number) => {
      if (!photo) return;
      setTransform((tr) => clampTransform(photo.width, photo.height, { ...tr, zoom: z }));
    },
    [photo],
  );

  const download = async () => {
    if (tpl.status !== "ready") return;
    const blob = await exportPosterJpeg(tpl.img, {
      photo,
      transform,
      name: form.full_name,
      village: form.village,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `amrut-mahotsav-2026-${form.full_name.trim().replace(/\s+/g, "-") || "poster"}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const saveAndDownload = async () => {
    if (submitting.current || photoBusy || tpl.status !== "ready" || !validateDetails()) return;
    submitting.current = true;
    setBusy(true);
    setSaveError(null);
    try {
      if (!saved) {
        const parsed = detailsSchema.parse(form);
        try {
          const res = await save.mutateAsync({ data: { ...parsed, website } });
          if (res.status === "error") {
            setSaveError(
              "વિગતો સાચવી શકાઈ નહીં; પોસ્ટર ડાઉનલોડ થશે. ફરી પ્રયાસ કરો. / Details could not be saved; your poster will download. Please try again.",
            );
          } else {
            setSaved(res.status);
            if (res.status === "created") toast.success("નોંધણી થઈ ગઈ! / Registration saved!");
          }
        } catch {
          setSaveError(
            "વિગતો સાચવી શકાઈ નહીં; પોસ્ટર ડાઉનલોડ થશે. ફરી પ્રયાસ કરો. / Details could not be saved; your poster will download. Please try again.",
          );
        }
      }
      await download();
    } catch {
      setSaveError(
        "પોસ્ટર ડાઉનલોડ થઈ શક્યું નહીં. ફરી પ્રયાસ કરો. / Poster download failed. Please try again.",
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const resetAll = () => {
    setForm(EMPTY);
    setErrors({});
    setPhoto(null);
    setTransform(NO_T);
    setSaved(null);
    setSaveError(null);
    setWebsite("");
  };

  const preview = (
    <div className="overflow-hidden rounded-xl border-4 border-gold bg-navy shadow-card">
      {tpl.status === "ready" ? (
        <PosterCanvas
          template={tpl.img}
          photo={photo}
          transform={transform}
          onTransform={setTransform}
          name={form.full_name}
          village={form.village}
          showGuide={Boolean(photo)}
          label={t("preview")}
        />
      ) : tpl.status === "loading" ? (
        <div className="flex aspect-[1755/1920] items-center justify-center gap-2 text-primary-foreground">
          <Loader2 className="size-5 animate-spin" /> {t("loading")}
        </div>
      ) : (
        <div className="flex aspect-[1755/1920] items-center justify-center p-6 text-center text-primary-foreground">
          {tpl.message}
        </div>
      )}
    </div>
  );

  const field = (
    k: keyof DetailsInput,
    label: string,
    props: React.ComponentProps<typeof Input> = {},
  ) => (
    <div className="space-y-1.5">
      <Label htmlFor={k}>{label}</Label>
      <Input
        id={k}
        required={k !== "email" && k !== "current_address"}
        value={String(form[k])}
        onChange={(e) => set(k, e.target.value)}
        aria-invalid={Boolean(errors[k])}
        aria-describedby={errors[k] ? `${k}-err` : undefined}
        className="h-11 bg-card"
        {...props}
      />
      {errors[k] && (
        <p id={`${k}-err`} className="text-sm text-destructive">
          {errors[k]}
        </p>
      )}
    </div>
  );

  const yearSelect = (k: "study_from" | "study_to", label: string) => (
    <div className="space-y-1.5">
      <Label htmlFor={k}>{label}</Label>
      <select
        id={k}
        required
        value={String(form[k])}
        onChange={(e) => set(k, e.target.value)}
        aria-invalid={Boolean(errors[k])}
        className="h-11 w-full rounded-md border border-input bg-card px-3 text-base outline-hidden focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
      >
        <option value="">{t("select")}</option>
        {YEARS.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
      {errors[k] && <p className="text-sm text-destructive">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="poster-hub min-h-screen bg-background" lang={lang}>
      <header className="bg-hero text-primary-foreground">
        <div className="mx-auto flex max-w-6xl items-start justify-between gap-4 px-4 pb-14 pt-6 sm:px-6">
          <div className="min-w-0">
            <p className="text-sm font-semibold tracking-wide text-gold">
              1952 – 2026 · શ્રી જોટાણા કેળવણી મંડળ
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">{t("title")}</h1>
            <p className="mt-2 max-w-xl text-sm text-primary-foreground/80 sm:text-base">
              {t("subtitle")}
            </p>
          </div>
          <div
            role="group"
            aria-label="Language"
            className="flex shrink-0 rounded-full border border-gold/60 p-0.5 text-sm"
          >
            {(["gu", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={`rounded-full px-3 py-1 font-semibold ${lang === l ? "bg-gold text-gold-foreground" : "text-primary-foreground/80"}`}
              >
                {l === "gu" ? "ગુજરાતી" : "English"}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto -mt-8 max-w-6xl scroll-mt-4 px-4 pb-16 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:items-start">
          <section className="relative rounded-xl bg-card p-5 shadow-card sm:p-6">
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                void saveAndDownload();
              }}
              className="space-y-5"
            >
              <fieldset disabled={busy} className="space-y-5">
                <div className="poster-spam-trap" aria-hidden="true" inert>
                  <label htmlFor="poster-website">Website (leave empty)</label>
                  <input
                    id="poster-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    maxLength={200}
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {field("full_name", t("fullName"), {
                    autoComplete: "name",
                    placeholder: "ઉ.દા. ધવલ પટેલ",
                    maxLength: 80,
                  })}
                  {field("village", t("village"), {
                    placeholder: "ઉ.દા. કડી (Kadi)",
                    maxLength: 60,
                  })}
                  {field("mobile", t("mobile"), {
                    inputMode: "numeric",
                    autoComplete: "tel-national",
                    maxLength: 10,
                    placeholder: "98XXXXXXXX",
                    onChange: (e) => set("mobile", e.target.value.replace(/\D/g, "").slice(0, 10)),
                  })}
                  {yearSelect("study_from", t("from"))}
                  {yearSelect("study_to", t("to"))}
                  {field("email", t("email"), {
                    type: "email",
                    autoComplete: "email",
                    inputMode: "email",
                    maxLength: 255,
                  })}
                  {field("current_address", t("address"), {
                    autoComplete: "street-address",
                    maxLength: 500,
                  })}
                </div>
                <input
                  ref={fileRef}
                  id="photo-input"
                  aria-label={t("upload")}
                  aria-required="true"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => void onFile(e.target.files?.[0])}
                />
                {!photo ? (
                  <label
                    htmlFor="photo-input"
                    className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center ${errors.photo ? "border-destructive" : "border-gold"} bg-secondary/40`}
                  >
                    {photoBusy ? (
                      <Loader2 className="size-10 animate-spin text-primary" />
                    ) : (
                      <ImagePlus className="size-10 text-primary" />
                    )}
                    <span className="text-lg font-semibold text-primary">{t("upload")}</span>
                    <span className="text-sm text-muted-foreground">{t("uploadHint")}</span>
                  </label>
                ) : (
                  <div className="space-y-4">
                    <p className="flex gap-2 rounded-lg bg-secondary/60 p-3 text-sm">
                      <Move className="mt-0.5 size-4 shrink-0 text-primary" />
                      {t("dragHint")}
                    </p>
                    <div className="space-y-2">
                      <Label>{t("zoom")}</Label>
                      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label="Zoom out"
                          onClick={() => setZoom(transform.zoom - 0.1)}
                        >
                          <Minus />
                        </Button>
                        <Slider
                          aria-label={t("zoom")}
                          min={1}
                          max={4}
                          step={0.01}
                          value={[transform.zoom]}
                          onValueChange={(v) => setZoom(v[0] ?? 1)}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label="Zoom in"
                          onClick={() => setZoom(transform.zoom + 0.1)}
                        >
                          <Plus />
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" variant="outline" onClick={() => setTransform(NO_T)}>
                        <RotateCcw /> {t("resetPhoto")}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => fileRef.current?.click()}
                      >
                        <ImagePlus /> {t("change")}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setPhoto(null);
                          setTransform(NO_T);
                        }}
                      >
                        <Trash2 /> {t("remove")}
                      </Button>
                    </div>
                  </div>
                )}
                {errors.photo && <p className="text-sm text-destructive">{errors.photo}</p>}
                {saved === "duplicate" && (
                  <Alert>
                    <AlertTitle>
                      આ મોબાઇલ નંબર પહેલેથી નોંધાયેલ છે / This mobile number is already registered
                    </AlertTitle>
                    <AlertDescription>
                      નવો રેકોર્ડ બનાવ્યો નથી; તમારું પોસ્ટર ડાઉનલોડ થયું છે. વિગતો સુધારવા માટે
                      શાળા કાર્યાલય / અમૃત મહોત્સવ આયોજન સમિતિનો સંપર્ક કરો.
                      <br />
                      No second record was created; your poster was downloaded. To correct your
                      details, contact the school office / Amrut Mahotsav organising committee.
                    </AlertDescription>
                  </Alert>
                )}
                {saved === "created" && (
                  <Alert>
                    <AlertTitle>નોંધણી થઈ ગઈ, આભાર! / Registered — thank you!</AlertTitle>
                    <AlertDescription>
                      તમારું પોસ્ટર ડાઉનલોડ થયું છે. મિત્રો સાથે શેર કરો. / Your poster has
                      downloaded. Share it with friends.
                    </AlertDescription>
                  </Alert>
                )}
                {saveError && (
                  <Alert variant="destructive">
                    <AlertDescription>{saveError}</AlertDescription>
                  </Alert>
                )}
                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="lg"
                    className="h-12"
                    onClick={resetAll}
                  >
                    <RotateCcw /> {t("startOver")}
                  </Button>
                  <Button
                    type="submit"
                    size="lg"
                    disabled={busy || photoBusy || tpl.status !== "ready"}
                    className="h-12 bg-gold-gradient px-6 text-gold-foreground hover:opacity-90"
                  >
                    {busy ? <Loader2 className="animate-spin" /> : <Download />} {t("download")}
                  </Button>
                </div>
              </fieldset>
            </form>
          </section>

          <aside className="lg:sticky lg:top-4" aria-label={t("preview")}>
            {preview}
          </aside>
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground">
          <span>© શ્રી જોટાણા કેળવણી મંડળ · Internal demo</span>
        </footer>
      </main>
    </div>
  );
}
