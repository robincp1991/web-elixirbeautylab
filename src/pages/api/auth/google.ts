import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../../lib/api";
import { authApiHeaders, safeReturnPath, setCookieHeaders } from "../../../lib/auth";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
	const returnTo = safeReturnPath(new URL(request.url).searchParams.get("return_to"), "/account");
	try {
		const headers = authApiHeaders(request);
		headers.set("Content-Type", "application/json");
		const callbackURL = new URL(returnTo, request.url).toString();
		const response = await fetch(`${API_BASE_URL}/api/auth/sign-in/social`, {
			method: "POST", headers,
			body: JSON.stringify({ provider: "google", callbackURL }),
		});
		const payload = await response.json().catch(() => null) as { url?: unknown; redirect?: unknown } | null;
		if (!response.ok || typeof payload?.url !== "string") {
			console.error("Google OAuth start failed: API response", response.status);
			return Response.redirect(new URL("/login?error=google_unavailable", request.url), 303);
		}
		let providerURL: URL;
		try { providerURL = new URL(payload.url); }
		catch {
			console.error("Google OAuth start failed: API returned an invalid provider URL");
			return Response.redirect(new URL("/login?error=google_unavailable", request.url), 303);
		}
		if (providerURL.protocol !== "https:" || providerURL.hostname !== "accounts.google.com") {
			console.error("Google OAuth start failed: API returned an unexpected provider URL host", providerURL.hostname);
			return Response.redirect(new URL("/login?error=google_unavailable", request.url), 303);
		}
		const result = Response.redirect(providerURL, 303);
		setCookieHeaders(response.headers, result.headers);
		return result;
	} catch (error) {
		console.error("Google OAuth start failed while contacting the API", error instanceof Error ? error.message : "unknown error");
		return Response.redirect(new URL("/login?error=google_unavailable", request.url), 303);
	}
};
