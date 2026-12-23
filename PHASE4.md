# ElseAI privacy and security release checks

## Before release

- Confirm the operator's legal identity, address and monitored grievance contact. The public notice uses the existing support mailbox. Confirm who handles requests and document identity checks, response deadlines and escalation routes.
- Inventory retention and deletion for hosting logs, mail, accounts, uploaded media, backups and processor copies. Publish verified periods or criteria, applicable processing grounds, international transfers and rights information for the jurisdictions served. Check the Indian [DPDP enforcement timeline](https://www.meity.gov.in/documents/act-and-policies/enforcement-timeline-for-the-dpdp-act-2025-gDOxUjMtQWa) and [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/) with counsel.
- Review whether minors can use each hosted service and whether age assurance or verified parental permission is required. The notice alone does not verify age. Avoid collecting birth dates without a defined purpose.
- Check production network requests and cookies in a fresh browser, including hosting integrations. Before adding optional tracking, block it until a choice is saved, offer equally accessible reject, manage and accept controls, and allow withdrawal. Keep marketing permission separate.
- Serve over HTTPS. Configure nosniff, appropriate frame restrictions, Referrer-Policy and Permissions-Policy as HTTP headers on each deployment. Test camera and microphone features before restricting permissions. A homepage meta policy cannot set response headers for other apps.
- Install updated lockfiles with npm ci. Verify SnapShare uses a private store before updating the API. Test creation, viewing, revocation, expiration and provider cleanup with disposable files. Check cleanup logs and verify removal of abandoned uploads. Public objects need separate migration or removal.
- Test Firebase policies locally with Java 21, Firebase CLI and MyFinance dependencies using the command below. The demo combines rules from two independent deployments. Never deploy this combined configuration. Storage rules check declared MIME type and size, not image bytes.

```sh
firebase emulators:exec --project demo-elseai --config firebase.demo.json --only firestore,storage "node scripts/firebase-emulator.mjs"
```

## Incident response

1. Record discovery time in UTC, reporter, affected deployments and suspected data categories. Assign an incident lead and privacy contact immediately. Keep evidence in restricted storage outside this repository. Exclude raw tokens, messages and user files from routine logs.
2. Contain the exposure. Suspend affected writes or sharing, revoke affected grants and credentials, restrict public objects, and contact the relevant provider. Preserve evidence before cleanup.
3. Identify affected users, time range, recipients, likely harm and countries. With legal counsel, assess notification duties immediately and record deadlines and the reason for each decision. Under GDPR Article 33, where applicable, notify the authority without undue delay and where feasible within 72 hours of awareness unless risk is unlikely. Assess high-risk individual notices under Article 34. Check Indian reporting obligations independently.
4. Use verified contact channels for required notices. Explain what happened, likely consequences, actions taken, practical protective steps and how to reach the response team. Track delivery and follow-up.
5. Restore service after reproducing and fixing the cause with synthetic data. Verify permission boundaries and cleanup, monitor for recurrence and record corrective actions, owners and review dates.
