import { NextResponse } from "next/server";
import { pushPublicKey } from "@/lib/push";

export default async function handler() {
  return NextResponse.json({ publicKey: pushPublicKey });
}
