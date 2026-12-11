const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient();

const people = [
  { id: "demo-mali", name: "Mali S.", studentId: "68000000001", faculty: "Engineering", campus: "ROMKLAO", lineId: "demo.mali" },
  { id: "demo-niran", name: "Niran P.", studentId: "68000000002", faculty: "Business Administration", campus: "PATTANAKARN", lineId: "demo.niran" },
  { id: "demo-pim", name: "Pim T.", studentId: "68000000003", faculty: "Architecture and Design", campus: "ROMKLAO", lineId: "demo.pim" },
];

const fixtures = [
  ["Desk fan for dorm rooms", "Three speeds and a quiet motor. Pick up at Romklao after class.", "DORM_FURNITURE", "GOOD", "FLASH_AUCTION", "fan", 1, 4, 0],
  ["Calculus I with handwritten notes", "Worked examples in the margins and a folded formula sheet for finals.", "BOOKS", "GOOD", "FLASH_AUCTION", "book", 1, 5, 1],
  ["Casio fx-991EX calculator", "Scientific calculator with the original slide cover. All buttons work.", "CALCULATORS", "LIKE_NEW", "AUCTION", "calculator", 125, 110, 2],
  ["KBU uniform set", "Two white shirts and a navy skirt. Clean and ready for semester one.", "UNIFORMS", "LIKE_NEW", "BUY_NOW", "uniform", 180, 0, 0],
  ["Model-making starter tools", "Cutting mat, steel ruler, craft knife and a pack of spare blades.", "TOOLS_MODEL_MAKING", "GOOD", "AUCTION", "tools", 85, 145, 2],
  ["Dorm mini fridge", "Compact fridge with an ice box. Please bring a friend to carry it.", "DORM_FURNITURE", "GOOD", "AUCTION", "fridge", 350, 225, 0],
  ["Canvas studio tote", "Fits an A3 sketchbook. One small paint mark inside.", "OTHER", "FAIR", "PASS_IT_ON", "bag", 0, 0, 2],
  ["USB-C hub for class presentations", "HDMI and two USB ports. Tested with a campus projector.", "ELECTRONICS", "GOOD", "BUY_NOW", "electronics", 120, 0, 1],
  ["Intro to Accounting textbook", "Includes practice sheets from last semester.", "BOOKS", "GOOD", "BUY_NOW", "book", 90, 0, 1],
  ["KBU white uniform shirts", "Size M. One unopened shirt and one worn for orientation.", "UNIFORMS", "GOOD", "PASS_IT_ON", "uniform", 0, 0, 1],
  ["Backup scientific calculator", "Good for exams. Battery was replaced last month.", "CALCULATORS", "GOOD", "AUCTION", "calculator", 65, 310, 0],
  ["Architecture lettering set", "Ruler, stencils and two drafting pencils for first-year studio.", "TOOLS_MODEL_MAKING", "LIKE_NEW", "BUY_NOW", "tools", 75, 0, 2],
  ["Portable laptop stand", "Folds flat for the library. Includes a cloth carry pouch.", "ELECTRONICS", "LIKE_NEW", "AUCTION", "electronics", 55, 180, 1],
  ["Engineering drawing workbook", "Spare workbook with most of the practice pages blank.", "BOOKS", "FAIR", "PASS_IT_ON", "book", 0, 0, 0],
  ["Dorm reading lamp", "Flexible neck and USB power. Warm light for late study.", "DORM_FURNITURE", "GOOD", "BUY_NOW", "electronics", 65, 0, 2],
];

// FORCE_RESEED=1: wipe demo marketplace data so the seed below recreates fresh listings
// with new auction end times. User accounts, sessions and uploaded photo files are kept.
async function resetDemoData(tx) {
  // Every child table (bids, wallet transactions, reservations, ratings, reports,
  // trade chat messages) references Item with ON DELETE CASCADE.
  const [bids, messages, transactions] = await Promise.all([
    tx.bid.count(), tx.message.count(), tx.walletTransaction.count({ where: { itemId: { not: null } } }),
  ]);
  const items = await tx.item.deleteMany();
  // Reset every wallet to the starter state so no coins stay spent or topped up
  // on trades that no longer exist (demo users, guest judges and signed-up users).
  const removedLedger = await tx.walletTransaction.deleteMany();
  const users = await tx.user.findMany({ select: { id: true } });
  await tx.user.updateMany({ data: { walletBalance: 2000, creditScore: 100 } });
  if (users.length) {
    await tx.walletTransaction.createMany({
      data: users.map(user => ({ userId: user.id, type: "STARTER", amount: 2000 })),
    });
  }
  console.log(
    `FORCE_RESEED=1: deleted ${items.count} items (${bids} bids, ${messages} chat messages, ` +
    `${transactions} item wallet transactions), cleared ${removedLedger.count} ledger rows, ` +
    `reset ${users.length} wallets to 2000 starter coins. User accounts kept.`,
  );
}

