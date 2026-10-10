import {
  ArrowRight,
  HeartHandshake,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
const values = [
  {
    icon: <HeartHandshake size={22} />,
    title: "Patient-centered",
    description:
      "ArovaCare is designed around a clear and patient-focused healthcare experience.",
  },
  {
    icon: <ShieldCheck size={22} />,
    title: "Privacy-conscious",
    description:
      "Privacy, controlled access, consent, and security are important parts of the platform experience.",
  },
  {
    icon: <Users size={22} />,
    title: "Connected care",
    description:
      "ArovaCare connects patients and doctors through structured digital healthcare workflows.",
  },
  {
    icon: <Target size={22} />,
    title: "Purpose-driven",
    description:
      "The platform focuses on practical healthcare tools without unnecessary complexity.",
  },
];
function ValueCard({ icon, title, description }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        {icon}
      </div>

      <h3 className="mt-5 text-xl font-semibold text-slate-950">
        {title}
      </h3>

      <p className="mt-3 text-sm leading-7 text-slate-600">
        {description}
      </p>
    </div>
  );
}
function LeadershipCard({ role, description }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="flex aspect-4/3 items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm">
            <Users size={30} />
          </div>

          <p className="mt-4 text-sm text-slate-500">
            Photo will be added
          </p>
        </div>
      </div>

      <div className="p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">
          {role}
        </p>

        <h3 className="mt-2 text-xl font-semibold text-slate-950">
          ArovaCare Leadership
        </h3>

        <p className="mt-3 text-sm leading-7 text-slate-600">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <main className="bg-white text-slate-900">
      {/* Hero */}
      <section className="border-b border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:px-10 lg:py-28">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
              About ArovaCare
            </p>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Building a more connected and privacy-conscious healthcare
              experience.
            </h1>

            <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600">
              ArovaCare is a digital healthcare platform designed to bring
              patients, doctors, medical information, communication, and
              security-aware workflows together in one experience.
            </p>
          </div>
        </div>
      </section>

      {/* About ArovaCare */}
      <section className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
              About ArovaCare
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Healthcare information should be easier to manage.
            </h2>

            <div className="mt-6 space-y-5 text-base leading-8 text-slate-600">
              <p>
                ArovaCare brings important parts of the healthcare journey
                together in one digital platform.
              </p>

              <p>
                Patients can manage their healthcare information and
                interactions, while doctors can work with appointments,
                consultations, prescriptions, and authorized patient
                information.
              </p>

              <p>
                The platform is designed with a focus on patient control,
                privacy, consent, and security-aware access to healthcare
                information.
              </p>
            </div>
          </div>

          <div className="rounded-4xl bg-slate-950 p-8 text-white shadow-xl sm:p-10">
            <ShieldCheck size={36} className="text-emerald-300" />

            <h3 className="mt-6 text-2xl font-semibold">
              Built around trust and control.
            </h3>

            <p className="mt-4 leading-8 text-slate-300">
              ArovaCare is structured around healthcare workflows where
              privacy, appropriate access, and patient control matter.
            </p>

            <Link
              to="/security"
              className="mt-7 inline-flex items-center gap-2 font-semibold text-white hover:text-emerald-300"
            >
              Explore security and privacy
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Vision */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:px-10 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
              Our Vision
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              A simpler and more connected digital healthcare journey.
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              We envision a healthcare experience where patients can better
              manage their information, doctors can work with authorized
              patient data, and privacy remains an important part of every
              interaction.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Our Principles
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            What guides ArovaCare
          </h2>

          <p className="mt-5 leading-8 text-slate-600">
            These principles shape how we think about the platform and the
            healthcare workflows it supports.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <ValueCard
              key={value.title}
              icon={value.icon}
              title={value.title}
              description={value.description}
            />
          ))}
        </div>
      </section>

      {/* Leadership */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:px-10 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
              Leadership
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              The people behind ArovaCare
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Official leadership names and photographs can be added here once
              the final team information is available.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <LeadershipCard
              role="CEO"
              description="Leadership responsible for the overall direction of ArovaCare."
            />

            <LeadershipCard
              role="Founder"
              description="Leadership responsible for the founding vision and purpose of ArovaCare."
            />

            <LeadershipCard
              role="Director"
              description="Leadership responsible for strategic execution and development."
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-slate-100 bg-white">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center sm:px-8 lg:py-24">
          <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Explore ArovaCare
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-600">
            Discover the services and features designed to support a more
            connected healthcare experience.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/features"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3 font-semibold text-white hover:bg-slate-800"
            >
              Explore Features
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/services"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              View Services
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}