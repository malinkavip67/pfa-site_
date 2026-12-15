import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { createDatabaseId, databaseQuery } from "@/lib/postgres";
import { validateQuestionnaireSubmission } from "@/lib/player-questionnaire";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (body && typeof body === "object" && "website" in body && body.website) {
      return NextResponse.json({ ok: true, message: "Анкета отправлена в PFA." }, { status: 201 });
    }

    const validated = validateQuestionnaireSubmission(body);
    if (!("data" in validated)) {
      return NextResponse.json({ ok: false, message: validated.error }, { status: 400 });
    }

    const data = validated.data!;
    const photo = data.photo;
    const id = createDatabaseId();
    const token = randomBytes(24).toString("base64url");

    await databaseQuery(
      `INSERT INTO "PlayerQuestionnaire" (
        "id","token","createdAt","updatedAt","submittedAt","status",
        "fullName","birthDate","citizenship","height","weight","preferredFoot",
        "positions","clubs","videoLinks","transfermarktUrl","achievements",
        "individualFeatures","contact","consent","photoData","photoMimeType",
        "photoFileName","photoSize","linkedPlayerId"
      ) VALUES (
        $1,$2,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP,'SUBMITTED',
        $3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,true,$16,$17,$18,$19,NULL
      )`,
      [
        id, token, data.fullName, data.birthDate.toISOString(), data.citizenship,
        data.height, data.weight, data.preferredFoot, data.positions, data.clubs,
        data.videoLinks, data.transfermarktUrl, data.achievements,
        data.individualFeatures, data.contact, photo?.data ?? null,
        photo?.mimeType ?? null, photo?.fileName ?? null, photo?.size ?? null,
      ],
    );

    return NextResponse.json({ ok: true, message: "Анкета отправлена в PFA." }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, message: "Не удалось отправить анкету. Попробуйте ещё раз." }, { status: 500 });
  }
}
