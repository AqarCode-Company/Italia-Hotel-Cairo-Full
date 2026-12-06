#!/usr/bin/env node
/**
 * Applies Supabase Auth email settings (custom SMTP, Site URL and redirect
 * URLs) through the Supabase Management API.
 *
 * Usage:
 *   node --env-file=.env scripts/configure-auth-smtp.mjs --dry-run
 *   node --env-file=.env scripts/configure-auth-smtp.mjs
 *
 * Requires Node 20+ for the built-in fetch. Only the variables listed in
 * .env.example are read; nothing is written to disk.
 */

const API_BASE = "https://api.supabase.com/v1";

const PAYLOAD_VARS = [
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_USER",
  "SMTP_PASS",
  "SMTP_FROM_EMAIL",
  "SMTP_FROM_NAME",
  "SITE_URL",
];

function readEnv(name) {
  const value = process.env[name];
  return typeof value === "string" ? value.trim() : "";
}

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

function parsePort(raw) {
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`SMTP_PORT must be a whole number between 1 and 65535 (received "${raw}").`);
  }
  return port;
}

function normalizeSiteUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`SITE_URL must be an absolute URL (received "${raw}").`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`SITE_URL must use http or https (received "${raw}").`);
  }
  return raw.replace(/\/+$/, "");
}

function buildRedirectList(siteUrl, extraRedirectUrls) {
  const urls = [`${siteUrl}/auth/callback`];
  for (const entry of extraRedirectUrls.split(",")) {
    const value = entry.trim();
    if (value) urls.push(value);
  }
  return [...new Set(urls)].join(",");
}

function buildPayload() {
  const siteUrl = normalizeSiteUrl(readEnv("SITE_URL"));
  return {
    external_email_enabled: true,
    mailer_autoconfirm: false,
    smtp_admin_email: readEnv("SMTP_FROM_EMAIL"),
    smtp_host: readEnv("SMTP_HOST"),
    smtp_port: parsePort(readEnv("SMTP_PORT")),
    smtp_user: readEnv("SMTP_USER"),
    smtp_pass: readEnv("SMTP_PASS"),
    smtp_sender_name: readEnv("SMTP_FROM_NAME"),
    site_url: siteUrl,
    uri_allow_list: buildRedirectList(siteUrl, readEnv("EXTRA_REDIRECT_URLS")),
  };
}

function masked(payload) {
  return { ...payload, smtp_pass: "********" };
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const missing = PAYLOAD_VARS.filter((name) => !readEnv(name));
  if (missing.length > 0) {
    fail(`Missing required environment variables: ${missing.join(", ")}`);
    return;
  }

  const projectRef = readEnv("SUPABASE_PROJECT_REF");
  const accessToken = readEnv("SUPABASE_ACCESS_TOKEN");
  if (!dryRun) {
    const missingApi = [
      ...(accessToken ? [] : ["SUPABASE_ACCESS_TOKEN"]),
      ...(projectRef ? [] : ["SUPABASE_PROJECT_REF"]),
    ];
    if (missingApi.length > 0) {
      fail(`Missing required environment variables: ${missingApi.join(", ")}`);
      return;
    }
  }

  const payload = buildPayload();

  if (dryRun) {
    const ref = projectRef || "<SUPABASE_PROJECT_REF>";
    console.log(`PATCH ${API_BASE}/projects/${ref}/config/auth`);
    console.log(JSON.stringify(masked(payload), null, 2));
    return;
  }

  const response = await fetch(
    `${API_BASE}/projects/${encodeURIComponent(projectRef)}/config/auth`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  const text = await response.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!response.ok) {
    const message =
      body && typeof body === "object" && typeof body.message === "string"
        ? body.message
        : typeof body === "string" && body
          ? body
          : response.statusText || "Unknown error";
    fail(`Supabase API error (HTTP ${response.status}): ${message}`);
    return;
  }

  console.log(`Updated Supabase Auth settings for project ${projectRef}.`);
  console.log(`Site URL: ${payload.site_url}`);
  console.log(`Redirect URLs: ${payload.uri_allow_list}`);
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});
