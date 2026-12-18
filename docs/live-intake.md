# Live intake verification

On 2026-12-17 the public site returned HTTP 200 and the deployed client selected demo mode. Browser receipts in this mode do not prove storage. Use only the sample button and fictional data. Never enter real personal or financial details.

For an authorized session follow the existing presentation checklist. Verify the private file, deployment versions, limited intake window, connector trial and permitted destinations before use. Record the server UUID and UTC receipt time. Replay the same request key only on retry. Confirm one private row and one EU landing row. Measure elapsed time from submitted_at through the first observed sync and prediction. Stop intake after the session. Do not infer latency from earlier tests.

The local Apps Script doubles reject nonnumeric objects before arithmetic. Browser loopback tests reject malformed IDs and timestamps and preserve the retry key. Neither test contacts the private integration. No live submission was attempted because the approved endpoint and session were unavailable. Keep the existing schema pending verified model semantics.

## Model C intake candidate 0.4.1

The client and Apps Script bundle must be released as a pair. Form schema 0.2.0 and transport 0.1.0 remain unchanged. The only model inputs collected are annual amt_income_total (1 to 10000000, hundredths) and total amt_credit (1 to 1000000, whole units). Both use the same fictional dataset units. Never convert currency, annualize again or supply an installment in place of total credit. Leave transformations to the data pipeline. The existing contract still requires the product, income category, family counts and conditional goods amount for ingestion. Exclude these from scoring. Ownership flags remain optional.

Keep intake disabled until the owner verifies the private ACL, the deployed version, limits, connector trial status and destination. Apps Script writes raw submissions. The existing Zap copies validated rows to the private export. Fivetran syncs that export to the EU landing table. Do not add parallel writers. Record a new synthetic receipt, first private row observation, Zap history run, connector sync and first warehouse observation in UTC. Reconcile by UUID before retrying. A stored receipt proves intake only. Restore the previous matched release in demo mode if validation fails.
