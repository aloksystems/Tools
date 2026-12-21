import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  alternates: { canonical: "/privacy" },
};

const sections = [
  {
    h: "1. Data we process",
    body: [
      "Account information from Google Sign-in: your name, email address, and a unique user identifier. We never see or store your Google password.",
      "Your content: habits you create, daily check-in statuses, screen-time entries, and trading-journal entries. This data is stored in Firebase Firestore.",
    ],
  },
  {
    h: "2. How we use your data",
    body: [
      "Your data is used only to provide the app's features: showing your habit grid, charts, and trading history.",
      "We do not sell your data, do not serve ads, and do not run third-party marketing or analytics trackers.",
    ],
  },
  {
    h: "3. Storage & hosting",
    body: [
      "Data is hosted by Firebase / Google Cloud, encrypted in transit (TLS).",
      "Your data is scoped so that only your own account can read or write it.",
    ],
  },
  {
    h: "4. Sharing",
    body: [
      "We do not share your personal data with third parties, except service providers needed to operate the app (Google Authentication and Firebase).",
      "We never share data for advertising or profiling.",
    ],
  },
  {
    h: "5. Retention & deletion",
    body: [
      "Your data remains until you delete it. Deleting a habit or trade removes it permanently.",
      "To delete your whole account and all associated data, contact us using the details below.",
    ],
  },
  {
    h: "6. Your rights",
    body: [
      "You may access, correct, export, or delete your personal data at any time.",
      "Under GDPR / India's DPDP Act, you also have the right to object to processing and to lodge a complaint with your supervisory authority.",
    ],
  },
  {
    h: "7. Security",
    body: [
      "Sign-in is handled by Google authentication. Firestore rules restrict every user to their own data only.",
      "No passwords are stored by this app.",
    ],
  },
  {
    h: "8. Minors",
    body: [
      "This service is not intended for anyone under 13, or below the age of digital consent in your jurisdiction. We do not knowingly collect data from minors.",
    ],
  },
  {
    h: "9. Changes to this policy",
    body: [
      "We may update this policy from time to time. The latest version will always be available on this page.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Last updated: December 2026
        </p>
        <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          This app is a personal productivity tool. This policy explains what data we
          process and how we protect it. Contact us at{" "}
          <a href="mailto:elseaiofficial@gmail.com" className="font-medium text-accent underline">
            elseaiofficial@gmail.com
          </a>{" "}
          for any privacy request.
        </p>
      </header>

      <div className="mt-8 space-y-6">
        {sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
              {s.h}
            </h2>
            {s.body.map((p) => (
              <p
                key={p}
                className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300"
              >
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>

      <p className="mt-10 border-t border-zinc-200 pt-6 text-sm text-zinc-400 dark:border-zinc-800">
        Questions? Contact{" "}
        <a href="mailto:elseaiofficial@gmail.com" className="font-medium text-accent underline">
          elseaiofficial@gmail.com
        </a>{" "}
        · <Link href="/" className="font-medium text-accent underline">Back to app</Link>
      </p>
    </div>
  );
}