async function seed() {
  const now = Date.now();
  await db.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(602016)`;
    if (process.env.FORCE_RESEED === "1") {
      await resetDemoData(tx);
    }
    const existingItems = await tx.item.count();
    if (existingItems > 0) {
      console.log(`Skipping seed: ${existingItems} items already exist.`);
      return;
    }
    for (const person of people) {
      await tx.user.upsert({ where: { id: person.id }, update: {}, create: {
        ...person, isDemo: true, verified: true,
        walletTransactions: { create: { type: "STARTER", amount: 2000 } },
      } });
    }
    for (const [index, fixture] of fixtures.entries()) {
      const [title, description, category, condition, saleType, art, startPrice, minutes, sellerIndex] = fixture;
      const seller = people[sellerIndex];
      const id = "demo-item-" + now.toString(36) + "-" + (index + 1);
      const bidder = people[(sellerIndex + 1) % people.length];
      const openingBidRequested = index === 2 || index === 4 || index === 12;
      const [wallet] = openingBidRequested ? await tx.$queryRaw`
        SELECT u."walletBalance" - COALESCE(SUM(top_bid.amount), 0) AS available
        FROM "User" u
        LEFT JOIN (
          SELECT DISTINCT ON (b."itemId") b.amount, b."bidderId"
          FROM "Bid" b JOIN "Item" i ON i.id = b."itemId"
          WHERE i.status = 'LIVE'
          ORDER BY b."itemId", b.amount DESC
        ) top_bid ON top_bid."bidderId" = u.id
        WHERE u.id = ${bidder.id}
        GROUP BY u.id
      ` : [];
      const openingBid = wallet && Number(wallet.available) >= startPrice;
      await tx.item.create({ data: {
        id, title, description, category, condition, saleType, startPrice,
        photoUrl: "/demo/" + art + ".svg", sellerId: seller.id, campus: seller.campus,
        minStep: saleType === "AUCTION" ? 10 : 5,
        endsAt: minutes ? new Date(now + minutes * 60_000) : null, isDemo: true,
        ...(openingBid && { bids: { create: {
          id: "seed-bid-" + id, amount: startPrice, bidderId: bidder.id,
        } } }),
      } });
    }
    const trades = [
      { id: "demo-trade-book", title: "First-year English reader", category: "BOOKS", price: 80 },
      { id: "demo-trade-tools", title: "Scale ruler set", category: "TOOLS_MODEL_MAKING", price: 120 },
    ];
    for (const trade of trades) {
      if (await tx.item.findUnique({ where: { id: trade.id } })) continue;
      const [seller, buyer] = people;
      const payer = await tx.user.updateMany({
        where: { id: buyer.id, walletBalance: { gte: trade.price } }, data: { walletBalance: { decrement: trade.price } },
      });
      if (!payer.count) continue;
      await tx.user.update({ where: { id: seller.id }, data: { walletBalance: { increment: trade.price } } });
      const settledAt = new Date(now - 86400_000);
      await tx.item.create({ data: {
        id: trade.id, title: trade.title, description: "Completed example campus trade.", category: trade.category,
        condition: "GOOD", saleType: "AUCTION", status: "SOLD", startPrice: trade.price, finalPrice: trade.price,
        sellerId: seller.id, winnerId: buyer.id, campus: seller.campus, isDemo: true, settledAt,
        endsAt: settledAt, confirmedAt: settledAt, dropOffPoint: "Library entrance",
        photoUrl: trade.category === "BOOKS" ? "/demo/book.svg" : "/demo/tools.svg",
        bids: { create: { bidderId: buyer.id, amount: trade.price, createdAt: new Date(settledAt.getTime() - 60_000) } },
        transactions: { create: [
          { userId: buyer.id, type: "PURCHASE", amount: -trade.price },
          { userId: seller.id, type: "SALE", amount: trade.price },
        ] },
      } });
    }
    console.log("Demo listings refreshed. Flash auctions end in four and five minutes.");
  }, { timeout: 20_000 });
}

seed().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => db.$disconnect());
