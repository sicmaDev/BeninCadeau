import { NextResponse } from "next/server";
import { prisma } from "@/utils/db";
import {
  DEFAULT_FESTIVE_THEME,
  FESTIVE_THEME_SETTING_KEY,
  normalizeFestiveTheme,
  resolveActiveFestival,
} from "@/utils/festive-theme";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: FESTIVE_THEME_SETTING_KEY },
    });

    let parsed: unknown = DEFAULT_FESTIVE_THEME;
    if (setting) {
      try {
        parsed = JSON.parse(setting.value);
      } catch {
        parsed = DEFAULT_FESTIVE_THEME;
      }
    }

    const theme = normalizeFestiveTheme(parsed);
    const resolved = resolveActiveFestival(theme);

    return NextResponse.json(
      { theme, activeFestival: resolved.festival, source: resolved.source },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Fetch festive theme error:", error);
    return NextResponse.json(
      { theme: DEFAULT_FESTIVE_THEME, activeFestival: null, source: "none" },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}
