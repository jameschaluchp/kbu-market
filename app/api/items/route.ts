import { Category, Condition, SaleType } from "@prisma/client";
import { unlink } from "node:fs/promises";
import { prisma } from "@/lib/db";
import { MarketError } from "@/lib/market";
import { marketResponse } from "@/lib/market-response";
import { getViewer, sameOrigin } from "@/lib/session";
import { listingForm, saveListingPhoto } from "@/lib/uploads";

function wholeNumber(value: string) {
  if (!/^\d{1,7}$/.test(value) || Number(value) < 1 || Number(value) > 1_000_000) {
    throw new MarketError("Enter a whole coin amount from 1 to 1,000,000.", 400);
  }
  return Number(value);
}

function auctionEnd(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new MarketError("Choose an end time in Bangkok time.", 400);
  const end = new Date(value + ":00+07:00");
  const now = Date.now();
  if (!Number.isFinite(end.getTime()) || new Date(end.getTime() + 7 * 3600_000).toISOString().slice(0, 16) !== value ||
    end.getTime() <= now || end.getTime() > now + 30 * 86400_000) {
    throw new MarketError("Choose an end time within the next 30 days.", 400);
  }
  return end;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const viewer = await getViewer();
  if (!viewer) return Response.json({ error: "Join KBU Market to post an item." }, { status: 401 });
  let filename: string | undefined;
  try {
    const form = await listingForm(request);
    const value = (key: string) => {
      const entry = form.get(key);
      return typeof entry === "string" ? entry.trim() : "";
    };
    const title = value("title");
    const description = value("description");
    const category = value("category") as Category;
    const condition = value("condition") as Condition;
    const saleType = value("saleType") as SaleType;

    if (!title || title.length > 90 || !description || description.length > 1600 ||
      !Object.values(Category).includes(category) || !Object.values(Condition).includes(condition) ||
      !Object.values(SaleType).includes(saleType)) {
      throw new MarketError("Fill in the title, description, category, condition and sale type.", 400);
    }
    const flash = saleType === "FLASH_AUCTION";
    const startPrice = flash ? 1 : saleType === "PASS_IT_ON" ? 0 : wholeNumber(value("startPrice"));
    const minStep = flash ? 5 : saleType === "AUCTION" ? wholeNumber(value("minStep")) : 1;
    const minutes = Number(value("minutes"));
    if (flash && (!Number.isInteger(minutes) || minutes < 1 || minutes > 5)) {
      throw new MarketError("Choose a flash duration from one to five minutes.", 400);
    }
    const endsAt = saleType === "AUCTION" ? auctionEnd(value("endsAt")) : null;
    const photo = await saveListingPhoto(form.get("photo"));
    filename = photo.filename;
    if (endsAt && endsAt.getTime() <= Date.now()) throw new MarketError("The end time has passed. Choose a later time.", 400);
    const item = await prisma.item.create({ data: {
      title, description, category, condition, saleType, startPrice, minStep, photoUrl: photo.url,
      campus: viewer.campus, sellerId: viewer.id, endsAt: flash ? new Date(Date.now() + minutes * 60_000) : endsAt,
      isDemo: viewer.isDemo,
    }, select: { id: true } });
    return Response.json({ id: item.id }, { status: 201 });
  } catch (error) {
    if (filename) await unlink(filename).catch(unlinkError => console.error(unlinkError));
    return marketResponse(error);
  }
}
