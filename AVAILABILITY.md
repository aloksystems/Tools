# Phase 1 availability notes

This inventory describes the repository. A Git push does not prove that separately hosted services run this revision. Hosting configuration, edge limits, provider quotas and production traffic have not been verified.

| Component | Dependency and availability boundary |
|---|---|
| Home, directories, text, image, PDF and converter tools | Static hosting and browser resources. Local processing does not consume a shared API budget. Some tools also load assets, models or libraries. Service workers in PDF Tools, Age Calculator and Work Hour fetch page resources. |
| Feedback, Android catalogue and desktop downloads | FormSubmit, configured feedback endpoint and external downloads. Submission and downloads require connectivity. |
| Temp Mail | Guerrilla Mail and Mail.tm. Inbox requests share work, respect visible Retry-After values and use 5 to 80 second backoff. Individual requests time out after 15 seconds. Hidden tabs skip automatic checks while the waiting deadline continues. |
| Background Remover, AI Chat and YouTube Thumbnails | remove.bg, selected AI services and YouTube respectively. Each provider controls its own quota. Desktop background removal offers local processing. |
| Google Form Builder | Google Apps Script, Forms and Sheets. Quotas and execution limits are controlled by the Google deployment. |
| Global Chat, Habit Tracker and MyFinance | Firebase services. MyFinance offers cloud sync. Monitor usage and storage on each deployed project. |
| Task Manager | Separate app with Supabase. Monitor database and authentication quotas on its deployment. |
| BS Studio | Express, AI providers and hosting. The general API limiter now precedes JSON parsing. Health checks remain independent. AI calls have their own limiter. The default in-process counters are not shared between instances. |
| SnapShare | Browser calls the same-origin API unless configured otherwise. Verify the deployed route or proxy, including cookies. Vercel Blob and Upstash Redis are optional in source. In-memory storage alone cannot persist reliably across instances or restarts. |

## SnapShare capacity

- The browser sends files in pairs. One API instance admits eight simultaneous raw uploads. Excess work returns 503 with a retry delay. These are initial bounds, not measured production capacity.
- Each file is limited to 15 MiB server-side. Transfer JSON is bounded at 20 MiB plus 64 KiB for metadata, including inline base64. Without Blob, split large transfers into smaller links. Provider limits can be lower.
- SNAPSHARE_UPLOADS_PER_MINUTE is optional. Set a positive integer on the API deployment based on actual usage and provider budget. Leaving it blank disables the fixed-minute cap. It counts admitted upload attempts, not users or downloads. With Upstash configured, the counter is shared across instances using the same database. Otherwise it resets with the process. Use separate databases for staging and production.
- Redis has an 8 second request timeout. File reads from storage have a 30 second timeout. Browser API and upload requests have 60 and 120 second deadlines respectively. A client timeout does not guarantee server cancellation.
- Track 429, 503, timeouts, storage use and latency separately. If normal traffic is affected, review provider capacity and lower per-client concurrency before increasing deployment limits. A busy response should not invalidate a share.

## Repeatable checks

Run node --test scripts/availability.test.mjs on Node 26. The tests use synthetic inputs and no provider credentials. With dependencies installed, run npm --prefix snapshare run lint and npm --prefix bs-studio test. Confirm homepage search, stale inbox preservation, busy and expired share views, and mobile widths with local browser fixtures. Validate deployment routing and provider dashboards separately before claiming a site-wide limit.
