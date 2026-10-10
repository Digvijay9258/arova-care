import {
  Activity,
  ArrowRight,
  KeyRound,
  LockKeyhole,
  QrCode,
  ShieldCheck,
  UserCheck,
  UserRoundCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

const securityAreas = [
  {
    icon: <UserCheck size={22} />,
    title: "Controlled Access",
    description:
      "ArovaCare uses role-aware healthcare workflows so patient, doctor, and administrative experiences remain appropriately separated.",
  },
  {
    icon: <LockKeyhole size={22} />,
    title: "Consent-Based Sharing",
    description:
      "Patients can use consent and authorized-access workflows when their medical information needs to be shared.",
  },
  {
    icon: <KeyRound size={22} />,
    title: "Account Protection",
    description:
      "Account and security controls are part of the platform's approach to protecting access to sensitive healthcare information.",
  },
  {
    icon: <Activity size={22} />,
    title: "Security Activity",
    description:
      "Security-related activity can be surfaced through the platform to provide visibility into important account and security events.",
  },
  {
    icon: <QrCode size={22} />,
    title: "Emergency Medical Card",
    description:
      "A dedicated Emergency Medical Card provides a separate workflow for selected emergency information.",
  },
  {
    icon: <ShieldCheck size={22} />,
    title: "Privacy-Focused Design",
    description:
      "Privacy considerations are incorporated into medical records, access control, consent, communication, and account workflows.",
  },
];

const protectionLayers = [
  {
    number: "01",
    title: "Identity",
    description:
      "Users authenticate into their appropriate ArovaCare experience, with separate patient, doctor, and administrator workflows.",
  },
  {
    number: "02",
    title: "Authorization",
    description:
      "Healthcare information is accessed through role-aware and permission-based workflows rather than treating every user as having the same access.",
  },
  {
    number: "03",
    title: "Consent",
    description:
      "Patient control and consent are important parts of how medical-record access is intended to work between patients and doctors.",
  },
  {
    number: "04",
    title: "Visibility",
    description:
      "Security activity and administrative controls provide visibility into relevant platform events and account management.",
  },
];
function SecurityCard({ icon, title, description }) {
  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        {icon}
      </div>

      <h3 className="mt-5 text-xl font-semibold text-slate-950">
        {title}
      </h3>

      <p className="mt-3 text-sm leading-7 text-slate-600">
        {description}
      </p>
    </article>
  );
}
function ProtectionRow({ number, title, description }) {
  return (
    <div className="flex gap-5 border-b border-slate-200 py-6 last:border-b-0">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-700">
        {number}
      </div>

      <div>
        <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
        <p className="mt-2 text-sm leading-7 text-slate-600">{description}</p>
      </div>
    </div>
  );
}

export default function Security() {
  return (
    <main className="bg-white text-slate-900">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-10 lg:py-28">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800">
              <ShieldCheck size={16} />
              Security & privacy
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Your health information deserves thoughtful protection.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              ArovaCare is designed around privacy, controlled access, consent,
              and security-aware healthcare workflows—so patients remain at the
              center of decisions about their information.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white transition hover:bg-slate-800"
              >
                Get started
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/privacy-policy"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Read our Privacy Policy
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-4xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <ShieldCheck size={23} />
                  </div>

                  <div>
                    <p className="font-semibold text-slate-950">
                      Privacy by design
                    </p>
                    <p className="text-sm text-slate-500">
                      Control and visibility
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Protected
                </span>
              </div>

              <div className="space-y-3 pt-5">
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
                  <UserRoundCheck
                    size={19}
                    className="text-emerald-700"
                  />
                  <span className="text-sm font-medium text-slate-700">
                    Controlled healthcare access
                  </span>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
                  <LockKeyhole
                    size={19}
                    className="text-emerald-700"
                  />
                  <span className="text-sm font-medium text-slate-700">
                    Consent-aware sharing
                  </span>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
                  <KeyRound size={19} className="text-emerald-700" />
                  <span className="text-sm font-medium text-slate-700">
                    Account security controls
                  </span>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
                  <Activity size={19} className="text-emerald-700" />
                  <span className="text-sm font-medium text-slate-700">
                    Security activity visibility
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security principles */}
      <section className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Security principles
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Security controls built into the healthcare experience
          </h2>

          <p className="mt-5 text-base leading-8 text-slate-600">
            ArovaCare brings security and privacy considerations into the
            workflows where healthcare information is created, accessed,
            shared, and managed.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {securityAreas.map((area) => (
            <SecurityCard key={area.title} {...area} />
          ))}
        </div>
      </section>

      {/* Protection model */}
      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-14 px-6 py-20 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:px-10 lg:py-24">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-300">
              A layered approach
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Protection starts with controlling who can access what.
            </h2>

            <p className="mt-5 leading-8 text-slate-300">
              Healthcare data requires more than a single security feature.
              ArovaCare's platform workflows are structured around identity,
              authorization, patient consent, and visibility.
            </p>

            <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-6">
              <div className="flex items-start gap-4">
                <LockKeyhole
                  size={22}
                  className="mt-1 shrink-0 text-emerald-300"
                />

                <div>
                  <h3 className="font-semibold text-white">
                    Patient control matters
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    Access to medical information should follow the
                    appropriate healthcare workflow rather than being treated
                    as universally available information.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-4xl border border-white/10 bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
            {protectionLayers.map((layer) => (
              <ProtectionRow key={layer.number} {...layer} />
            ))}
          </div>
        </div>
      </section>

      {/* Emergency Medical Card */}
      <section className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="grid gap-10 rounded-4xl border border-slate-200 bg-slate-50 p-8 sm:p-10 lg:grid-cols-2 lg:items-center lg:p-12">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
              <QrCode size={23} />
            </div>

            <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-950">
              Emergency information through a dedicated workflow.
            </h2>

            <p className="mt-4 leading-8 text-slate-600">
              ArovaCare includes an Emergency Medical Card designed to provide
              selected emergency information through a dedicated experience.
            </p>

            <Link
              to="/services"
              className="mt-7 inline-flex items-center gap-2 font-semibold text-slate-950 hover:text-emerald-700"
            >
              Explore platform services
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="rounded-3xl bg-slate-950 p-6 text-white">
            <QrCode size={34} className="text-emerald-300" />

            <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-slate-400">
              Emergency Medical Card
            </p>

            <p className="mt-2 text-xl font-semibold">
              Selected emergency information
            </p>

            <div className="mt-5 h-px bg-white/10" />

            <p className="mt-5 text-sm leading-7 text-slate-300">
              A dedicated experience for emergency information rather than
              unrestricted access to a patient's complete medical history.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-slate-100 bg-white">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center sm:px-8 lg:py-24">
          <ShieldCheck
            size={36}
            className="mx-auto text-emerald-700"
          />

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Privacy should be part of the healthcare experience.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-600">
            Learn more about ArovaCare and the services designed around
            connected, privacy-conscious healthcare workflows.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3 font-semibold text-white hover:bg-slate-800"
            >
              Create Your Account
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/about"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              About ArovaCare
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}