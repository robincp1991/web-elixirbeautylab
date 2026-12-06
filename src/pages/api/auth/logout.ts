import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../../lib/api";
import { authApiHeaders, redirectWithCookies } from "../../../lib/auth";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
	const headers = authApiHeaders(request);
	try {
		const response = await fetch(`${API_BASE_URL}/api/auth/sign-out`, { method: "POST", headers });
		return redirectWithCookies(response.headers, new URL("/login?signed_out=1", request.url));
	} catch {
		return Response.redirect(new URL("/login?error=api_unavailable", request.url), 303);
	}
};
