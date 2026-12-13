# Website measurement

## September 2026 update

`assets/site.js` loads the existing GA4 property only on the live HTTPS website
(`www.vaaresources.com` and `vaaresources.com`). Local previews, file URLs and other
hosts do not load Analytics or send custom events. Email/navigation links work
without JavaScript and if Analytics is blocked.

| Event | Meaning | Parameters |
| --- | --- | --- |
| `corporate_email_click` | One activation of a corporate mailto link | `enquiry_type`, `placement`, `page_path` |
| `project_details_click` | Navigation from another page to the Holleton project page | `placement`, `page_path` |
| `fraben_details_click` | Navigation from another page to the dedicated FRABEN page | `placement`, `page_path` |

The former `investor_enquiry_click` was attached to a material/project enquiry
link, not an investment application. New clicks use `corporate_email_click`.
Historical data is left unchanged; do not interpret the old event as evidence
of an investor or an investment enquiry.

Custom event parameters contain static categories/placements and the source page
path, not the mailto address, subject, message or other enquiry content. Existing
Google Analytics page/session measurement remains in place.

## Reporting follow-up

- Keep `corporate_email_click` as the contact key event. No GA Admin settings
  are changed by this release. Verify the property's current setting separately.
- Register `enquiry_type` and `placement` as event-scoped custom dimensions in
  GA4 if those breakdowns are required in reports/explorations. Registration is
  not performed by website code and reporting is not retroactive.
- Do not mark `project_details_click` or `fraben_details_click` as business
  conversions: they measure progression to more information, not enquiries.
- Email clicks open an email application; they do not verify sending or delivery.
  Record actual enquiries separately and distinguish internal tests from visitors.
- Compare consistent date ranges, channel/landing-page performance and confirmed
  enquiries. Small samples and changing reporting windows are not proof of SEO
  uplift. Search Console query data is needed to assess search visibility.

Google references:
- https://developers.google.com/analytics/devguides/collection/ga4/event-parameters
- https://support.google.com/analytics/answer/13128484

## October 2026 follow-up

The public site now separates the FRABEN development programme from the Holleton
campaign. Contact clicks from the FRABEN page retain `enquiry_type=technical`
and use `placement=fraben_contact`. No Google Analytics Admin settings were changed.

On 17 October, Search Console in the signed-in corporate browser showed the
existing VAA URL-prefix property as requiring ownership verification, not a
performance report. Query, impression and ranking data could not be reviewed.
Finish verification using an authorised account, or obtain access to an already
verified property, before assessing search changes. No verification tokens,
DNS records or account permissions were changed in this release.

Once access is available, compare equal periods and separate branded searches
(VAA, FRABEN, Holleton, Leary's Lament) from broader gold-reprocessing searches.
Track actual enquiries separately from email clicks. At this traffic level,
monthly review is more useful than interpreting individual daily fluctuations.

## December 2026 changes

The Holleton briefing link sends one project_briefing_click with enquiry_type=briefing.
It is separate from corporate_email_click. The latter continues to cover other corporate,
technical and material enquiries. Include both when comparing total mail link activity
with earlier periods. The link opens a draft. Count incoming enquiries and meetings
separately. No names, email bodies or subjects are added to the event parameters.

New navigation events are corporate_details_click, holleton_tour_click and
assessment_details_click. Compare by page_path and placement. Home, campaign, corporate,
the November project milestone and the 121 recap all offer a briefing.

Evaluate the rollout in Search Console using the submitted canonical URLs. Compare 28-day
periods, with Australia separate, and distinguish branded queries from generic searches
for WA gold reprocessing, historic gold heaps, gold tailings assessment and stockpile
assessment. Record impressions, clicks, CTR and average position. Low-volume terms
may be omitted. Do not infer an enquiry or a ranking from a missing or isolated result.
