export function trackLead(source: "homepage" | "program_page" | "contact", form: string) {
  if (typeof window === "undefined") return;
  const analytics = window as unknown as { dataLayer?: Array<Record<string, unknown>> };
  analytics.dataLayer = analytics.dataLayer || [];
  analytics.dataLayer.push({ event: "generate_lead", form_source: source, form_name: form });
}
