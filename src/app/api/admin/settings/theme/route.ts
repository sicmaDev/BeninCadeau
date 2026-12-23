import { NextResponse } from "next/server";
import { prisma } from "@/utils/db";
import { getCurrentUser } from "@/utils/auth";
import {
  DEFAULT_FESTIVE_THEME,
  FESTIVE_THEME_SETTING_KEY,
  normalizeFestiveTheme,
} from "@/utils/festive-theme";

export const dynamic = "force-dynamic";

const SETTING_KEY = FESTIVE_THEME_SETTING_KEY;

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
      where: { key: SETTING_KEY },
    });

    if (!setting) {
      return NextResponse.json({ theme: DEFAULT_FESTIVE_THEME });
    }

    let parsed: unknown = DEFAULT_FESTIVE_THEME;
    try {
      parsed = JSON.parse(setting.value);
    } catch {
      parsed = DEFAULT_FESTIVE_THEME;
    }

    return NextResponse.json({ theme: normalizeFestiveTheme(parsed) });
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

    await prisma.siteSetting.upsert({
      where: { key: SETTING_KEY },
      create: {
        key: SETTING_KEY,
        value: JSON.stringify(theme),
      },
      update: {
        value: JSON.stringify(theme),
      },
    });

    return NextResponse.json({ success: true, theme });
  } catch (error) {
    console.error("Admin update festive theme error:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'enregistrement du thème." },
      { status: 500 }
    );
  }
}
