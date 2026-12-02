# Lead measurement

Successful website enquiries push `generate_lead` to the existing Google Tag Manager data layer only after the server confirms that the enquiry email was accepted. Parameters: `form_source` (`homepage`, `program_page`, or `contact`) and `form_name` (`callback`, `syllabus_unlock`, or `contact_form`). No names, phone numbers, email addresses, or form text are included in the event.

In GTM container `GTM-5KX59CZL`, configure one GA4 event tag for the custom event `generate_lead` and pass those two data-layer variables; ensure the GA4 configuration tag fires once on public pages. Publish the container, verify with Tag Assistant and GA4 DebugView, and mark `generate_lead` as a key event in GA4. The existing `form_start` and `form_submit` events are not confirmed leads. Enrolment payment order creation is not a completed payment or a lead submission.

The application needs server-side `EMAIL_USER` and `EMAIL_PASS` for enquiry confirmation. Email acceptance is not a guarantee of final inbox delivery. Google Sheets and WhatsApp remain optional additional destinations.

Use GA4 internal traffic rules and a tested data filter for known staff IPs, or a separate staff measurement setup; do not treat admin sessions as prospects. Verify tagging and consent on both mobile and desktop, and check redirects, cross-domain attribution, Search Console URL Inspection, and submitted sitemap after deployment. Do not put personal information into GA4 parameters or URLs.
