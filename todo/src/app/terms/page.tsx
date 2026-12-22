import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms governing your use of Task Manager.",
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  return (
    <main className="legal-page">
      <div className="legal-shell">
        <Link href="/" className="legal-back">← Back to home</Link>
        <h1>Terms of Service</h1>
        <p className="legal-updated">Last updated: December 2026</p>

        <h2>1. Acceptance</h2>
        <p>By creating an account or using Task Manager, you agree to these terms.</p>

        <h2>2. The service</h2>
        <p>
          Task Manager is a personal productivity tool for managing tasks, links, notes, environment variables, and
          credentials. It is provided free of charge and &quot;as is&quot;.
        </p>

        <h2>3. Accounts</h2>
        <p>You are responsible for safeguarding your password and for all activity under your account.</p>

        <h2>4. Acceptable use</h2>
        <p>
          You agree not to misuse the service, attempt to disrupt it, store unlawful content, or share
          credentials of other people without their permission.
        </p>

        <h2>5. Intellectual property</h2>
        <p>You retain rights to the content you store. We claim no ownership of your data.</p>

        <h2>6. Disclaimers</h2>
        <p>
          The service is provided without warranties of any kind. We are not liable for data you choose to
          encrypt or store, nor for any loss caused by unauthorized access to your account.
        </p>

        <h2>7. Termination</h2>
        <p>You may delete your account at any time. We may suspend accounts that violate these terms.</p>

        <h2>8. Changes</h2>
        <p>We may update these terms; continued use after changes constitutes acceptance.</p>

        <h2>9. Governing law &amp; disputes</h2>
        <p>
          These terms are governed by applicable law. Disputes will be resolved amicably through our Grievance
          Officer before any formal action.
        </p>

        <h2>10. Contact</h2>
        <p>
          Questions? Contact us at <a href="mailto:support@todo.example.com">support@todo.example.com</a>.
        </p>
      </div>
    </main>
  );
}
