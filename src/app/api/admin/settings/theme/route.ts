import { NextResponse } from "next/server";
import { prisma } from "@/utils/db";
import { getCurrentUser } from "@/utils/auth";
import {
  DEFAULT_FESTIVE_THEME,
  FESTIVE_THEME_SETTING_KEY,
  normalizeFestiveTheme,
  resolveActiveFestival,
  validateFestiveTheme,
} from "@/utils/festive-theme";

export const dynamic = "force-dynamic";

async function checkAdminAuth() {
  const user = await getCurrentUser();
  return user && user.role === "ADMIN";
}

export async function GET() {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: "Accès interdit." }, { status: 403 });
  }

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
    return NextResponse.json({
      theme,
      activeFestival: resolved.festival,
      source: resolved.source,
    });
  } catch (error) {
    console.error("Admin fetch festive theme error:", error);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: "Accès interdit." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const theme = normalizeFestiveTheme(body);

    const validationError = validateFestiveTheme(theme);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    await prisma.siteSetting.upsert({
      where: { key: FESTIVE_THEME_SETTING_KEY },
      create: {
        key: FESTIVE_THEME_SETTING_KEY,
        value: JSON.stringify(theme),
      },
      update: {
        value: JSON.stringify(theme),
      },
    });

    const resolved = resolveActiveFestival(theme);
    return NextResponse.json({
      success: true,
      theme,
      activeFestival: resolved.festival,
      source: resolved.source,
    });
  } catch (error) {
    console.error("Admin update festive theme error:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'enregistrement du thème." },
      { status: 500 }
    );
  }
}
