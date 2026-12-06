import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../../lib/api";
import { authApiHeaders } from "../../../lib/auth";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
	let body: { id?: unknown };
	try { body = await request.json() as typeof body; }
	catch { return Response.json({ success: false, error: "Invalid request body" }, { status: 400 }); }
	const id = typeof body.id === "string" ? body.id.trim() : "";
	if (!id) return Response.json({ success: false, error: "Booking ID is required" }, { status: 422 });
	const response = await fetch(`${API_BASE_URL}/api/v1/bookings/${encodeURIComponent(id)}/cancel`, {
		method: "POST", headers: authApiHeaders(request),
	});
	return new Response(await response.text(), { status: response.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
};
