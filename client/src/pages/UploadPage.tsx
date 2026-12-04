import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { uploadPartyPhoto } from "../api";
import { compressPhoto } from "../compress";
import { SchoolLogo } from "../components/SchoolLogo";

type Step = "form" | "compressing" | "uploading" | "done" | "error";

const PARTY_CHARACTERS = [
  { src: "/characters/festive-elephant.png", alt: "Elephant with a Christmas gift" },
  { src: "/characters/festive-warthog.png", alt: "Warthog in a Santa hat" },
  { src: "/characters/festive-springbok.webp", alt: "Springbok leaping with jingle bells" },
] as const;

type HuntPoster = "elf" | "duck";

const HUNT_POSTERS: Record<
  HuntPoster,
  { src: string; title: string; ariaLabel: string; alt: string }
> = {
  elf: {
    src:
      "/characters/" +
      encodeURIComponent("Pieter-Key\u2019s Great Christmas Elf Hunt.webp"),
    title: "The Great Pieter-Key Elf Hunt",
    ariaLabel: "The Great Pieter-Key Elf Hunt poster",
    alt: "The Great Pieter-Key Elf Hunt poster. Find him, snap a selfie, hide him, and leave a clue.",
  },
  duck: {
    src:
      "/characters/" + encodeURIComponent("Christmas Duck Hunt Poster.webp"),
    title: "Christmas Duck Hunt",
    ariaLabel: "Christmas Duck Hunt poster",
    alt: "Christmas Duck Hunt poster. Find the tiny ducks hidden around the party and win a prize.",
  },
};

/** Set to true to show elf / duck hunt poster buttons on the upload page. */
const SHOW_HUNT_POSTERS = false;

