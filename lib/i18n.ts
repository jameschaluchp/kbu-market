import type { Campus, Category, Condition, ItemStatus, SaleType, UserRole } from "@prisma/client";

export type Locale = "th" | "en";

export const DEFAULT_LOCALE: Locale = "th";
export const LOCALE_COOKIE = "kbu_locale";
export const LOCALE_STORAGE_KEY = "kbu_locale";

export function normalizeLocale(value: unknown): Locale {
  return value === "en" ? "en" : "th";
}

export interface Messages {
  campuses: Record<Campus, string>;
  categories: Record<Category, string>;
  conditions: Record<Condition, string>;
  saleTypes: Record<SaleType, string>;
  roles: Record<UserRole, string>;
  statuses: Record<ItemStatus, string>;
  bidStatuses: Record<"Leading" | "Outbid" | "Won" | "Closed", string>;
  nav: {
    browse: string;
    postItem: string;
    impact: string;
    profile: string;
    signIn: string;
    admin: string;
    searchPlaceholder: string;
    search: string;
    allCategories: string;
    coins: string;
    languageLabel: string;
    messages: string;
    inboxEmpty: string;
    newMessageFrom: (name: string) => string;
    openChat: string;
    buyerTag: string;
    sellerTag: string;
  };
  feed: {
    filters: string;
    category: string;
    saleType: string;
    allSaleTypes: string;
    campus: string;
    bothCampuses: string;
    priceLabel: string;
    minPrice: string;
    maxPrice: string;
    applyFilters: string;
    clear: string;
    clearSearch: string;
    browseListings: string;
    resultsFor: (q: string) => string;
    listingCount: (n: number, overflow?: boolean) => string;
    endingSoon: string;
    newlyListed: string;
    freeItems: string;
    endingSoonBadge: string;
    free: string;
    bidCount: (n: number) => string;
    left: string;
    ended: string;
    demoTitle: string;
    demoFeedMessage: string;
    invalidRangeTitle: string;
    invalidRangeBody: string;
    noMatchTitle: string;
    noMatchBody: string;
    clearFilters: string;
    postAnItem: string;
  };
  room: {
    browseListings: string;
    watch: string;
    watching: string;
    share: string;
    copied: string;
    scanToBid: string;
    scanPrompt: string;
    conditionLabel: string;
    seller: string;
    kbuVerified: string;
    lineId: string;
    finalPrice: string;
    currentBid: string;
    startingBid: string;
    price: string;
    highestBidder: string;
    closingAuction: string;
    joinGuestJudge: string;
    signInToBid: string;
    signInToBuy: string;
    signInToReserve: string;
    bidAmountLabel: string;
    placeBid: string;
    buyItNow: string;
    reserveFree: string;
    lateBidNote: (seconds: number) => string;
    youReserved: string;
    youWon: string;
    purchaseComplete: string;
    itemReserved: string;
    auctionWon: string;
    itemSold: string;
    listingClosed: string;
    winnerReserved: (name: string) => string;
    winnerWon: (name: string) => string;
    winnerBought: (name: string) => string;
    noWinningBid: string;
    partnerLineId: (name: string) => string;
    lineIdNotProvided: string;
    dropOffAt: (campus: string) => string;
    chooseDropOff: string;
    dropOffTimeLabel: string;
    dropOffTimePlaceholder: string;
    timePresets: string[];
    saveDropOff: string;
    agreedMeetup: string;
    tradeChatTitle: string;
    tradeChatPrivate: string;
    chatWithSeller: string;
    buyerChatsTitle: string;
    chatLiveHint: string;
    noBuyerChatsYet: string;
    chatHistoryOnly: string;
    winnerTag: string;
    signInToChat: string;
    tradeChatEmpty: string;
    tradeChatPlaceholder: string;
    sendMessage: string;
    description: string;
    itemSpecifics: string;
    saleTypeLabel: string;
    categoryLabel: string;
    campusLabel: string;
    sellerFaculty: string;
    bidActivity: string;
    youSuffix: string;
    highestBidTag: string;
    noBidsYet: string;
    outbidTitle: string;
    outbidBody: (price: string) => string;
    yourListing: string;
    editListing: string;
    removeListing: string;
    removingListing: string;
    confirmRemove: (title: string) => string;
    confirmRemoveWithBids: (title: string, bids: number) => string;
    saveChanges: string;
    savingChanges: string;
    cancel: string;
    priceLockedNote: string;
    editPriceLabel: string;
    buyerChatsButton: (n: number) => string;
  };
  auth: {
    accountTitle: string;
    emailHint: string;
    walletHint: string;
    createAccount: string;
    signIn: string;
    kbuEmail: string;
    password: string;
    passwordMin: string;
    name: string;
    studentIdAuto: string;
    studentIdPlaceholder: string;
    faculty: string;
    selectFaculty: string;
    campus: string;
    lineIdOptional: string;
    lineIdPlaceholder: string;
    quickDemoTitle: string;
    demoBadge: string;
    joinGuestJudge: string;
    orPreset: string;
    studentDerivedOk: string;
    studentDerivedInvalid: string;
    professorNote: string;
    invalidDomain: string;
    errors: Record<string, string>;
  };
  wallet: {
    title: string;
    demoBadge: string;
    coinsUnit: string;
    availableToBid: string;
    heldInBids: string;
    note: string;
    recentTransactions: string;
    entryCount: (n: number) => string;
    starterCoins: string;
    topUpCoins: string;
    salePrefix: string;
    purchasePrefix: string;
    campusItem: string;
    empty: string;
    topUpButton: string;
    topUpTitle: string;
    topUpSubtitle: string;
    topUpDemoDisclaimer: string;
    topUpConfirm: (amount: string) => string;
    topUpProcessing: string;
    topUpSuccess: (amount: string) => string;
    topUpLink: string;
    topUpAmountLabel: string;
    topUpAmountHint: string;
  };
  profile: {
    title: string;
    signOut: string;
    demoAccount: string;
    studentId: string;
    email: string;
    faculty: string;
    campus: string;
    lineId: string;
    lineIdNotSet: string;
    myListings: string;
    myBids: string;
    myWins: string;
    myWinsTitle: string;
    listingsSubtitle: string;
    bidsSubtitle: string;
    winsSubtitle: string;
    postItem: string;
    postFirstItem: string;
    emptyListingsTitle: string;
    emptyListingsBody: string;
    emptyBidsTitle: string;
    emptyBidsBody: string;
    browseLiveAuctions: string;
    emptyWinsTitle: string;
    emptyWinsBody: string;
    exploreMarketplace: string;
    yourBid: string;
    topBid: string;
    dropOffSet: string;
    arrangePickup: string;
    chooseDropOffInListing: string;
    lineNotSet: string;
  };
  impact: {
    title: string;
    liveListingsSummary: (n: number) => string;
    browseListings: string;
    demoMessage: string;
    emptyTitle: string;
    emptyBody: string;
    exploreLive: string;
    itemsReused: string;
    itemsReusedDetail: string;
    kgSaved: string;
    kgSavedDetail: string;
    co2Avoided: string;
    co2AvoidedDetail: string;
    communityFund: string;
    communityFundDetail: (pct: number, total: string) => string;
    reuseByCampus: string;
    itemCount: (n: number) => string;
    wasteSavedLabel: (kg: string) => string;
    aboutFundTitle: (pct: number) => string;
    aboutFundBody: (pct: number, total: string) => string;
    categoryBreakdown: string;
    categoryBreakdownSubtitle: string;
    colCategory: string;
    colItems: string;
    colKgPerItem: string;
    colSavedKg: string;
    colCo2Kg: string;
  };
  post: {
    title: string;
    campusHint: (campus: string) => string;
    photo: string;
    choosePhoto: string;
    preparing: string;
    itemDetails: string;
    itemTitle: string;
    description: string;
    category: string;
    selectCategory: string;
    condition: string;
    howToSell: string;
    saleType: string;
    flashHint: string;
    duration: string;
    minutesLabel: (n: number) => string;
    startingPrice: string;
    fixedPrice: string;
    minRaise: string;
    endTime: string;
    passItOnHint: string;
    publishing: string;
    publish: string;
  };
  admin: {
    title: string;
    subtitle: string;
    backToMarket: string;
    users: string;
    listings: string;
    liveAuctions: string;
    bids: string;
    coinsInCirculation: string;
    verify: string;
    unverify: string;
    saving: string;
    endAuctionNow: string;
    ending: string;
    remove: string;
    removing: string;
    verified: string;
    demo: string;
    walletLabel: string;
  };
  errors: {
    somethingWrong: string;
    somethingWrongBody: string;
    tryAgain: string;
    backToMarket: string;
    notFoundCode: string;
    notFoundTitle: string;
    notFoundBody: string;
  };
}

