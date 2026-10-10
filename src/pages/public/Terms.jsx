import {
  ArrowRight,
  FileCheck2,
  LockKeyhole,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

const sections = [
  {
    id: "acceptance",
    title: "1. Acceptance of These Terms",
    content: [
      "By accessing or using ArovaCare, you agree to use the platform in accordance with these Terms & Conditions and applicable laws.",
      "If you do not agree with these terms, you should not use the relevant ArovaCare services.",
    ],
  },
  {
    id: "service",
    title: "2. About the Service",
    content: [
      "ArovaCare is a digital healthcare platform designed to support healthcare-related workflows for patients, doctors, and authorized platform users.",
      "Depending on the account type and available features, the platform may provide functionality for appointments, consultations, medical records, prescriptions, communication, notifications, security controls, and related healthcare workflows.",
      "Features may change, be improved, or become unavailable as the platform develops.",
    ],
  },
  {
    id: "accounts",
    title: "3. Accounts and Account Security",
    content: [
      "You are responsible for providing accurate information when creating and maintaining your account.",
      "You are responsible for protecting your login credentials and for activity carried out through your account, subject to applicable law.",
      "You should promptly report suspected unauthorized access, compromised credentials, or other security concerns through the appropriate ArovaCare support channel.",
    ],
  },
  {
    id: "healthcare",
    title: "4. Healthcare Information",
    content: [
      "ArovaCare may provide tools for managing healthcare information, but users remain responsible for the information they enter, upload, or share through the platform.",
      "Patients should carefully consider what information they provide and with whom they authorize access.",
      "Doctors and other authorized users should only access and use patient information for appropriate purposes within the applicable healthcare workflow.",
    ],
  },
  {
    id: "doctor",
    title: "5. Doctor and Healthcare Professional Accounts",
    content: [
      "Healthcare professionals are responsible for using ArovaCare in accordance with their professional responsibilities and applicable laws and regulations.",
      "Doctor-facing features are intended to support digital healthcare workflows and do not replace the professional judgment or responsibilities of a healthcare professional.",
      "Doctors should ensure that information entered into the platform is appropriate and accurate to the best of their knowledge.",
    ],
  },
  {
    id: "patient",
    title: "6. Patient Responsibilities",
    content: [
      "Patients are responsible for providing appropriate information and reviewing their account and healthcare information where applicable.",
      "Patients should use available consent and access controls carefully and should not knowingly provide unauthorized access to another person.",
      "ArovaCare should not be used as a substitute for seeking urgent or emergency medical care when immediate professional assistance is required.",
    ],
  },
  {
    id: "access",
    title: "7. Access, Consent, and Permissions",
    content: [
      "ArovaCare includes workflows intended to support controlled access to healthcare information.",
      "Access to information may depend on user roles, authorization, permissions, consent, and the specific feature being used.",
      "Users must not attempt to bypass access controls or access information that they are not authorized to access.",
    ],
  },
  {
    id: "acceptable-use",
    title: "8. Acceptable Use",
    content: [
      "You must use ArovaCare only for lawful and legitimate purposes.",
      "You must not attempt to interfere with the platform, bypass security controls, access another user's account, or obtain information without authorization.",
      "You must not knowingly upload malicious software, harmful content, or information intended to compromise the platform or another user's security.",
    ],
  },
  {
    id: "privacy",
    title: "9. Privacy",
    content: [
      "The handling of personal and healthcare-related information is described in the ArovaCare Privacy Policy.",
      "By using ArovaCare, you should review the Privacy Policy so that you understand the general approach to information handling, access, security, and privacy.",
    ],
  },
  {
    id: "security",
    title: "10. Security",
    content: [
      "ArovaCare is designed with security-aware workflows that may include authentication controls, controlled access, consent workflows, multi-factor authentication where available, and security activity visibility.",
      "Users must not attempt to disable, bypass, or interfere with security mechanisms.",
      "No internet-connected service can guarantee absolute security, so users should also follow reasonable account-security practices.",
    ],
  },
  {
    id: "availability",
    title: "11. Availability and Changes",
    content: [
      "ArovaCare may modify, update, suspend, or discontinue particular features or services as the platform evolves.",
      "Service availability may also be affected by maintenance, technical problems, security events, infrastructure issues, or circumstances outside reasonable control.",
    ],
  },
  {
    id: "medical-emergency",
    title: "12. Medical Emergencies",
    content: [
      "ArovaCare is not intended to replace emergency medical services or immediate professional medical assistance.",
      "If you are experiencing a medical emergency, contact the appropriate local emergency service or seek immediate professional medical attention.",
      "Information available through an Emergency Medical Card should not be treated as a guarantee that emergency personnel will access or rely on that information.",
    ],
  },
  {
    id: "intellectual-property",
    title: "13. Intellectual Property",
    content: [
      "The ArovaCare platform, interface, branding, software, and related materials may be protected by applicable intellectual property laws.",
      "Except where expressly permitted, you must not copy, modify, distribute, reverse engineer, or otherwise misuse protected parts of the platform.",
    ],
  },
  {
    id: "termination",
    title: "14. Account Suspension or Termination",
    content: [
      "Access to an account or feature may be restricted, suspended, or terminated where appropriate, including in connection with security concerns, misuse, violations of these terms, or operational requirements.",
      "Where applicable, account closure and information handling will be subject to the Privacy Policy and relevant legal or operational requirements.",
    ],
  },
  {
    id: "liability",
    title: "15. Limitations and Disclaimers",
    content: [
      "ArovaCare provides digital healthcare-related tools and workflows. The availability of a platform feature does not itself constitute medical advice, diagnosis, treatment, or a guarantee of a particular healthcare outcome.",
      "To the extent permitted by applicable law, ArovaCare and its operators will not be responsible for losses arising from misuse of the platform, unauthorized account activity caused by failure to protect credentials, or circumstances outside reasonable control.",
      "Nothing in these terms is intended to exclude or limit rights or responsibilities that cannot legally be excluded or limited.",
    ],
  },
  {
    id: "changes",
    title: "16. Changes to These Terms",
    content: [
      "These Terms & Conditions may be updated as ArovaCare develops its services, introduces new features, or changes its operational practices.",
      "Updated terms should be made available through the appropriate ArovaCare channels. Continued use of the platform after applicable changes may be subject to the updated terms.",
    ],
  },
];

function TermsSection({ id, title, content }) {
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

export default function Terms() {
  return (
    <main className="bg-white text-slate-900">
      {/* Hero */}
      <section className="border-b border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-10 lg:py-20">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <FileCheck2 size={28} />
          </div>

          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Legal
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Terms & Conditions
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
            These terms describe the general rules for using the ArovaCare
            platform and its healthcare-related digital workflows.
          </p>

          <p className="mt-5 text-sm text-slate-500">
            Last updated: September 2026
          </p>
        </div>
      </section>

      {/* Content */}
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
                Use the platform responsibly
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Protect your account and use healthcare information only within
                the access and authorization available to you.
              </p>
            </div>
          </aside>

          {/* Terms */}
          <div className="max-w-3xl space-y-12">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-950">
                    Important information
                  </h2>

                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    These terms are a product-facing legal draft and should be
                    reviewed and finalized against ArovaCare's actual
                    production operations, legal entity information,
                    jurisdiction, and applicable law before production use.
                  </p>
                </div>
              </div>
            </div>

            {sections.map((section) => (
              <TermsSection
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
                Questions About These Terms
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                Questions about these Terms & Conditions should be directed to
                the official ArovaCare support or legal contact channel once
                that channel has been finalized.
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
          <h2 className="text-3xl font-bold tracking-tight text-slate-950">
            Review ArovaCare's privacy approach
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600">
            Learn how privacy, access, consent, and security are addressed
            across the platform.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/privacy-policy"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3 font-semibold text-white hover:bg-slate-800"
            >
              Privacy Policy
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/security"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-100"
            >
              Security & Privacy
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}