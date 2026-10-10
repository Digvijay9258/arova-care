import {
  ArrowRight,
  CalendarDays,
  FileHeart,
  MessageSquareText,
  Pill,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

const doctorFeatures = [
  {
    icon: <CalendarDays size={22} />,
    title: "Appointment Management",
    description:
      "Manage your appointments and keep your upcoming consultations organized in one place.",
  },
  {
    icon: <Users size={22} />,
    title: "Patient Management",
    description:
      "Work with patient information through structured doctor workflows and authorized access.",
  },
  {
    icon: <Stethoscope size={22} />,
    title: "Digital Consultations",
    description:
      "Support your consultation workflow through a dedicated digital healthcare experience.",
  },
  {
    icon: <FileHeart size={22} />,
    title: "Medical Records",
    description:
      "Access authorized patient medical information when it is relevant to your healthcare workflow.",
  },
  {
    icon: <Pill size={22} />,
    title: "Digital Prescriptions",
    description:
      "Create and manage digital prescriptions as part of the consultation workflow.",
  },
  {
    icon: <MessageSquareText size={22} />,
    title: "Patient Communication",
    description:
      "Communicate with patients through the platform's healthcare communication workflows.",
  },
];

function DoctorFeatureCard({ icon, title, description }) {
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

export default function ForDoctors() {
  return (
    <main className="bg-white text-slate-900">
      {/* Hero */}
      <section className="border-b border-slate-100 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 sm:px-8 lg:grid-cols-2 lg:items-center lg:px-10 lg:py-28">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800">
              <Stethoscope size={16} />
              For Doctors
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              A digital workspace designed for modern healthcare.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              ArovaCare gives doctors a structured platform for appointments,
              patients, consultations, prescriptions, authorized medical
              records, and communication.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white hover:bg-slate-800"
              >
                Get Started
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Doctor Login
              </Link>
            </div>
          </div>

          <div className="rounded-4xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="rounded-3xl bg-slate-950 p-7 text-white">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300">
                <Stethoscope size={24} />
              </div>

              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">
                Doctor Workspace
              </p>

              <h2 className="mt-3 text-2xl font-semibold">
                Everything organized around your workflow.
              </h2>

              <div className="mt-7 space-y-3">
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm font-medium text-white">
                    Appointments
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    Manage your scheduled consultations.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm font-medium text-white">
                    Patient Records
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    Work with authorized medical information.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm font-medium text-white">
                    Prescriptions
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    Manage digital prescription workflows.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Doctor Platform
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Tools built around the doctor's workflow.
          </h2>

          <p className="mt-5 leading-8 text-slate-600">
            ArovaCare brings the core digital tasks of a doctor workflow into
            one structured platform.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {doctorFeatures.map((feature) => (
            <DoctorFeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </section>

      {/* Connected Care */}
      <section className="bg-slate-950">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 sm:px-8 lg:grid-cols-2 lg:items-center lg:px-10 lg:py-24">
          <div className="text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-300">
              Connected Care
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Keep the patient relationship at the center.
            </h2>

            <p className="mt-5 leading-8 text-slate-300">
              Doctors can use ArovaCare to manage healthcare workflows while
              working with patient information through appropriate access and
              consent mechanisms.
            </p>

            <Link
              to="/security"
              className="mt-7 inline-flex items-center gap-2 font-semibold text-white hover:text-emerald-300"
            >
              Learn about security and privacy
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="rounded-4xl border border-white/10 bg-white p-7 text-slate-900">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <ShieldCheck size={23} />
              </div>

              <div>
                <h3 className="font-semibold text-slate-950">
                  Authorized Access
                </h3>

                <p className="text-sm text-slate-500">
                  Access should follow the appropriate healthcare workflow.
                </p>
              </div>
            </div>

            <div className="mt-7 space-y-4">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="font-medium text-slate-950">
                  Patient Information
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Work with relevant patient information through authorized
                  workflows.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="font-medium text-slate-950">
                  Consent-Aware Workflows
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Patient consent and controlled access are important parts of
                  information sharing.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="font-medium text-slate-950">
                  Secure Communication
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Keep patient communication within the healthcare platform
                  workflow.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Your Workflow
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            From appointment to consultation to prescription.
          </h2>

          <p className="mt-5 leading-8 text-slate-600">
            ArovaCare connects the key stages of the digital doctor workflow
            into one structured experience.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 p-6">
            <p className="text-sm font-bold text-emerald-700">01</p>

            <h3 className="mt-4 text-xl font-semibold text-slate-950">
              Appointment
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Review and manage scheduled patient appointments.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 p-6">
            <p className="text-sm font-bold text-emerald-700">02</p>

            <h3 className="mt-4 text-xl font-semibold text-slate-950">
              Consultation
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Conduct consultations and work with relevant patient
              information.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 p-6">
            <p className="text-sm font-bold text-emerald-700">03</p>

            <h3 className="mt-4 text-xl font-semibold text-slate-950">
              Prescription
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Continue the workflow with digital prescription management.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center sm:px-8 lg:py-24">
          <Stethoscope
            size={36}
            className="mx-auto text-emerald-700"
          />

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Explore the ArovaCare doctor experience.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-600">
            Create an account or sign in to continue to the ArovaCare
            platform.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3 font-semibold text-white hover:bg-slate-800"
            >
              Get Started
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-100"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}