import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Task Manager collects, uses, and protects your data.",
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <div className="legal-shell">
        <Link href="/" className="legal-back">← Back to home</Link>
        <h1>Privacy Policy</h1>
        <p className="legal-updated">Last updated: December 2026</p>

        <h2>1. What we collect</h2>
        <p>
          We collect the minimum needed to operate the service: your email address and a password hash
          (managed by Supabase Auth), and the data you store in your account — tasks, links, notes,
          environment variables, API configurations, and encrypted credentials.
        </p>

        <h2>2. Why we process data</h2>
        <p>Your data is used solely to provide the features you use. We do not sell your data.</p>

        <h2>3. Storage &amp; retention</h2>
        <p>
          Data is stored in our Supabase-hosted PostgreSQL database. We retain your data until you delete
          it or your account. Credential passwords and vault values are encrypted before storage.
        </p>

        <h2>4. Sharing</h2>
        <p>We share data only with our infrastructure providers (e.g. Supabase) needed to run the service.</p>

        <h2>5. Cookies &amp; analytics</h2>
        <p>
          We use a session cookie to keep you signed in. Optional, anonymous analytics (Google Analytics and
          Microsoft Clarity) are only loaded after you explicitly accept them via the consent banner.
        </p>

        <h2>6. Minors</h2>
        <p>This service is intended for users aged 18 and older. If you are under 18, you may use it only with a parent or guardian&apos;s consent.</p>

        <h2>7. Your rights</h2>
        <p>
          You can access, correct, export, or delete your data at any time. You can delete your account and all
          associated data from the app (Sidebar → Delete account).
        </p>

        <h2>8. Data breach</h2>
        <p>
          If we become aware of a data breach that affects your personal data, we will notify you by email and
          take reasonable steps to protect your information.
        </p>

        <h2>9. Grievance officer</h2>
        <p>
          For privacy or data-related concerns, contact our Grievance Officer at{" "}
          <a href="mailto:grievance@todo.example.com">grievance@todo.example.com</a>.
        </p>
      </div>
    </main>
  );
}
