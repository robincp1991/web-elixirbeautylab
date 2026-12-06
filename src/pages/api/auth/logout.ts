import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../../lib/api";
import { authApiHeaders, setCookieHeaders } from "../../../lib/auth";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
	const headers = authApiHeaders(request);
	try {
		const response = await fetch(`${API_BASE_URL}/api/auth/sign-out`, { method: "POST", headers });
		const result = Response.redirect(new URL("/login?signed_out=1", request.url), 303);
		setCookieHeaders(response.headers, result.headers);
		return result;
	} catch {
		return Response.redirect(new URL("/login?error=api_unavailable", request.url), 303);
	}
};
