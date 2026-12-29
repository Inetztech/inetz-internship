type InternshipLead = {
  section: string;
  name?: string;
  phone?: string;
  email?: string;
  domain?: string;
  message?: string;
};

export async function sendInternshipLeadToSheet(lead: InternshipLead): Promise<void> {
  const url = process.env.GOOGLE_SHEET_WEBAPP_URL;
  if (!url) return;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...lead, source: "Internship Website" }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok || (await response.json()).status !== "success") throw new Error("Sheet did not confirm the lead");
  } catch {
    console.error("INTERN_SHET_SYNC_FAILED", lead.section);
  }
}
