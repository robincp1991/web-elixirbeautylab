import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../../lib/api";
import { authApiHeaders } from "../../../lib/auth";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
	const source = new URL(request.url);
	const target = new URL(`${API_BASE_URL}/api/v1/bookings/availability`);
	target.searchParams.set("service_id", source.searchParams.get("service_id") ?? "");
	target.searchParams.set("date", source.searchParams.get("date") ?? "");
	const response = await fetch(target, { headers: authApiHeaders(request) });
	return new Response(await response.text(), { status: response.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
};
