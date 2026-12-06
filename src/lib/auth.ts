import { API_BASE_URL } from "./api";

export type ClientSession = {
	user: { id: string; name: string; email: string; role?: string };
} | null;

function webOrigin() {
	return import.meta.env.DEV ? "http://localhost:4321" : "https://elixirbeautylab.com";
}

export async function getClientSession(cookie: string): Promise<ClientSession> {
	if (!cookie) return null;
	try {
		const response = await fetch(`${API_BASE_URL}/api/auth/get-session`, {
			headers: { Cookie: cookie, Origin: webOrigin(), Accept: "application/json" },
		});
		if (!response.ok) return null;
		return await response.json() as ClientSession;
	} catch {
		return null;
	}
}

export async function googleAuthEnabled() {
	try {
		const response = await fetch(`${API_BASE_URL}/api/v1/auth/providers`, { headers: { Accept: "application/json" } });
		const payload = await response.json() as { result?: { google?: boolean } };
		return response.ok && payload.result?.google === true;
	} catch {
		return false;
	}
}

export function authApiHeaders(request: Request) {
	const headers = new Headers({
		Origin: import.meta.env.DEV ? "http://localhost:4321" : "https://elixirbeautylab.com",
		Accept: "application/json",
	});
	const cookie = request.headers.get("cookie");
	if (cookie) headers.set("Cookie", cookie);
	return headers;
}

export function redirectWithCookies(source: Headers, location: URL, status = 303) {
	const headers = new Headers({ Location: location.toString() });
	const cookies = source.getSetCookie?.() ?? [];
	for (const cookie of cookies) headers.append("Set-Cookie", cookie);
	return new Response(null, { status, headers });
}

export function safeReturnPath(value: string | null, fallback = "/account") {
	if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
	return value;
}
