import { NextResponse, type NextRequest } from "next/server";
import {
  errorResponse,
  readJsonBody,
  rejectCrossOrigin,
  requireRequestToken,
  validationError,
} from "@/lib/api/bff";
import { changePasswordByToken } from "@/lib/api/account-server";
import { changePasswordSchema } from "@/lib/validation/account";

export async function PUT(request: NextRequest): Promise<NextResponse> {
  const crossOrigin = rejectCrossOrigin(request);
  if (crossOrigin) return crossOrigin;

  try {
    const token = requireRequestToken(request);
    const parsed = changePasswordSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) throw validationError(parsed.error);
    await changePasswordByToken(token, parsed.data);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return errorResponse(error);
  }
}

export const dynamic = "force-dynamic";
