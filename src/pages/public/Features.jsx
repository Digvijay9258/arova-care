import {
  Activity,
  ArrowRight,
  Bell,
  FileHeart,
  KeyRound,
  LockKeyhole,
  MessageSquareText,
  QrCode,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

const featureGroups = [
  {
    icon: FileHeart,
    title: "Medical records",
    description:
      "Keep healthcare information organized within a connected digital workspace.",
  },
  {
    icon: UserCheck,
    title: "Controlled doctor access",
    description:
      "Support access to patient information through defined permissions and authorized workflows.",
  },
  {
    icon: ShieldCheck,
    title: "Consent management",
    description:
      "Consent workflows help give patients greater control over how their healthcare information is accessed.",
  },
  {
    icon: QrCode,
    title: "Emergency medical card",
    description:
      "A dedicated emergency card provides a convenient way to surface important medical information.",
  },
  {
    icon: MessageSquareText,
    title: "Secure communication",
    description:
      "Keep patient-doctor communication within the healthcare platform.",
  },
  {
    icon: Bell,
    title: "Notifications",
    description:
      "Stay informed about relevant healthcare workspace activity through notifications.",
  },
  {
    icon: LockKeyhole,
    title: "Security center",
    description:
      "Security-related account activity and controls are brought together in a dedicated experience.",
  },
  {
    icon: KeyRound,
    title: "Multi-factor authentication",
    description:
      "Additional authentication controls can help strengthen account protection.",
  },
  {
    icon: Activity,
    title: "Security activity",
    description:
      "Security activity provides visibility into relevant account and access events.",
  },
];

function Features() {
  return (
    <>
      <section className="relative overflow-hidden bg-white">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-700">
              <ShieldCheck size={15} />
              ArovaCare features
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Thoughtful features for a more connected healthcare experience.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              ArovaCare combines healthcare workflows, communication,
              privacy controls, and account security in one platform.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featureGroups.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition group-hover:bg-teal-600 group-hover:text-white">
                    <Icon size={21} />
                  </div>

                  <h2 className="mt-5 text-base font-semibold text-slate-950">
                    {feature.title}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-600">
                Built around control
              </p>

              <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Healthcare technology should work for both patients and doctors.
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                ArovaCare brings together the tools needed for everyday
                healthcare management while keeping access, privacy,
                and security as important parts of the experience.
              </p>

              <div className="mt-7 space-y-3">
                <FeaturePoint
                  icon={<FileHeart size={17} />}
                  text="Organized healthcare information"
                />

                <FeaturePoint
                  icon={<UserCheck size={17} />}
                  text="Controlled access to patient information"
                />

                <FeaturePoint
                  icon={<ShieldCheck size={17} />}
                  text="Privacy and security-focused workflows"
                />

                <FeaturePoint
                  icon={<MessageSquareText size={17} />}
                  text="Connected patient-doctor communication"
                />
              </div>
            </div>

            <div className="rounded-4xl border border-slate-200 bg-slate-950 p-4 shadow-xl shadow-slate-200/50 sm:p-6">
              <div className="rounded-3xl border border-white/5 bg-white/3 p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-white/5 pb-5">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      ArovaCare
                    </p>

                    <h3 className="mt-1 text-lg font-semibold text-white">
                      Security & access
                    </h3>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400/10 text-teal-400">
                    <LockKeyhole size={19} />
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <SecurityRow
                    icon={<UserCheck size={17} />}
                    title="Access controls"
                    description="Manage authorized access"
                  />

                  <SecurityRow
                    icon={<ShieldCheck size={17} />}
                    title="Consent workflows"
                    description="Support patient-controlled sharing"
                  />

                  <SecurityRow
                    icon={<KeyRound size={17} />}
                    title="Authentication"
                    description="Strengthen account protection"
                  />

                  <SecurityRow
                    icon={<Activity size={17} />}
                    title="Security activity"
                    description="Review relevant activity"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-teal-50">
        <div className="mx-auto max-w-4xl px-5 py-16 text-center sm:px-6 sm:py-20">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-teal-600 shadow-sm">
            <ShieldCheck size={23} />
          </div>

          <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Explore how ArovaCare approaches security.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Learn more about access control, consent, authentication,
            security activity, and the privacy-focused principles behind
            the platform.
          </p>

          <Link
            to="/security"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Security & privacy
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}

function FeaturePoint({ icon, text }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
        {icon}
      </div>

      <span className="text-sm font-medium text-slate-700">
        {text}
      </span>
    </div>
  );
}

function SecurityRow({ icon, title, description }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/3 p-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-400/10 text-teal-400">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-200">
          {title}
        </p>

        <p className="mt-0.5 text-xs text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

export default Features;