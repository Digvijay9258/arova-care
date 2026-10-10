import {
  ArrowRight,
  Cookie,
  FileText,
  LockKeyhole,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

const sections = [
  {
    id: "information",
    title: "1. Information We Collect",
    content: [
      "ArovaCare may collect information that you provide when creating and using an account, including account and profile information.",
      "Depending on the features you use, the platform may also process healthcare-related information that you choose to store, manage, or share through ArovaCare.",
      "Information may also be generated through your use of platform features, such as appointments, consultations, prescriptions, communications, security activity, and account settings.",
    ],
  },
  {
    id: "health-information",
    title: "2. Health and Medical Information",
    content: [
      "Healthcare information is sensitive information. ArovaCare is designed to provide structured workflows for managing medical records, prescriptions, consultations, and other healthcare-related information.",
      "You should only provide information that is appropriate for the healthcare service or feature you are using.",
      "Access to healthcare information should follow the applicable account, role, authorization, and consent workflows provided by the platform.",
    ],
  },
  {
    id: "use",
    title: "3. How Information Is Used",
    content: [
      "Information may be used to provide and operate ArovaCare services and features.",
      "This may include supporting account management, appointments, consultations, prescriptions, medical records, communication, notifications, security controls, and other platform functionality.",
      "Information may also be used to maintain platform security, investigate relevant security activity, and improve the operation of the service.",
    ],
  },
  {
    id: "access",
    title: "4. Access and Sharing",
    content: [
      "ArovaCare is designed around controlled access to healthcare information. Different users may have different permissions based on their role and the applicable healthcare workflow.",
      "Patient information should not be treated as universally accessible. Access may depend on authorization, applicable permissions, and consent-related workflows.",
      "Information may also be processed when necessary to operate the service, maintain security, or comply with applicable legal requirements.",
    ],
  },
  {
    id: "consent",
    title: "5. Consent and Patient Control",
    content: [
      "Where a platform workflow requires patient authorization or consent, ArovaCare provides mechanisms intended to support that process.",
      "Patients should review access and sharing decisions carefully before providing authorization.",
      "The availability and operation of specific consent controls may depend on the relevant ArovaCare feature and account workflow.",
    ],
  },
  {
    id: "security",
    title: "6. Security",
    content: [
      "ArovaCare is designed with security-aware workflows for account access, authorization, consent, and security activity.",
      "Security-related features may include authentication controls, multi-factor authentication where available, security activity visibility, session-related controls, and administrative security workflows.",
      "No online service can guarantee absolute security. Users should also protect their account credentials and use appropriate security practices.",
    ],
  },
  {
    id: "retention",
    title: "7. Data Retention",
    content: [
      "Information may be retained for as long as necessary to provide the relevant service, maintain appropriate records, support security, resolve disputes, or satisfy applicable legal or operational requirements.",
      "Specific retention periods may depend on the type of information and the applicable service or legal requirements.",
    ],
  },
  {
    id: "rights",
    title: "8. Your Rights and Choices",
    content: [
      "Depending on your location and applicable law, you may have rights concerning your personal information.",
      "These may include rights relating to access, correction, deletion, restriction, or other forms of control over personal information.",
      "Requests should be made through the appropriate ArovaCare support or contact channel once that channel is provided.",
    ],
  },
  {
    id: "cookies",
    title: "9. Cookies and Similar Technologies",
    content: [
      "ArovaCare may use cookies or similar technologies where necessary to support website functionality, authentication, preferences, security, or service operation.",
      "The specific technologies used may depend on the version and configuration of the platform.",
    ],
  },
  {
    id: "third-party",
    title: "10. Third-Party Services",
    content: [
      "Some ArovaCare functionality may depend on external services or infrastructure providers.",
      "Where third-party services process information on behalf of ArovaCare, their involvement should be evaluated according to the applicable service terms and privacy practices.",
    ],
  },
  {
    id: "updates",
    title: "11. Changes to This Privacy Policy",
    content: [
      "This Privacy Policy may be updated as ArovaCare develops its services, introduces new features, or changes its practices.",
      "When material changes are made, the updated policy should be made available through the appropriate ArovaCare channels.",
    ],
  },
];

function PolicySection({ id, title, content }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="text-2xl font-bold tracking-tight text-slate-950">
        {title}
      </h2>

      <div className="mt-4 space-y-4">
        {content.map((paragraph) => (
          <p
            key={paragraph}
            className="text-sm leading-8 text-slate-600 sm:text-base"
          >
            {paragraph}
          </p>
        ))}
      </div>
    </section>
  );
}

export default function PrivacyPolicy() {
  return (
    <main className="bg-white text-slate-900">
      {/* Hero */}
      <section className="border-b border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-10 lg:py-20">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <ShieldCheck size={28} />
          </div>

          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Legal
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Privacy Policy
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
            ArovaCare is designed with privacy and controlled access in mind.
            This page explains the general approach to information handled
            through the platform.
          </p>

          <p className="mt-5 text-sm text-slate-500">
            Last updated: September 2026
          </p>
        </div>
      </section>

      {/* Main content */}
      <section className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[260px_1fr]">
          {/* Sidebar */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm font-semibold text-slate-950">
                On this page
              </p>

              <nav className="mt-4 space-y-1">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="block rounded-xl px-3 py-2 text-sm leading-6 text-slate-600 transition hover:bg-white hover:text-emerald-700"
                  >
                    {section.title.replace(/^\d+\.\s/, "")}
                  </a>
                ))}
              </nav>
            </div>

            <div className="mt-5 rounded-3xl border border-emerald-100 bg-emerald-50 p-5">
              <LockKeyhole size={21} className="text-emerald-700" />

              <p className="mt-4 text-sm font-semibold text-slate-950">
                Privacy matters
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Healthcare information is sensitive, so access and sharing
                should be handled carefully.
              </p>
            </div>
          </aside>

          {/* Policy */}
          <div className="max-w-3xl space-y-12">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                  <FileText size={21} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-950">
                    About this policy
                  </h2>

                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    This policy describes the general privacy approach for
                    ArovaCare. It should be reviewed and finalized against the
                    actual production data flows, applicable laws, and
                    organizational requirements before being used as a final
                    legal document.
                  </p>
                </div>
              </div>
            </div>

            {sections.map((section) => (
              <PolicySection
                key={section.id}
                id={section.id}
                title={section.title}
                content={section.content}
              />
            ))}

            {/* Contact */}
            <section className="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
                <UserCheck size={21} />
              </div>

              <h2 className="mt-5 text-2xl font-bold text-slate-950">
                Privacy Questions
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                If you have questions about this Privacy Policy or ArovaCare's
                handling of personal information, use the official support or
                privacy contact channel provided by ArovaCare.
              </p>

              <p className="mt-3 text-sm text-slate-500">
                Official contact details can be added here once finalized.
              </p>
            </section>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center sm:px-8 lg:py-20">
          <Cookie size={32} className="mx-auto text-emerald-700" />

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-slate-950">
            Learn more about ArovaCare
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600">
            Explore our platform, security approach, and terms before creating
            an account.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/security"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3 font-semibold text-white hover:bg-slate-800"
            >
              Security & Privacy
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/terms"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-100"
            >
              Terms & Conditions
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}