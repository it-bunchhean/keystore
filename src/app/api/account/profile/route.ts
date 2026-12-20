import { NextResponse, type NextRequest } from "next/server";
import {
  errorResponse,
  readJsonBody,
  rejectCrossOrigin,
  requireRequestToken,
  validationError,
} from "@/lib/api/bff";
import {
  fetchProfileByToken,
  updateProfileByToken,
} from "@/lib/api/account-server";
import { updateProfileSchema } from "@/lib/validation/account";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const token = requireRequestToken(request);
    const profile = await fetchProfileByToken(token);
    return NextResponse.json(profile);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: NextRequest): Promise<NextResponse> {
  const crossOrigin = rejectCrossOrigin(request);
  if (crossOrigin) return crossOrigin;

  try {
    const token = requireRequestToken(request);
    const parsed = updateProfileSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) throw validationError(parsed.error);
    const profile = await updateProfileByToken(token, parsed.data);
    return NextResponse.json(profile);
  } catch (error) {
    return errorResponse(error);
  }
}

export const dynamic = "force-dynamic";
