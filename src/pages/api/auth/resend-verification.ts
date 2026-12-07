import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../../lib/api";
import { authApiHeaders, safeReturnPath } from "../../../lib/auth";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
	const form = await request.formData();
	const email = String(form.get("email") ?? "").trim();
	const returnTo = safeReturnPath(String(form.get("return_to") ?? ""), "/account");
	const target = new URL("/login", request.url);
	target.searchParams.set("verification_sent", "1");
	target.searchParams.set("return_to", returnTo);
	if (!email || email.length > 254) {
		target.searchParams.delete("verification_sent");
		target.searchParams.set("error", "verification_failed");
		return Response.redirect(target, 303);
	}
	try {
		const headers = authApiHeaders(request);
		headers.set("Content-Type", "application/json");
		const response = await fetch(`${API_BASE_URL}/api/auth/send-verification-email`, {
			method: "POST",
			headers,
			body: JSON.stringify({ email, callbackURL: new URL("/account?verified=1", request.url).toString() }),
		});
		if (!response.ok) {
			target.searchParams.delete("verification_sent");
			target.searchParams.set("error", "verification_failed");
		}
		return Response.redirect(target, 303);
	} catch {
		target.searchParams.delete("verification_sent");
		target.searchParams.set("error", "verification_failed");
		return Response.redirect(target, 303);
	}
};
