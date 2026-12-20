import { NextResponse, type NextRequest } from "next/server";
import {
  errorResponse,
  readJsonBody,
  rejectCrossOrigin,
  requireRequestToken,
  validationError,
} from "@/lib/api/bff";
import {
  fetchNotificationPreferencesByToken,
  updateNotificationPreferencesByToken,
} from "@/lib/api/account-server";
import { notificationPreferencesSchema } from "@/lib/validation/account";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const token = requireRequestToken(request);
    const preferences = await fetchNotificationPreferencesByToken(token);
    return NextResponse.json(preferences);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: NextRequest): Promise<NextResponse> {
  const crossOrigin = rejectCrossOrigin(request);
  if (crossOrigin) return crossOrigin;

  try {
    const token = requireRequestToken(request);
    const parsed = notificationPreferencesSchema.safeParse(
      await readJsonBody(request),
    );
    if (!parsed.success) throw validationError(parsed.error);
    const preferences = await updateNotificationPreferencesByToken(
      token,
      parsed.data,
    );
    return NextResponse.json(preferences);
  } catch (error) {
    return errorResponse(error);
  }
}

export const dynamic = "force-dynamic";