export function UploadPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [staffName, setStaffName] = useState("");
  const [caption, setCaption] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [step, setStep] = useState<Step>("form");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [openPoster, setOpenPoster] = useState<HuntPoster | null>(null);

  useEffect(() => {
    if (!openPoster) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenPoster(null);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openPoster]);

  function onPickPhoto() {
    fileInputRef.current?.click();
  }

  async function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    try {
      const compressed = await compressPhoto(file);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(compressed));
      setSelectedFile(compressed);
    } catch {
      setError("Could not prepare that photo. Try another image.");
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!selectedFile || step === "uploading" || step === "compressing") return;

    const name = staffName.trim();
    if (!name) {
      setError("Your name is compulsory.");
      return;
    }

    setError(null);
    setStep("uploading");
    try {
      const result = await uploadPartyPhoto(name, caption.trim(), selectedFile);
      setSuccessMessage(result.message);
      setStep("done");
      setSelectedFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      setCaption("");
    } catch (err) {
      setStep("error");
      setError(err instanceof Error ? err.message : "Upload failed");
    }
  }

  function resetForAnother() {
    setStep("form");
    setError(null);
    setSuccessMessage(null);
  }

  const busy = step === "uploading" || step === "compressing";

  return (
    <div className="page-shell-upload bg-party-mesh mx-auto flex h-dvh max-h-dvh max-w-lg flex-col overflow-hidden">
      <header className="shrink-0 text-center">
        <SchoolLogo
          variant="navy"
          size="sm"
          className="mx-auto !h-10 w-auto sm:!h-14"
        />
        <p className="mt-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-sp-red">
          Staff Christmas party
        </p>
        <h1 className="mt-0.5 font-[family-name:var(--font-display)] text-2xl leading-tight text-navy-950">
          Share the moment
        </h1>
        <p className="mt-1 text-xs leading-snug text-navy-800/70">
          Snap a selfie or party pic. An organiser approves it before it hits the
          big screen.
        </p>
        <div className="mt-2 overflow-hidden rounded-xl bg-navy-950 shadow-sm ring-1 ring-navy-900/20">
          <div className="flex items-end justify-center gap-0 bg-[radial-gradient(circle_at_50%_100%,rgba(245,197,24,0.12),transparent_55%)] px-1 pb-0.5 pt-1">
            {PARTY_CHARACTERS.map((character) => (
              <img
                key={character.src}
                src={character.src}
                alt={character.alt}
                width={160}
                height={160}
                className="h-[3.25rem] w-auto max-w-[34%] flex-1 object-contain object-bottom sm:h-[5rem]"
                loading="eager"
                decoding="async"
              />
            ))}
          </div>
        </div>
        {SHOW_HUNT_POSTERS ? (
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(Object.keys(HUNT_POSTERS) as HuntPoster[]).map((key) => {
              const poster = HUNT_POSTERS[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setOpenPoster(key)}
                  className="flex min-w-0 items-center gap-1.5 rounded-xl bg-white/92 p-1.5 pr-2 text-left shadow-sm ring-1 ring-navy-900/10 active:bg-white"
                >
                  <img
                    src={poster.src}
                    alt=""
                    width={112}
                    height={160}
                    className="h-14 w-10 shrink-0 rounded-lg object-cover object-top ring-1 ring-navy-900/10"
                    loading="eager"
                    decoding="async"
                  />
                  <span className="min-w-0">
                    <span className="block font-[family-name:var(--font-display)] text-sm leading-tight text-navy-950">
                      {poster.title}
                    </span>
                    <span className="mt-0.5 block text-[0.65rem] leading-snug text-navy-800/70">
                      Tap to open
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </header>

      {step === "done" ? (
        <FormCard className="text-center">
          <p className="text-4xl" aria-hidden>
            🎄
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl text-navy-950">
            Photo sent!
          </h2>
          <p className="mt-2 text-sm text-navy-800/75">{successMessage}</p>
          <button
            type="button"
            onClick={resetForAnother}
            className="mt-6 flex min-h-14 w-full items-center justify-center rounded-2xl bg-sp-red text-lg font-semibold text-white"
          >
            Upload another
          </button>
        </FormCard>
      ) : (
        <form
          onSubmit={onSubmit}
          className="mt-2 flex min-h-0 flex-1 flex-col gap-2"
        >
          <FormCard className="shrink-0 !p-3">
            <label className="block text-xs font-semibold text-navy-900">
              Your name{" "}
              <span className="font-normal text-navy-800/55">(compulsory)</span>
            </label>
            <input
              type="text"
              name="staffName"
              autoComplete="name"
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              maxLength={80}
              required
              disabled={busy}
              className="mt-1 min-h-11 w-full rounded-xl border border-navy-900/15 px-3 text-base outline-none focus:ring-2 focus:ring-sp-gold/50"
              placeholder="e.g. Alex"
            />

            <label className="mt-2 block text-xs font-semibold text-navy-900">
              Caption{" "}
              <span className="font-normal text-navy-800/55">(optional)</span>
            </label>
            <textarea
              name="caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              maxLength={280}
              rows={2}
              disabled={busy}
              className="mt-1 w-full resize-none rounded-xl border border-navy-900/15 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sp-gold/50"
              placeholder="What's happening?"
            />
          </FormCard>

          <FormCard className="flex min-h-0 flex-1 flex-col !p-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={onFileChange}
            />

            {previewUrl ? (
              <div className="min-h-0 flex-1 overflow-hidden rounded-xl ring-2 ring-sp-gold/40">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-full max-h-[7.5rem] w-full object-cover sm:max-h-32"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={onPickPhoto}
                disabled={busy}
                className="flex min-h-[5.25rem] w-full flex-1 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-sp-red/35 bg-sp-red/5 px-2 text-navy-900 active:bg-sp-red/10"
              >
                <span className="text-2xl leading-none" aria-hidden>
                  📷
                </span>
                <span className="text-center text-sm font-semibold leading-snug">
                  Take photo or upload
                </span>
              </button>
            )}

            {previewUrl ? (
              <button
                type="button"
                onClick={onPickPhoto}
                disabled={busy}
                className="mt-1.5 min-h-9 w-full rounded-lg bg-navy-900/8 text-xs font-semibold text-navy-900"
              >
                Change photo
              </button>
            ) : null}
          </FormCard>

          {error ? (
            <p className="shrink-0 rounded-lg bg-red-50 px-2 py-2 text-xs text-red-800">
              {error}
            </p>
          ) : null}

          <div className="shrink-0 pt-0.5">
            <button
              type="submit"
              disabled={!selectedFile || busy}
              className="flex min-h-12 w-full items-center justify-center rounded-xl bg-sp-red px-4 text-lg font-bold tracking-tight text-white shadow-[0_6px_20px_rgba(230,30,38,0.45)] ring-2 ring-sp-red-dark/40 enabled:active:bg-sp-red-dark disabled:bg-navy-900/15 disabled:text-navy-950 disabled:shadow-none disabled:ring-1 disabled:ring-navy-900/20"
            >
              {step === "uploading" ? "Uploading…" : "Send to the photo wall"}
            </button>
          </div>
        </form>
      )}

      {SHOW_HUNT_POSTERS && openPoster ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={HUNT_POSTERS[openPoster].ariaLabel}
          onClick={() => setOpenPoster(null)}
        >
          <button
            type="button"
            onClick={() => setOpenPoster(null)}
            className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] rounded-full bg-white/95 px-4 py-2 text-sm font-semibold text-navy-950 shadow-sm"
          >
            Close
          </button>
          <img
            src={HUNT_POSTERS[openPoster].src}
            alt={HUNT_POSTERS[openPoster].alt}
            className="max-h-[min(92dvh,1100px)] w-auto max-w-full rounded-lg object-contain shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      ) : null}

      <p className="shrink-0 py-1 text-center text-[0.65rem] leading-tight text-navy-800/45">
        Big screen:{" "}
        <Link to="/display" className="underline underline-offset-2">
          /display
        </Link>
        {" · "}
        <Link to="/admin" className="underline underline-offset-2">
          Organiser
        </Link>
      </p>
    </div>
  );
}

function FormCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`animate-fade-up rounded-3xl bg-white/92 p-5 shadow-sm ring-1 ring-navy-900/8 ${className}`}
    >
      {children}
    </section>
  );
}