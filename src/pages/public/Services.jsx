import {
  ArrowRight,
  CalendarDays,
  FileHeart,
  LockKeyhole,
  MessageSquareText,
  Pill,
  QrCode,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";

const services = [
  {
    icon: CalendarDays,
    title: "Appointment management",
    description:
      "Manage healthcare appointments through a connected patient and doctor experience.",
  },
  {
    icon: Stethoscope,
    title: "Doctor consultations",
    description:
      "Support consultation workflows between patients and healthcare professionals.",
  },
  {
    icon: FileHeart,
    title: "Medical records",
    description:
      "Keep important medical information organized within your healthcare workspace.",
  },
  {
    icon: Pill,
    title: "Digital prescriptions",
    description:
      "Keep prescriptions accessible as part of your connected healthcare records.",
  },
  {
    icon: MessageSquareText,
    title: "Patient-doctor communication",
    description:
      "Enable healthcare communication through a dedicated digital workspace.",
  },
  {
    icon: QrCode,
    title: "Emergency medical card",
    description:
      "Keep important emergency medical information available through a dedicated card.",
  },
  {
    icon: LockKeyhole,
    title: "Controlled record access",
    description:
      "Support controlled access to healthcare information through permissions and consent.",
  },
  {
    icon: ShieldCheck,
    title: "Security & account protection",
    description:
      "Use authentication and security controls designed to protect your healthcare account.",
  },
];

function Services() {
  return (
    <>
      <section className="relative overflow-hidden bg-white">
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-teal-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-700">
              <ShieldCheck size={15} />
              ArovaCare services
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Healthcare tools designed around your care.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              ArovaCare brings essential healthcare workflows together
              so patients and doctors can manage care through one
              connected platform.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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

                  <h2 className="mt-5 text-base font-semibold text-slate-950">
                    {service.title}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {service.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <UserRound size={23} />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-teal-600">
              For patients
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Keep your healthcare experience organized.
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              Access the healthcare tools you need from a patient
              workspace designed to keep appointments, records,
              prescriptions, communication, and emergency information
              together.
            </p>

            <Link
              to="/register"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              Create your account
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="rounded-4xl border border-slate-200 bg-slate-50 p-5 sm:p-7">
            <div className="rounded-3xl bg-slate-950 p-6 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400/10 text-teal-400">
                  <FileHeart size={20} />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Patient workspace
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Your healthcare information in one place
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <ServiceRow
                  icon={<CalendarDays size={16} />}
                  label="Appointments"
                />

                <ServiceRow
                  icon={<FileHeart size={16} />}
                  label="Medical records"
                />

                <ServiceRow
                  icon={<Pill size={16} />}
                  label="Prescriptions"
                />

                <ServiceRow
                  icon={<MessageSquareText size={16} />}
                  label="Communication"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-slate-950">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_auto] lg:items-center lg:px-8 lg:py-24">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-400/10 text-teal-400">
              <Stethoscope size={24} />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-teal-400">
              For doctors
            </p>

            <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
              A connected workspace for healthcare professionals.
            </h2>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
              Manage appointments, patients, consultations,
              prescriptions, authorized medical-record access,
              communication, and professional workflows from one
              workspace.
            </p>
          </div>

          <Link
            to="/for-doctors"
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-teal-500 px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
          >
            Explore doctor services
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="bg-teal-50">
        <div className="mx-auto max-w-4xl px-5 py-16 text-center sm:px-6 sm:py-20">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-teal-600 shadow-sm">
            <ShieldCheck size={23} />
          </div>

          <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Healthcare should feel connected without losing control.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            ArovaCare combines healthcare workflows with access
            controls and privacy-focused features to support a more
            thoughtful digital care experience.
          </p>

          <Link
            to="/security"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Explore security
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}

function ServiceRow({ icon, label }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/4 px-4 py-3">
      <div className="text-teal-400">{icon}</div>

      <span className="text-sm text-slate-300">{label}</span>

      <div className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-400" />
    </div>
  );
}

export default Services;