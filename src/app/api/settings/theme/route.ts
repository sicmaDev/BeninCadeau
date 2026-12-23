import { NextResponse } from "next/server";
import { prisma } from "@/utils/db";
import {
  DEFAULT_FESTIVE_THEME,
  FESTIVE_THEME_SETTING_KEY,
  normalizeFestiveTheme,
} from "@/utils/festive-theme";

export const dynamic = "force-dynamic";

const SETTING_KEY = FESTIVE_THEME_SETTING_KEY;

export async function GET() {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: SETTING_KEY },
    });

    if (!setting) {
      return NextResponse.json(
        { theme: DEFAULT_FESTIVE_THEME },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    let parsed: unknown = DEFAULT_FESTIVE_THEME;
    try {
      parsed = JSON.parse(setting.value);
    } catch {
      parsed = DEFAULT_FESTIVE_THEME;
    }

    return NextResponse.json(
      { theme: normalizeFestiveTheme(parsed) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Fetch festive theme error:", error);
    return NextResponse.json(
      { theme: DEFAULT_FESTIVE_THEME },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}
