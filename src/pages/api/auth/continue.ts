import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../../lib/api";
import { authApiHeaders, redirectWithCookies, safeReturnPath } from "../../../lib/auth";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
	const form = await request.formData();
	const name = String(form.get("name") ?? "").trim();
	const email = String(form.get("email") ?? "").trim();
	const password = String(form.get("password") ?? "");
	const returnTo = safeReturnPath(String(form.get("return_to") ?? ""), "/account");
	const target = new URL("/login", request.url);
	target.searchParams.set("return_to", returnTo);

	if (!email || !password) {
		target.searchParams.set("error", "missing_fields");
		return Response.redirect(target, 303);
	}

	try {
		const headers = authApiHeaders(request);
		headers.set("Content-Type", "application/json");
		const response = await fetch(`${API_BASE_URL}/api/v1/auth/continue`, {
			method: "POST",
			headers,
			body: JSON.stringify({
				name,
				email,
				password,
				callbackURL: new URL(returnTo, request.url).toString(),
			}),
		});
		const payload = await response.json().catch(() => null) as { success?: boolean; action?: string; code?: string } | null;
		if (!response.ok) {
			const code = payload?.code?.toUpperCase() ?? "";
			const error = code.includes("NAME_REQUIRED")
				? "name_required"
				: code.includes("EMAIL_NOT_VERIFIED")
					? "email_unverified"
					: code.includes("INVALID_INPUT")
						? "invalid_fields"
						: "invalid_credentials";
			target.searchParams.set("error", error);
			return Response.redirect(target, 303);
		}
		if (payload?.action === "verification_required") {
			target.searchParams.set("verification_sent", "1");
			return Response.redirect(target, 303);
		}
		return redirectWithCookies(response.headers, new URL(returnTo, request.url));
	} catch {
		target.searchParams.set("error", "api_unavailable");
		return Response.redirect(target, 303);
	}
};

