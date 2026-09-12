import type { APIRoute } from "astro";
import { app } from "../../server";

export const ALL: APIRoute = ({ request }) => app.fetch(request);
