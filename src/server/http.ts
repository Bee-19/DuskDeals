import { NextResponse } from "next/server";

/** Turn any error into a JSON response. Errors with a .status (like OrderError) keep their message. */
export function errorResponse(e: unknown) {
  if (e instanceof Error && "status" in e && typeof (e as { status: unknown }).status === "number") {
    return NextResponse.json({ error: e.message }, { status: (e as { status: number }).status });
  }
  console.error(e);
  return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
}
