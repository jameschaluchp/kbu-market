import { MarketError } from "./market";

export function marketResponse(error: unknown) {
  if (error instanceof MarketError) return Response.json({ error: error.message }, { status: error.status });
  console.error(error);
  return Response.json({ error: "Something went wrong. Try again." }, { status: 500 });
}