export const messages: Record<Locale, Messages> = {
  th: {
    campuses: { ROMKLAO: "ร่มเกล้า", PATTANAKARN: "พัฒนาการ" },
    categories: {
      BOOKS: "หนังสือ",
      UNIFORMS: "ชุดนักศึกษา",
      CALCULATORS: "เครื่องคิดเลข",
      ELECTRONICS: "อิเล็กทรอนิกส์",
      DORM_FURNITURE: "ของใช้หอพัก",
      TOOLS_MODEL_MAKING: "อุปกรณ์ช่าง/โมเดล",
      OTHER: "อื่นๆ",
    },
    conditions: { NEW: "ใหม่", LIKE_NEW: "เหมือนใหม่", GOOD: "ดี", FAIR: "พอใช้" },
    saleTypes: {
      FLASH_AUCTION: "ประมูลด่วน",
      AUCTION: "ประมูล",
      BUY_NOW: "ซื้อเลย",
      PASS_IT_ON: "ส่งต่อฟรี",
    },
    roles: { STUDENT: "นักศึกษา", PROFESSOR: "อาจารย์" },
    statuses: { LIVE: "กำลังเปิด", SOLD: "ขายแล้ว", RESERVED: "จองแล้ว", ENDED: "ปิดแล้ว" },
    bidStatuses: { Leading: "นำอยู่", Outbid: "ถูกแซง", Won: "ชนะประมูล", Closed: "ปิดแล้ว" },
    nav: {
      browse: "หน้าแรก",
      postItem: "ลงขาย",
      impact: "ผลกระทบ",
      profile: "โปรไฟล์",
      signIn: "เข้าสู่ระบบ",
      admin: "แอดมิน",
      searchPlaceholder: "ค้นหาสินค้าในม.",
      search: "ค้นหา",
      allCategories: "ทุกหมวดหมู่",
      coins: "เหรียญ",
      languageLabel: "เปลี่ยนภาษา",
      messages: "แชท",
      inboxEmpty: "ยังไม่มีข้อความแชท",
      newMessageFrom: name => `ข้อความใหม่จาก ${name}`,
      openChat: "เปิดแชท",
      buyerTag: "ผู้ซื้อ",
      sellerTag: "ผู้ขาย",
    },
    feed: {
      filters: "ตัวกรอง",
      category: "หมวดหมู่",
      saleType: "รูปแบบการขาย",
      allSaleTypes: "ทุกรูปแบบ",
      campus: "วิทยาเขต",
      bothCampuses: "ทั้งสองวิทยาเขต",
      priceLabel: "ราคา (฿)",
      minPrice: "ต่ำสุด ฿",
      maxPrice: "สูงสุด ฿",
      applyFilters: "ใช้ตัวกรอง",
      clear: "ล้าง",
      clearSearch: "ล้างคำค้นหา",
      browseListings: "สินค้าทั้งหมดในม.",
      resultsFor: q => `ผลการค้นหา “${q}”`,
      listingCount: (n, overflow) => `${overflow ? "60+" : n} รายการ`,
      endingSoon: "ใกล้ปิดประมูล",
      newlyListed: "ลงใหม่ล่าสุด",
      freeItems: "ส่งต่อฟรี",
      endingSoonBadge: "ใกล้ปิด",
      free: "ฟรี",
      bidCount: n => `${n} บิด`,
      left: "เหลือ",
      ended: "ปิดแล้ว",
      demoTitle: "ข้อมูลตัวอย่าง",
      demoFeedMessage: "รายการสินค้าตัวอย่างและกระเป๋า KBU Coins จำลองสำหรับงาน Life at KBU",
      invalidRangeTitle: "ตรวจสอบช่วงราคา",
      invalidRangeBody: "ราคาต่ำสุดต้องน้อยกว่าหรือเท่ากับราคาสูงสุด",
      noMatchTitle: "ไม่พบรายการที่ตรงกัน",
      noMatchBody: "ลองล้างตัวกรอง เปลี่ยนคำค้นหา หรือลงขายสินค้าของคุณเอง",
      clearFilters: "ล้างตัวกรอง",
      postAnItem: "ลงขายสินค้า",
    },
    room: {
      browseListings: "ดูรายการทั้งหมด",
      watch: "ถูกใจ",
      watching: "บันทึกแล้ว",
      share: "แชร์",
      copied: "คัดลอกแล้ว",
      scanToBid: "สแกนประมูล",
      scanPrompt: "สแกนเปิดห้องประมูลบนมือถือ",
      conditionLabel: "สภาพ",
      seller: "ผู้ขาย",
      kbuVerified: "ยืนยันตัวตน KBU",
      lineId: "LINE ID",
      finalPrice: "ราคาปิด",
      currentBid: "ราคาประมูลปัจจุบัน",
      startingBid: "ราคาเริ่มต้น",
      price: "ราคา",
      highestBidder: "คุณเป็นผู้เสนอราคาสูงสุด",
      closingAuction: "กำลังปิดประมูล…",
      joinGuestJudge: "เข้าร่วมในฐานะกรรมการ (รับ 2,000 เหรียญจำลอง)",
      signInToBid: "เข้าสู่ระบบเพื่อประมูล",
      signInToBuy: "เข้าสู่ระบบเพื่อซื้อ",
      signInToReserve: "เข้าสู่ระบบเพื่อจองฟรี",
      bidAmountLabel: "จำนวนเงินประมูล (฿)",
      placeBid: "เสนอราคา",
      buyItNow: "ซื้อเลย",
      reserveFree: "จองรับฟรี",
      lateBidNote: s => `การเสนอราคาในช่วง ${s} วินาทีสุดท้าย จะต่อเวลาเพิ่มอีก ${s} วินาที`,
      youReserved: "คุณจองสินค้านี้แล้ว!",
      youWon: "คุณชนะการประมูล!",
      purchaseComplete: "ซื้อสินค้าสำเร็จ!",
      itemReserved: "สินค้าถูกจองแล้ว",
      auctionWon: "ปิดประมูลแล้ว",
      itemSold: "ขายแล้ว",
      listingClosed: "ปิดรายการแล้ว",
      winnerReserved: name => `${name} จองสินค้านี้แล้ว`,
      winnerWon: name => `${name} ชนะการประมูลสินค้านี้`,
      winnerBought: name => `${name} ซื้อสินค้านี้แล้ว`,
      noWinningBid: "ปิดประมูลโดยไม่มีผู้เสนอราคา",
      partnerLineId: name => `LINE ID ของ ${name}`,
      lineIdNotProvided: "ไม่ได้ระบุ",
      dropOffAt: campus => `จุดนัดรับที่วิทยาเขต${campus}`,
      chooseDropOff: "เลือกจุดนัดรับส่วนกลาง",
      dropOffTimeLabel: "เวลานัดรับ",
      dropOffTimePlaceholder: "เช่น วันนี้ 16:30 หลังเลิกเรียน",
      timePresets: ["วันนี้ 12:00 (พักเที่ยง)", "วันนี้ 16:30 (เลิกเรียน)", "พรุ่งนี้ 12:00"],
      saveDropOff: "บันทึกจุดนัดและเวลา",
      agreedMeetup: "นัดรับที่ตกลงไว้",
      tradeChatTitle: "แชทผู้ซื้อ-ผู้ขาย",
      tradeChatPrivate: "เห็นเฉพาะผู้ซื้อและผู้ขาย",
      chatWithSeller: "แชทกับผู้ขาย",
      buyerChatsTitle: "แชทจากผู้สนใจซื้อ",
      chatLiveHint: "แชทส่วนตัว 1 ต่อ 1 กับผู้ขาย",
      noBuyerChatsYet: "ยังไม่มีผู้ซื้อทักแชทเข้ามา",
      chatHistoryOnly: "รายการนี้ปิดแล้ว — เก็บประวัติแชทไว้เป็นหลักฐาน",
      winnerTag: "ผู้ซื้อ",
      signInToChat: "เข้าสู่ระบบเพื่อแชทกับผู้ขาย",
      tradeChatEmpty: "ส่งข้อความเพื่อนัดเวลาและสถานที่รับของได้เลย",
      tradeChatPlaceholder: "พิมพ์ข้อความถึงคู่ค้า…",
      sendMessage: "ส่ง",
      description: "รายละเอียดสินค้า",
      itemSpecifics: "ข้อมูลเพิ่มเติม",
      saleTypeLabel: "รูปแบบการขาย",
      categoryLabel: "หมวดหมู่",
      campusLabel: "วิทยาเขต",
      sellerFaculty: "คณะผู้ขาย",
      bidActivity: "ประวัติการประมูล",
      youSuffix: " (คุณ)",
      highestBidTag: " · สูงสุด",
      noBidsYet: "ยังไม่มีผู้เสนอราคา",
      outbidTitle: "มีคนเสนอราคาสูงกว่าคุณ!",
      outbidBody: price => `ราคาประมูลตอนนี้อยู่ที่ ${price}`,
      yourListing: "รายการของคุณ",
      editListing: "แก้ไขรายการ / ราคา",
      removeListing: "ลบรายการ",
      removingListing: "กำลังลบ…",
      confirmRemove: title => `ต้องการลบรายการ "${title}" ใช่ไหม?`,
      confirmRemoveWithBids: (title, n) => `รายการ "${title}" มี ${n} บิดแล้ว ต้องการยกเลิกและลบรายการนี้ใช่ไหม?`,
      saveChanges: "บันทึกการแก้ไข",
      savingChanges: "กำลังบันทึก…",
      cancel: "ยกเลิก",
      priceLockedNote: "ไม่สามารถเปลี่ยนราคาได้เนื่องจากมีผู้เสนอราคาแล้ว",
      editPriceLabel: "ราคา (฿)",
      buyerChatsButton: n => (n > 0 ? `แชทจากผู้ซื้อ (${n})` : "ดูแชทผู้ซื้อ"),
    },
    auth: {
      accountTitle: "บัญชี KBU Market",
      emailHint: "รองรับ @ms.kbu.ac.th และ @kbu.ac.th",
      walletHint: "รับ 2,000 KBU Coins จำลองในกระเป๋า",
      createAccount: "สมัครสมาชิก",
      signIn: "เข้าสู่ระบบ",
      kbuEmail: "อีเมล KBU (@ms.kbu.ac.th หรือ @kbu.ac.th)",
      password: "รหัสผ่าน",
      passwordMin: "รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)",
      name: "ชื่อ-นามสกุล",
      studentIdAuto: "รหัสนักศึกษา (ดึงอัตโนมัติจากอีเมล)",
      studentIdPlaceholder: "ระบบจะดึงรหัส 12 หลักให้อัตโนมัติ",
      faculty: "คณะ",
      selectFaculty: "เลือกคณะ",
      campus: "วิทยาเขต",
      lineIdOptional: "LINE ID (ไม่บังคับ)",
      lineIdPlaceholder: "แสดงบนโปรไฟล์ผู้ขายเฉพาะผู้ที่เข้าสู่ระบบ",
      quickDemoTitle: "เข้าสู่ระบบทดลองด่วน",
      demoBadge: "ข้อมูลตัวอย่าง",
      joinGuestJudge: "เข้าร่วมในฐานะกรรมการ",
      orPreset: "หรือเลือกบัญชีนักศึกษาตัวอย่าง:",
      studentDerivedOk: "ดึงรหัสนักศึกษา 12 หลักอัตโนมัติแล้ว",
      studentDerivedInvalid: "ใช้อีเมลรูปแบบ u + เลข 12 หลัก เช่น u670000000000@ms.kbu.ac.th",
      professorNote: "บัญชีอาจารย์ไม่ต้องระบุรหัสนักศึกษา",
      invalidDomain: "กรุณาใช้อีเมล @ms.kbu.ac.th (นักศึกษา) หรือ @kbu.ac.th (อาจารย์)",
      errors: {
        email: "กรุณาใช้อีเมลนักศึกษา (u + เลข 12 หลัก @ms.kbu.ac.th) หรืออีเมลอาจารย์ (@kbu.ac.th)",
        password: "กรุณากรอกรหัสผ่านอย่างน้อย 6 ตัวอักษร",
        credentials: "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
        invalid: "กรุณากรอกชื่อ คณะ วิทยาเขต และ LINE ID (ไม่เกิน 50 ตัวอักษร)",
        duplicate: "อีเมลหรือรหัสนักศึกษานี้ลงทะเบียนแล้ว กรุณาเข้าสู่ระบบ",
        unavailable: "บัญชีทดลองนี้ไม่สามารถใช้งานได้",
      },
    },
    wallet: {
      title: "กระเป๋า KBU Coins",
      demoBadge: "ข้อมูลตัวอย่าง",
      coinsUnit: "เหรียญ",
      availableToBid: "พร้อมใช้ประมูล",
      heldInBids: "กันไว้ในการประมูล",
      note: "สกุลเงินจำลอง เหรียญจะถูกกันไว้ขณะคุณเป็นผู้นำการประมูลจนกว่าจะมีคนแซงหรือปิดประมูล",
      recentTransactions: "รายการล่าสุด",
      entryCount: n => `${n} รายการ`,
      starterCoins: "เหรียญเริ่มต้น KBU Coins",
      topUpCoins: "เติมเหรียญผ่าน PromptPay (จำลอง)",
      salePrefix: "ขาย: ",
      purchasePrefix: "ซื้อ: ",
      campusItem: "สินค้าในม.",
      empty: "ยังไม่มีรายการธุรกรรม",
      topUpButton: "เติมเหรียญ (PromptPay)",
      topUpTitle: "เติม KBU Coins ผ่าน PromptPay QR",
      topUpSubtitle: "เลือกจำนวนเงินเพื่อสร้าง QR Code จำลอง (฿1 = 1 เหรียญ)",
      topUpDemoDisclaimer: "QR PromptPay จำลองสำหรับเดโมเท่านั้น ไม่มีการตัดเงินจริง",
      topUpConfirm: amount => `ยืนยันเติม ${amount} เหรียญ (จำลอง)`,
      topUpProcessing: "กำลังเติมเหรียญ…",
      topUpSuccess: amount => `เติม ${amount} เหรียญเรียบร้อยแล้ว`,
      topUpLink: "เติมเหรียญเพิ่มที่กระเป๋า →",
      topUpAmountLabel: "จำนวนเงิน (฿)",
      topUpAmountHint: "กรอกจำนวน ฿1 – ฿100,000 หรือเลือกจำนวนด่วน",
    },
    profile: {
      title: "โปรไฟล์",
      signOut: "ออกจากระบบ",
      demoAccount: "บัญชีตัวอย่าง",
      studentId: "รหัสนักศึกษา",
      email: "อีเมล",
      faculty: "คณะ",
      campus: "วิทยาเขต",
      lineId: "LINE ID",
      lineIdNotSet: "ไม่ได้ระบุ",
      myListings: "สินค้าของฉัน",
      myBids: "ที่ฉันประมูล",
      myWins: "ที่ฉันชนะ",
      myWinsTitle: "รายการที่ชนะและนัดรับ",
      listingsSubtitle: "สินค้าที่คุณลงขายในมหาวิทยาลัย",
      bidsSubtitle: "ราคาสูงสุดที่คุณเสนอในแต่ละรายการ",
      winsSubtitle: "สินค้าที่คุณชนะ ซื้อ หรือจองไว้ ติดต่อผู้ขายเพื่อรับของ",
      postItem: "ลงขายสินค้า",
      postFirstItem: "ลงขายชิ้นแรก",
      emptyListingsTitle: "คุณยังไม่ได้ลงขายสินค้า",
      emptyListingsBody: "เปลี่ยนหนังสือ เครื่องคิดเลข หรือของใช้หอพักให้เป็นประโยชน์หรือส่งต่อฟรี",
      emptyBidsTitle: "ยังไม่มีประวัติการประมูล",
      emptyBidsBody: "ลองร่วมประมูลด่วนหรือเลือกชมสินค้าในมหาวิทยาลัย",
      browseLiveAuctions: "ดูรายการประมูล",
      emptyWinsTitle: "ยังไม่มีรายการที่ชนะหรือจอง",
      emptyWinsBody: "รายการที่คุณชนะ ซื้อเลย หรือจองฟรีจะแสดงที่นี่",
      exploreMarketplace: "สำรวจตลาดนัด KBU",
      yourBid: "ราคาที่คุณเสนอ",
      topBid: "ราคาสูงสุด",
      dropOffSet: "เลือกจุดนัดรับแล้ว",
      arrangePickup: "รอเลือกจุดนัดรับ",
      chooseDropOffInListing: "เลือกจุดนัดรับในหน้ารายการ",
      lineNotSet: "ไม่ได้ระบุ LINE ID",
    },
    impact: {
      title: "ผลกระทบต่อชุมชน",
      liveListingsSummary: n => `${n} รายการที่เปิดอยู่ในร่มเกล้าและพัฒนาการ`,
      browseListings: "ดูสินค้าทั้งหมด",
      demoMessage: "ข้อมูลประมาณการการนำกลับมาใช้ซ้ำและกองทุนชุมชน 10% จำลองจากการซื้อขายตัวอย่าง",
      emptyTitle: "ยังไม่มีรายการซื้อขายที่เสร็จสิ้น",
      emptyBody: "เมื่อมีการปิดประมูล ซื้อเลย หรือจองส่งต่อฟรี สถิติการลดขยะจะแสดงที่นี่โดยอัตโนมัติ",
      exploreLive: "ดูสินค้าที่เปิดอยู่",
      itemsReused: "สินค้าที่ใช้ซ้ำ",
      itemsReusedDetail: "การซื้อขายและส่งต่อฟรี",
      kgSaved: "ขยะที่ลดได้โดยประมาณ",
      kgSavedDetail: "ลดขยะฝังกลบ",
      co2Avoided: "ลดการปล่อย CO₂e",
      co2AvoidedDetail: "ประมาณการลดคาร์บอน",
      communityFund: "กองทุนชุมชนโดยประมาณ",
      communityFundDetail: (pct, total) => `${pct}% จากยอดประมูลปิดแล้ว ${total}`,
      reuseByCampus: "การใช้ซ้ำแยกตามวิทยาเขต",
      itemCount: n => `${n} ชิ้น`,
      wasteSavedLabel: kg => `ลดขยะได้ประมาณ ${kg} กก.`,
      aboutFundTitle: pct => `เกี่ยวกับกองทุนชุมชน ${pct}%`,
      aboutFundBody: (pct, total) => `กองทุนจำลองคำนวณ ${pct}% จากยอดปิดประมูลทั้งหมด (${total}) โดยเหรียญจำลองยังคงอยู่ในกระเป๋านักศึกษา ไม่มีการหักเงินจริง`,
      categoryBreakdown: "รายละเอียดแยกตามหมวดหมู่",
      categoryBreakdownSubtitle: "นับทุกการซื้อขายหรือจองส่งต่อฟรี 1 ครั้งด้วยค่าประมาณการตัวอย่าง",
      colCategory: "หมวดหมู่",
      colItems: "จำนวน",
      colKgPerItem: "กก./ชิ้น",
      colSavedKg: "ลดขยะ (กก.)",
      colCo2Kg: "CO₂e (กก.)",
    },
    post: {
      title: "ลงขายสินค้า",
      campusHint: campus => `รายการจะแสดงภายใต้วิทยาเขตของคุณ (${campus})`,
      photo: "รูปภาพสินค้า",
      choosePhoto: "เลือกรูปภาพ 1 รูป (JPEG, PNG หรือ WebP · ไม่เกิน 10 MB)",
      preparing: "กำลังเตรียมรูปภาพ…",
      itemDetails: "รายละเอียดสินค้า",
      itemTitle: "ชื่อสินค้า",
      description: "รายละเอียด",
      category: "หมวดหมู่",
      selectCategory: "เลือกหมวดหมู่",
      condition: "สภาพสินค้า",
      howToSell: "รูปแบบการขาย",
      saleType: "ประเภทการขาย",
      flashHint: "เริ่มต้นที่ ฿1 ผู้ประมูลสามารถเพิ่มราคาครั้งละอย่างน้อย ฿5",
      duration: "ระยะเวลา",
      minutesLabel: n => `${n} นาที`,
      startingPrice: "ราคาเริ่มต้น (฿)",
      fixedPrice: "ราคาขาย (฿)",
      minRaise: "เพิ่มราคาขั้นต่ำ (฿)",
      endTime: "เวลาปิดประมูล (เวลาไทย)",
      passItOnHint: "นักศึกษาคนแรกที่กดจองจะได้รับสินค้านี้ฟรี",
      publishing: "กำลังเผยแพร่…",
      publish: "ลงประกาศขาย",
    },
    admin: {
      title: "หน้าจัดการแอดมิน",
      subtitle: "จัดการผู้ใช้งาน การยืนยันตัวตน และรายการสินค้าใน KBU Market",
      backToMarket: "กลับหน้าตลาด",
      users: "ผู้ใช้ทั้งหมด",
      listings: "รายการสินค้า",
      liveAuctions: "ประมูลที่เปิดอยู่",
      bids: "จำนวนบิด",
      coinsInCirculation: "KBU Coins หมุนเวียน",
      verify: "ยืนยันตัวตน",
      unverify: "ยกเลิกยืนยัน",
      saving: "กำลังบันทึก…",
      endAuctionNow: "ปิดประมูลทันที",
      ending: "กำลังปิด…",
      remove: "ลบรายการ",
      removing: "กำลังลบ…",
      verified: "ยืนยันแล้ว",
      demo: "ตัวอย่าง",
      walletLabel: "กระเป๋า",
    },
    errors: {
      somethingWrong: "เกิดข้อผิดพลาดบางอย่าง",
      somethingWrongBody: "ไม่สามารถโหลดหน้านี้ได้ กรุณาลองใหม่อีกครั้งหรือกลับไปหน้าแรก",
      tryAgain: "ลองอีกครั้ง",
      backToMarket: "กลับหน้าแรก",
      notFoundCode: "ข้อผิดพลาด 404",
      notFoundTitle: "ไม่พบหน้าหรือรายการสินค้านี้",
      notFoundBody: "รายการนี้อาจถูกลบแล้ว หรือลิงก์ไม่ถูกต้อง ลองเลือกดูสินค้าอื่นในมหาวิทยาลัย",
    },
  },
  en: {
    campuses: { ROMKLAO: "Romklao", PATTANAKARN: "Pattanakarn" },
    categories: {
      BOOKS: "Books",
      UNIFORMS: "Uniforms",
      CALCULATORS: "Calculators",
      ELECTRONICS: "Electronics",
      DORM_FURNITURE: "Dorm & furniture",
      TOOLS_MODEL_MAKING: "Tools & model-making",
      OTHER: "Other",
    },
    conditions: { NEW: "New", LIKE_NEW: "Like new", GOOD: "Good", FAIR: "Fair" },
    saleTypes: {
      FLASH_AUCTION: "Flash auction",
      AUCTION: "Auction",
      BUY_NOW: "Buy It Now",
      PASS_IT_ON: "Pass it on",
    },
    roles: { STUDENT: "Student", PROFESSOR: "Professor" },
    statuses: { LIVE: "Live", SOLD: "Sold", RESERVED: "Reserved", ENDED: "Ended" },
    bidStatuses: { Leading: "Leading", Outbid: "Outbid", Won: "Won", Closed: "Closed" },
    nav: {
      browse: "Browse",
      postItem: "Post item",
      impact: "Impact",
      profile: "Profile",
      signIn: "Sign in",
      admin: "Admin",
      searchPlaceholder: "Search listings",
      search: "Search",
      allCategories: "All categories",
      coins: "coins",
      languageLabel: "Switch language",
      messages: "Messages",
      inboxEmpty: "No chat messages yet.",
      newMessageFrom: name => `New message from ${name}`,
      openChat: "Open chat",
      buyerTag: "Buyer",
      sellerTag: "Seller",
    },
    feed: {
      filters: "Filters",
      category: "Category",
      saleType: "Sale type",
      allSaleTypes: "All sale types",
      campus: "Campus",
      bothCampuses: "Both campuses",
      priceLabel: "Price (฿)",
      minPrice: "Min ฿",
      maxPrice: "Max ฿",
      applyFilters: "Apply filters",
      clear: "Clear",
      clearSearch: "Clear search",
      browseListings: "Browse listings",
      resultsFor: q => `Results for “${q}”`,
      listingCount: (n, overflow) => `${overflow ? "60+" : n} ${n === 1 ? "listing" : "listings"}`,
      endingSoon: "Ending soon",
      newlyListed: "Newly listed",
      freeItems: "Free items",
      endingSoonBadge: "Ending soon",
      free: "Free",
      bidCount: n => `${n} ${n === 1 ? "bid" : "bids"}`,
      left: "left",
      ended: "Ended",
      demoTitle: "Demo data",
      demoFeedMessage: "Sample campus listings and simulated KBU Coins wallets for the Life at KBU demo.",
      invalidRangeTitle: "Check your price range",
      invalidRangeBody: "The minimum price must be less than or equal to the maximum price.",
      noMatchTitle: "No listings match",
      noMatchBody: "Try clearing a filter, searching another keyword, or posting the item yourself.",
      clearFilters: "Clear filters",
      postAnItem: "Post an item",
    },
    room: {
      browseListings: "Browse listings",
      watch: "Watch",
      watching: "Watching",
      share: "Share",
      copied: "Copied",
      scanToBid: "Scan to bid",
      scanPrompt: "Open this auction on a phone",
      conditionLabel: "Condition",
      seller: "Seller",
      kbuVerified: "KBU Verified",
      lineId: "LINE ID",
      finalPrice: "Final price",
      currentBid: "Current bid",
      startingBid: "Starting bid",
      price: "Price",
      highestBidder: "You’re the highest bidder",
      closingAuction: "Closing auction…",
      joinGuestJudge: "Join as guest judge (2,000 demo coins)",
      signInToBid: "Sign in to bid",
      signInToBuy: "Sign in to buy",
      signInToReserve: "Sign in to reserve",
      bidAmountLabel: "Bid amount (฿)",
      placeBid: "Place bid",
      buyItNow: "Buy It Now",
      reserveFree: "Reserve for free",
      lateBidNote: s => `A bid in the final ${s} seconds adds ${s} seconds.`,
      youReserved: "You reserved this item!",
      youWon: "You won the auction!",
      purchaseComplete: "Purchase complete",
      itemReserved: "Item reserved",
      auctionWon: "Auction won",
      itemSold: "Item sold",
      listingClosed: "Listing closed",
      winnerReserved: name => `${name} reserved this item.`,
      winnerWon: name => `${name} won this item.`,
      winnerBought: name => `${name} bought this item.`,
      noWinningBid: "The auction closed without a winning bid.",
      partnerLineId: name => `${name}’s LINE ID`,
      lineIdNotProvided: "Not provided",
      dropOffAt: campus => `Drop-off at ${campus}`,
      chooseDropOff: "Choose a public meeting point",
      dropOffTimeLabel: "Pickup time",
      dropOffTimePlaceholder: "e.g. Today 16:30 after class",
      timePresets: ["Today 12:00 (Lunch)", "Today 16:30 (After class)", "Tomorrow 12:00"],
      saveDropOff: "Save drop-off & time",
      agreedMeetup: "Agreed meetup",
      tradeChatTitle: "Trade chat",
      tradeChatPrivate: "Private to buyer & seller",
      chatWithSeller: "Chat with seller",
      buyerChatsTitle: "Buyer chats",
      chatLiveHint: "Private 1-on-1 chat with seller",
      noBuyerChatsYet: "No buyer messages yet.",
      chatHistoryOnly: "Listing closed — chat history preserved for reference.",
      winnerTag: "Buyer",
      signInToChat: "Sign in to chat with seller",
      tradeChatEmpty: "Send a message to coordinate pickup time and spot.",
      tradeChatPlaceholder: "Message your trade partner…",
      sendMessage: "Send",
      description: "Description",
      itemSpecifics: "Item specifics",
      saleTypeLabel: "Sale type",
      categoryLabel: "Category",
      campusLabel: "Campus",
      sellerFaculty: "Seller faculty",
      bidActivity: "Bid activity",
      youSuffix: " (you)",
      highestBidTag: " · Highest bid",
      noBidsYet: "No bids yet.",
      outbidTitle: "You’ve been outbid.",
      outbidBody: price => `The current bid is ${price}.`,
      yourListing: "Your listing",
      editListing: "Edit listing / price",
      removeListing: "Remove listing",
      removingListing: "Removing…",
      confirmRemove: title => `Remove "${title}"? This cannot be undone.`,
      confirmRemoveWithBids: (title, n) => `"${title}" already has ${n} ${n === 1 ? "bid" : "bids"}. Cancel and remove this listing?`,
      saveChanges: "Save changes",
      savingChanges: "Saving…",
      cancel: "Cancel",
      priceLockedNote: "Price can’t be changed once bids have been placed.",
      editPriceLabel: "Price (฿)",
      buyerChatsButton: n => (n > 0 ? `Buyer chats (${n})` : "Buyer chats"),
    },
    auth: {
      accountTitle: "KBU Market Account",
      emailHint: "@ms.kbu.ac.th & @kbu.ac.th",
      walletHint: "2,000 demo KBU Coins in wallet",
      createAccount: "Create account",
      signIn: "Sign in",
      kbuEmail: "KBU Email (@ms.kbu.ac.th or @kbu.ac.th)",
      password: "Password",
      passwordMin: "Password (min 6 characters)",
      name: "Name",
      studentIdAuto: "Student ID (auto-derived from email)",
      studentIdPlaceholder: "Auto-filled from @ms.kbu.ac.th email",
      faculty: "Faculty",
      selectFaculty: "Select a faculty",
      campus: "Campus",
      lineIdOptional: "LINE ID (optional)",
      lineIdPlaceholder: "Shown on your seller profile to signed-in users",
      quickDemoTitle: "Quick demo sign-in",
      demoBadge: "Demo data",
      joinGuestJudge: "Join as guest judge",
      orPreset: "Or pick a preset student account:",
      studentDerivedOk: "12-digit Student ID derived automatically",
      studentDerivedInvalid: "Use u + 12 digits, e.g. u670000000000@ms.kbu.ac.th",
      professorNote: "Professor account — no Student ID required",
      invalidDomain: "Use an @ms.kbu.ac.th (student) or @kbu.ac.th (professor) email.",
      errors: {
        email: "Use a KBU student email (u + 12 digits @ms.kbu.ac.th) or professor email (@kbu.ac.th).",
        password: "Enter a password with at least 6 characters.",
        credentials: "Email or password did not match an existing account.",
        invalid: "Fill in your name, faculty, campus, and optional LINE ID (max 50 characters).",
        duplicate: "That KBU email or student ID is already registered. Sign in instead.",
        unavailable: "This demo account is unavailable.",
      },
    },
    wallet: {
      title: "KBU Coins wallet",
      demoBadge: "Demo data",
      coinsUnit: "coins",
      availableToBid: "Available to bid",
      heldInBids: "Held in bids",
      note: "Demo currency. A leading bid holds coins until someone outbids you or the auction settles.",
      recentTransactions: "Recent transactions",
      entryCount: n => `${n} ${n === 1 ? "entry" : "entries"}`,
      starterCoins: "Starter KBU Coins",
      topUpCoins: "PromptPay top-up (demo)",
      salePrefix: "Sale: ",
      purchasePrefix: "Purchase: ",
      campusItem: "Campus item",
      empty: "No transactions yet.",
      topUpButton: "Top up (PromptPay)",
      topUpTitle: "Top up KBU Coins via PromptPay QR",
      topUpSubtitle: "Choose an amount to generate a demo QR code (฿1 = 1 coin)",
      topUpDemoDisclaimer: "Demo PromptPay QR only — simulated payment, no real money charged.",
      topUpConfirm: amount => `Confirm +${amount} demo coins`,
      topUpProcessing: "Adding coins…",
      topUpSuccess: amount => `Added ${amount} demo coins to your wallet.`,
      topUpLink: "Top up coins in wallet →",
      topUpAmountLabel: "Amount (฿)",
      topUpAmountHint: "Enter any amount from ฿1 to ฿100,000 or tap a preset",
    },
    profile: {
      title: "Profile",
      signOut: "Sign out",
      demoAccount: "Demo account",
      studentId: "Student ID",
      email: "Email",
      faculty: "Faculty",
      campus: "Campus",
      lineId: "LINE ID",
      lineIdNotSet: "Not set",
      myListings: "My listings",
      myBids: "My bids",
      myWins: "My wins",
      myWinsTitle: "My wins & pickups",
      listingsSubtitle: "Items you have posted on campus.",
      bidsSubtitle: "Your highest offer on each auction you have joined.",
      winsSubtitle: "Items you won, bought, or reserved. Contact the seller via LINE to arrange handover.",
      postItem: "Post an item",
      postFirstItem: "Post your first item",
      emptyListingsTitle: "You haven’t posted any items yet.",
      emptyListingsBody: "Turn textbooks, calculators, or dorm gear into campus trades or pass them on for free.",
      emptyBidsTitle: "No bids placed yet.",
      emptyBidsBody: "Jump into a flash auction or standard listing to start bidding.",
      browseLiveAuctions: "Browse live auctions",
      emptyWinsTitle: "No wins or reservations yet.",
      emptyWinsBody: "Items you win, buy now, or reserve via Pass-it-on will appear here with seller LINE details.",
      exploreMarketplace: "Explore marketplace",
      yourBid: "Your bid",
      topBid: "Top bid",
      dropOffSet: "Drop-off set",
      arrangePickup: "Arrange pickup",
      chooseDropOffInListing: "Choose drop-off in listing",
      lineNotSet: "LINE ID not set",
    },
    impact: {
      title: "Community impact",
      liveListingsSummary: n => `${n} live ${n === 1 ? "listing" : "listings"} across Romklao and Pattanakarn`,
      browseListings: "Browse listings",
      demoMessage: "Illustrative campus reuse estimates and a simulated 10% community fund based on completed demo trades.",
      emptyTitle: "No completed trades yet",
      emptyBody: "Once students finish an auction, Buy It Now sale, or Pass-it-on reservation, campus savings will appear here automatically.",
      exploreLive: "Explore live listings",
      itemsReused: "Items reused",
      itemsReusedDetail: "Sales and free reservations",
      kgSaved: "Estimated kg saved",
      kgSavedDetail: "Waste diverted",
      co2Avoided: "Estimated CO₂e avoided",
      co2AvoidedDetail: "Estimated emissions savings",
      communityFund: "Community fund estimate",
      communityFundDetail: (pct, total) => `${pct}% of ${total} in settled auctions`,
      reuseByCampus: "Reuse by campus",
      itemCount: n => `${n} ${n === 1 ? "item" : "items"}`,
      wasteSavedLabel: kg => `${kg} kg estimated waste saved`,
      aboutFundTitle: pct => `About the ${pct}% community fund`,
      aboutFundBody: (pct, total) => `The mock community fund is calculated as ${pct}% of settled auction and flash-auction totals (${total} so far). Demo trades settle via student KBU Coins wallets with no real-money fee deducted.`,
      categoryBreakdown: "Category breakdown",
      categoryBreakdownSubtitle: "Each completed sale or Pass-it-on reservation counts once using illustrative demo factors.",
      colCategory: "Category",
      colItems: "Items",
      colKgPerItem: "kg / item",
      colSavedKg: "Saved kg",
      colCo2Kg: "CO₂e kg",
    },
    post: {
      title: "Post an item",
      campusHint: campus => `Your listing will use your campus, ${campus}.`,
      photo: "Photo",
      choosePhoto: "Choose one photo (JPEG, PNG, or WebP · max 10 MB)",
      preparing: "Preparing photo…",
      itemDetails: "Item details",
      itemTitle: "Title",
      description: "Description",
      category: "Category",
      selectCategory: "Select a category",
      condition: "Condition",
      howToSell: "How to sell it",
      saleType: "Sale type",
      flashHint: "Starts at ฿1. Bidders can raise the price in steps of at least ฿5.",
      duration: "Duration",
      minutesLabel: n => `${n} ${n === 1 ? "minute" : "minutes"}`,
      startingPrice: "Starting price (฿)",
      fixedPrice: "Fixed price (฿)",
      minRaise: "Minimum raise (฿)",
      endTime: "End time (Bangkok time)",
      passItOnHint: "The first student to reserve this item gets it for free.",
      publishing: "Publishing…",
      publish: "Publish listing",
    },
    admin: {
      title: "Admin Dashboard",
      subtitle: "Manage KBU Market users, verification, and active listings.",
      backToMarket: "Back to marketplace",
      users: "Users",
      listings: "Listings",
      liveAuctions: "Live auctions",
      bids: "Bids",
      coinsInCirculation: "Coins in circulation",
      verify: "Verify",
      unverify: "Unverify",
      saving: "Saving…",
      endAuctionNow: "End auction now",
      ending: "Ending…",
      remove: "Remove",
      removing: "Removing…",
      verified: "Verified",
      demo: "Demo",
      walletLabel: "Wallet",
    },
    errors: {
      somethingWrong: "Something went wrong",
      somethingWrongBody: "We hit a snag loading this page. Try refreshing or return to the KBU Market homepage.",
      tryAgain: "Try again",
      backToMarket: "Back to marketplace",
      notFoundCode: "Error 404",
      notFoundTitle: "Page or listing not found",
      notFoundBody: "This listing may have been removed, or the link might be mistyped. Browse live campus finds or post a new item.",
    },
  },
};

export function getMessages(locale: Locale): Messages {
  return messages[locale] ?? messages[DEFAULT_LOCALE];
}
