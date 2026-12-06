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
		const payload = await response.json().catch(() => null) as { url?: string } | null;
		if (!response.ok || !payload?.url) return Response.redirect(new URL("/login?error=google_unavailable", request.url), 303);
		const providerURL = new URL(payload.url);
		if (providerURL.protocol !== "https:") return Response.redirect(new URL("/login?error=google_unavailable", request.url), 303);
		const result = Response.redirect(providerURL, 303);
		setCookieHeaders(response.headers, result.headers);
		return result;
	} catch {
		return Response.redirect(new URL("/login?error=google_unavailable", request.url), 303);
	}
};
