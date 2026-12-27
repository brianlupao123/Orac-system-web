import { company, divisions } from "./content.js";

// Builds the short brief a visitor can read, copy or forward for a project.
//
// It repeats only what content.js already says about the project and the division. It adds no
// performance figures, certifications or client outcomes: a procurement team may rely on this text,
// so anything new here must first be added to content.js with a source ORAC can show.
export function buildCapabilityBrief(project) {
  const division = divisions.find((d) => d.id === "engineering");
  const scope = Array.isArray(project.scope) ? project.scope : [];

  const text = [
    `*${company.name.toUpperCase()} (${company.legalName}) — PROJECT BRIEF*`,
    "",
    `*Project:* ${project.title}`,
    `*Client:* ${project.client}`,
    project.location && `*Location:* ${project.location}`,
    `*Sector:* ${project.sector}`,
    "",
    project.summary,
    scope.length > 0 && `\n*Scope of work:*\n${scope.map((s) => `• ${s}`).join("\n")}`,
    "",
    `Phone: ${company.phones[0]}`,
    `Email: ${company.emails[0]}`,
  ]
    .filter((line) => line !== false && line !== undefined)
    .join("\n");

  return {
    id: project.id,
    title: project.title,
    client: project.client,
    sector: project.sector,
    location: project.location,
    summary: project.summary,
    scope,
    capabilities: division?.highlights || [],
    text,
  };
}
