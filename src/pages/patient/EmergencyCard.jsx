import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Download,
  HeartPulse,
  LockKeyhole,
  QrCode,
  RefreshCw,
  Save,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";
import { toast } from "sonner";

import {
  getEmergencyCard,
  getEmergencyCardQr,
  updateEmergencyCard,
} from "../../services/emergencyCard";

function CardDetail({ label, value }) {
  return (
    <div>
      <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-white/45">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold tracking-wide text-white">
        {value || "—"}
      </p>
    </div>
  );
}

function formatCardStatus(isActive) {
  return isActive ? "Active" : "Inactive";
}

function EmergencyField({
  label,
  value,
  onChange,
  placeholder,
}) {
  return (
    <div>
      <label className="text-sm font-semibold text-slate-950">
        {label}
      </label>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={4}
        className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
      />
    </div>
  );
}

export default function EmergencyCard() {
  const [card, setCard] = useState(null);
  const [qrUrl, setQrUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [qrLoading, setQrLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    allergies: "",
    current_medications: "",
    emergency_notes: "",
  });

  const loadCard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getEmergencyCard();

      setCard(data);

      setForm({
        allergies: data.allergies || "",
        current_medications: data.current_medications || "",
        emergency_notes: data.emergency_notes || "",
      });
    } catch (requestError) {
      console.error("Failed to load emergency card:", requestError);

      setError(
        requestError?.response?.data?.detail ||
          "Unable to load your emergency card.",
      );
    } finally {
      setLoading(false);
    }
  };

  const loadQr = async () => {
    try {
      setQrLoading(true);

      const blob = await getEmergencyCardQr();
      const objectUrl = URL.createObjectURL(blob);

      setQrUrl((previousUrl) => {
        if (previousUrl) {
          URL.revokeObjectURL(previousUrl);
        }

        return objectUrl;
      });
    } catch (requestError) {
      console.error("Failed to load emergency QR:", requestError);

      toast.error(
        requestError?.response?.data?.detail ||
          "Unable to generate the emergency QR code.",
      );
    } finally {
      setQrLoading(false);
    }
  };

  useEffect(() => {
    loadCard();
  }, []);

  useEffect(() => {
    return () => {
      if (qrUrl) {
        URL.revokeObjectURL(qrUrl);
      }
    };
  }, [qrUrl]);

  const handleFormChange = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);

      const updatedCard = await updateEmergencyCard(form);

      setCard(updatedCard);

      setForm({
        allergies: updatedCard.allergies || "",
        current_medications: updatedCard.current_medications || "",
        emergency_notes: updatedCard.emergency_notes || "",
      });

      toast.success("Emergency information updated.");
    } catch (requestError) {
      console.error("Failed to update emergency card:", requestError);

      const message =
        requestError?.response?.data?.detail ||
        requestError?.response?.data?.allergies?.[0] ||
        requestError?.response?.data?.current_medications?.[0] ||
        requestError?.response?.data?.emergency_notes?.[0] ||
        "Unable to update emergency information.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveQr = () => {
    if (!qrUrl) {
      toast.error("Generate the emergency QR first.");
      return;
    }

    const link = document.createElement("a");

    link.href = qrUrl;
    link.download = "arovacare-emergency-qr.png";

    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  if (loading) {
    return (
      <div className="min-h-full bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          <div className="animate-pulse">
            <div className="h-5 w-48 rounded bg-slate-200" />
            <div className="mt-3 h-9 w-80 rounded bg-slate-200" />
            <div className="mt-3 h-5 max-w-2xl rounded bg-slate-200" />

            <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
              <div className="aspect-[1.586/1] rounded-4xl bg-slate-200" />
              <div className="h-72 rounded-3xl bg-slate-200" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-full bg-slate-50">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertCircle size={24} />
            </div>

            <h1 className="mt-5 text-xl font-semibold text-slate-950">
              Emergency card unavailable
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={loadCard}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!card) {
    return null;
  }

  return (
    <div className="min-h-full bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <section className="mb-8">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
            <ShieldCheck size={17} />
            Emergency Medical Card
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Your emergency identity card
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
            A secure emergency card designed to provide a controlled way to
            access limited emergency information when required.
          </p>
        </section>

        <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div>
            <div className="relative mx-auto aspect-[1.586/1] w-full max-w-2xl overflow-hidden rounded-4xl bg-slate-950 p-6 text-white shadow-2xl sm:p-8">
              <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-2xl" />

              <div className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

              <div className="relative flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                    <HeartPulse
                      size={22}
                      className="text-emerald-300"
                    />
                  </div>

                  <div>
                    <p className="text-sm font-bold tracking-wide">
                      ArovaCare
                    </p>

                    <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">
                      Emergency Medical Card
                    </p>
                  </div>
                </div>

                <div
                  className={`rounded-full border px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] ${
                    card.is_active
                      ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                      : "border-amber-400/20 bg-amber-400/10 text-amber-300"
                  }`}
                >
                  {formatCardStatus(card.is_active)}
                </div>
              </div>

              <div className="relative mt-8">
                <div className="h-9 w-12 overflow-hidden rounded-md border border-white/20 bg-linear-to-br from-slate-300 via-slate-100 to-slate-400">
                  <div className="grid h-full grid-cols-2">
                    <div className="border-r border-slate-500/30" />
                    <div />
                  </div>
                </div>
              </div>

              <div className="relative mt-5">
                <p className="font-mono text-lg tracking-[0.22em] text-white/90 sm:text-xl">
                  •••• •••• •••• ••••
                </p>
              </div>

              <div className="relative mt-6 flex items-end justify-between gap-4">
                <div className="grid grid-cols-2 gap-8">
                  <CardDetail
                    label="Card Holder"
                    value={card.patient_name}
                  />

                  <CardDetail
                    label="Status"
                    value={formatCardStatus(card.is_active)}
                  />
                </div>

                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-2">
                  {qrUrl ? (
                    <img
                      src={qrUrl}
                      alt="Emergency card QR code"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <QrCode
                      size={48}
                      className="text-slate-950"
                    />
                  )}
                </div>
              </div>

              <div className="absolute bottom-4 right-6 text-[8px] uppercase tracking-[0.2em] text-white/25">
                Secure emergency access
              </div>
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:hidden">
              <Smartphone
                size={19}
                className="mt-0.5 shrink-0 text-emerald-700"
              />

              <p className="text-xs leading-5 text-slate-500">
                Keep your emergency card accessible on your phone. The QR
                workflow uses a secure emergency endpoint rather than storing
                private medical records directly inside the QR.
              </p>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <QrCode size={22} />
              </div>

              <h2 className="mt-5 text-lg font-semibold text-slate-950">
                Emergency QR
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                The QR connects to ArovaCare's secure emergency endpoint.
                Private medical records are not embedded directly into the QR.
              </p>

              <button
                type="button"
                onClick={loadQr}
                disabled={qrLoading}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {qrLoading ? (
                  <>
                    <RefreshCw
                      size={17}
                      className="animate-spin"
                    />
                    Generating QR...
                  </>
                ) : (
                  <>
                    <QrCode size={17} />
                    {qrUrl ? "Refresh QR" : "Generate QR"}
                  </>
                )}
              </button>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <LockKeyhole size={19} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-950">
                    Controlled access
                  </h2>

                  <p className="text-xs text-slate-500">
                    Emergency information is limited by the backend workflow.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveQr}
              disabled={!qrUrl}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={17} />
              Save QR
            </button>
          </aside>
        </section>

        <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">
                Emergency information
              </h2>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                Keep these details current so the limited emergency profile
                contains relevant information.
              </p>
            </div>

            <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 sm:flex">
              <HeartPulse size={19} />
            </div>
          </div>

          <form
            onSubmit={handleSave}
            className="mt-6 space-y-5"
          >
            <EmergencyField
              label="Allergies"
              value={form.allergies}
              onChange={(value) =>
                handleFormChange("allergies", value)
              }
              placeholder="List important allergies..."
            />

            <EmergencyField
              label="Current medications"
              value={form.current_medications}
              onChange={(value) =>
                handleFormChange("current_medications", value)
              }
              placeholder="List current medications..."
            />

            <EmergencyField
              label="Emergency notes"
              value={form.emergency_notes}
              onChange={(value) =>
                handleFormChange("emergency_notes", value)
              }
              placeholder="Add other important emergency information..."
            />

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <RefreshCw
                      size={17}
                      className="animate-spin"
                    />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save emergency information
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <ShieldCheck
              size={20}
              className="text-emerald-700"
            />

            <h3 className="mt-4 font-semibold text-slate-950">
              Secure workflow
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Emergency access uses a controlled backend flow rather than
              exposing medical records in the card itself.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <Activity
              size={20}
              className="text-emerald-700"
            />

            <h3 className="mt-4 font-semibold text-slate-950">
              Limited information
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Emergency access is designed around limited, relevant
              information rather than unrestricted medical-record access.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <CheckCircle2
              size={20}
              className="text-emerald-700"
            />

            <h3 className="mt-4 font-semibold text-slate-950">
              Keep it current
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Update allergies, medications, and emergency notes whenever
              important information changes.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}