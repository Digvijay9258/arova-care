import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FileHeart,
  LockKeyhole,
  MessageSquareText,
  QrCode,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";

const services = [
  {
    icon: CalendarDays,
    title: "Appointments",
    description:
      "Organize appointments and keep important care interactions in one place.",
  },
  {
    icon: FileHeart,
    title: "Medical records",
    description:
      "Keep your healthcare information structured and accessible when you need it.",
  },
  {
    icon: MessageSquareText,
    title: "Secure communication",
    description:
      "Support patient-doctor communication within a focused healthcare workspace.",
  },
];

const features = [
  {
    icon: ShieldCheck,
    title: "Controlled access",
    description:
      "Access to healthcare information can be managed through defined permissions and consent workflows.",
  },
  {
    icon: LockKeyhole,
    title: "Security controls",
    description:
      "Authentication, account protection, and security activity are part of the platform experience.",
  },
  {
    icon: QrCode,
    title: "Emergency medical card",
    description:
      "A dedicated emergency card provides a convenient way to surface important medical information.",
  },
];

function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-white">
        <div className="absolute left-1/2 top-0 h-128 w-lg -translate-x-1/2 rounded-full bg-teal-100/50 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl gap-14 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:py-28">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-700">
              <ShieldCheck size={15} />
              Privacy-focused healthcare
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Healthcare that puts
              <span className="block text-teal-600">
                you in control.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              ArovaCare brings patients and doctors together through
              secure digital healthcare workflows designed around
              privacy, controlled access, and better organization.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700"
              >
                Get started
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/services"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                Explore services
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  size={15}
                  className="text-teal-600"
                />
                Patient-focused access
              </div>

              <div className="flex items-center gap-2">
                <CheckCircle2
                  size={15}
                  className="text-teal-600"
                />
                Secure workflows
              </div>

              <div className="flex items-center gap-2">
                <CheckCircle2
                  size={15}
                  className="text-teal-600"
                />
                Doctor workspace
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-8 rounded-[3rem] bg-teal-100/50 blur-3xl" />

            <div className="relative rounded-4xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-200/70">
              <div className="overflow-hidden rounded-3xl bg-slate-950">
                <div className="border-b border-white/10 px-5 py-5 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        ArovaCare
                      </p>

                      <h2 className="mt-1 text-lg font-semibold text-white">
                        Your healthcare workspace
                      </h2>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400">
                      <ShieldCheck size={20} />
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 p-4 sm:grid-cols-2">
                  <WorkspaceCard
                    icon={<FileHeart size={19} />}
                    label="Medical records"
                    text="Organized & accessible"
                  />

                  <WorkspaceCard
                    icon={<CalendarDays size={19} />}
                    label="Appointments"
                    text="Manage your care"
                  />

                  <WorkspaceCard
                    icon={<MessageSquareText size={19} />}
                    label="Communication"
                    text="Patient & doctor"
                  />

                  <WorkspaceCard
                    icon={<LockKeyhole size={19} />}
                    label="Access control"
                    text="Permission-based"
                  />
                </div>

                <div className="m-4 rounded-2xl border border-teal-400/10 bg-teal-400/5 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-400/10 text-teal-400">
                      <ShieldCheck size={18} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-white">
                        Privacy at the center
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Designed around authentication, access
                        controls, consent, and secure healthcare
                        workflows.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:block lg:-left-8">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                  <UserRound size={18} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Patient-first
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Built around your care
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-600">
              What ArovaCare brings together
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Essential healthcare tools in one place
            </h2>

            <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
              From appointments and records to communication and
              access management, ArovaCare brings core healthcare
              workflows into one connected experience.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <div
                  key={service.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                    <Icon size={21} />
                  </div>

                  <h3 className="mt-5 text-lg font-semibold text-slate-950">
                    {service.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {service.description}
                  </p>

                  <Link
                    to="/services"
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 transition hover:text-teal-800"
                  >
                    Learn more
                    <ArrowRight size={15} />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <ShieldCheck size={23} />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-teal-600">
              Privacy & security
            </p>

            <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Your health information deserves thoughtful protection.
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              ArovaCare is designed with privacy and security as
              core parts of the healthcare experience rather than
              afterthoughts.
            </p>

            <Link
              to="/security"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 transition hover:text-teal-800"
            >
              Explore security & privacy
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-teal-600 shadow-sm">
                    <Icon size={19} />
                  </div>

                  <h3 className="mt-4 text-sm font-semibold text-slate-950">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-slate-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-slate-950">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-400/10 text-teal-400">
                <Stethoscope size={24} />
              </div>

              <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-teal-400">
                For healthcare professionals
              </p>

              <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
                A focused workspace for doctors.
              </h2>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                Manage appointments, patients, consultations,
                prescriptions, authorized record access, communication,
                and other professional workflows from one workspace.
              </p>
            </div>

            <Link
              to="/for-doctors"
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-teal-500 px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
            >
              Explore for doctors
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="rounded-4xl border border-teal-100 bg-teal-50 px-6 py-12 text-center sm:px-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
              The ArovaCare vision
            </p>

            <h2 className="mx-auto mt-4 max-w-3xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Better digital healthcare starts with trust.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
              We are building ArovaCare around a simple idea:
              healthcare technology should make care more connected
              without losing sight of privacy, security, and patient
              control.
            </p>

            <Link
              to="/about"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Discover ArovaCare
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto max-w-4xl px-5 py-16 text-center sm:px-6 sm:py-20">
          <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Ready to get started?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Create your ArovaCare account and explore a more organized,
            privacy-focused healthcare experience.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700"
            >
              Create your account
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function WorkspaceCard({ icon, label, text }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/4 p-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-400/10 text-teal-400">
        {icon}
      </div>

      <p className="mt-4 text-sm font-medium text-white">
        {label}
      </p>

      <p className="mt-1 text-xs text-slate-500">{text}</p>
    </div>
  );
}

export default Home;