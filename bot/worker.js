// Курс боты (Cloudflare Worker): сәлемдесу → баға → Kaspi → чек → растау → жабық канал. Гайд каналдың ішінде, төлегендерге бонус.
// Баптаулар (Settings → Variables and Secrets):
//   BOT_TOKEN   — @BotFather берген токен (Secret етіп қосыңыз!)
//   ADMIN_ID    — сіздің Telegram ID (ботқа /myid деп жазсаңыз, айтады)
//   KASPI_PHONE — Kaspi нөмірі
//   KASPI_NAME  — аударымда шығатын аты
//   CHANNEL_ID  — жабық каналдың ID-і (-100...). Ботты каналға админ қылсаңыз, өзі жазып жібереді
//   PRICE       — (міндетті емес) баға, әдепкісі «3 990 ₸»

const PAY_BTN = { text: "💳 Курсқа қосылу", callback_data: "pay" };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!env.BOT_TOKEN) return new Response("BOT_TOKEN қосылмаған");
    const secret = await sha(env.BOT_TOKEN);

    // Бір рет ашу керек: Telegram-ға боттың мекенжайын тіркейді
    if (url.pathname === "/setup") {
      const r = await tg(env, "setWebhook", {
        url: url.origin + "/hook",
        secret_token: secret,
        allowed_updates: ["message", "callback_query", "my_chat_member"],
        drop_pending_updates: true,
      });
      return new Response(r.ok ? "✅ Бот қосылды!" : "Қате: " + JSON.stringify(r), {
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }

    if (url.pathname === "/hook" && req.method === "POST") {
      if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== secret)
        return new Response("forbidden", { status: 403 });
      try { await handle(await req.json(), env); } catch (e) { console.log("error", e && e.stack || e); }
      return new Response("ok");
    }

    return new Response("Бот жұмыс істеп тұр ✅", { headers: { "content-type": "text/plain; charset=utf-8" } });
  },
};

async function handle(u, env) {
  const admin = String(env.ADMIN_ID || "").trim();
  const price = env.PRICE || "3 990 ₸";

  if (u.callback_query) {
    const q = u.callback_query;
    if (q.data === "pay") {
      await tg(env, "answerCallbackQuery", { callback_query_id: q.id });
      return sendPay(env, q.from.id, price);
    }
    if (String(q.from.id) !== admin) {
      return tg(env, "answerCallbackQuery", { callback_query_id: q.id, text: "Рұқсат жоқ" });
    }
    const [act, chatId] = String(q.data || "").split(":");
    let sent = { ok: true };
    if (act === "ok") {
      // Әр клиентке бір-ақ адам кіретін жеке сілтеме
      const inv = env.CHANNEL_ID
        ? await tg(env, "createChatInviteLink", { chat_id: env.CHANNEL_ID.trim(), member_limit: 1, name: "ID " + chatId })
        : { ok: false, description: "CHANNEL_ID қосылмаған" };
      if (!inv.ok) {
        return tg(env, "answerCallbackQuery", { callback_query_id: q.id, show_alert: true, text: "Каналға сілтеме ашылмады: " + String(inv.description || "белгісіз қате").slice(0, 120) });
      }
      sent = await tg(env, "sendMessage", {
        chat_id: chatId,
        text: "✅ Төлеміңіз расталды! Курсқа қош келдіңіз 🎉\n\nТөмендегі батырманы басып, жабық каналға кіріңіз. Сілтеме тек сізге арналған, бір рет қана жұмыс істейді.\n\n🎁 Бонус: AI MONEY GUIDE гайды каналдың ішінде тұр, сізге тегін.",
        reply_markup: { inline_keyboard: [[{ text: "🚀 Каналға кіру", url: inv.result.invite_link }]] },
      });
    } else if (act === "no") {
      sent = await tg(env, "sendMessage", {
        chat_id: chatId,
        text: "❗️ Төлеміңіз табылмады. Чекті қайта тексеріп, осында қайта жіберіңіз немесе сұрағыңызды жазыңыз.",
      });
    }
    if (!sent.ok) {
      return tg(env, "answerCallbackQuery", { callback_query_id: q.id, show_alert: true, text: "Хабар клиентке жетпеді: " + String(sent.description || "белгісіз қате").slice(0, 120) });
    }
    const mark = act === "ok" ? "\n\n✅ РАСТАЛДЫ — сілтеме жіберілді" : "\n\n❌ ҚАБЫЛДАНБАДЫ";
    const m = q.message || {};
    const base = m.caption || m.text || "";
    const edit = m.caption !== undefined || m.photo || m.document ? "editMessageCaption" : "editMessageText";
    const payload = { chat_id: m.chat && m.chat.id, message_id: m.message_id, reply_markup: { inline_keyboard: [] } };
    payload[edit === "editMessageCaption" ? "caption" : "text"] = base + mark;
    await tg(env, edit, payload);
    return tg(env, "answerCallbackQuery", { callback_query_id: q.id, text: act === "ok" ? "Расталды ✅" : "Қабылданбады" });
  }

  // Админ ботты каналға қосқанда каналдың ID-ін айтады
  if (u.my_chat_member) {
    const c = u.my_chat_member;
    if (String(c.from.id) === admin && c.chat.type !== "private" && c.new_chat_member.status === "administrator") {
      return tg(env, "sendMessage", { chat_id: admin, text: "📢 «" + c.chat.title + "» каналына қосылдым.\nCHANNEL_ID: " + c.chat.id +
        (c.new_chat_member.can_invite_users ? "" : "\n\n❗️ Маған «Жазылушыларды қосу» рұқсатын беріңіз.") });
    }
    return;
  }

  const msg = u.message;
  if (!msg || !msg.chat || msg.chat.type !== "private") return;
  const chatId = msg.chat.id;
  const text = (msg.text || "").trim();

  if (text === "/myid") {
    return tg(env, "sendMessage", { chat_id: chatId, text: "Сіздің ID: " + chatId });
  }

  if (text.startsWith("/start")) {
    return tg(env, "sendMessage", {
      chat_id: chatId,
      text:
        "Сәлеметсіз бе! 👋\n\n" +
        "Бұл — «Claude арқылы телефонмен видео жасау» курсы.\n\n" +
        "💰 Бағасы: " + price + "\n" +
        "♾ Бір рет төлейсіз, сабақтар шексіз ашық\n" +
        "🎁 Төлем жасаған соң AI MONEY GUIDE гайды тегін беріледі",
      reply_markup: { inline_keyboard: [[PAY_BTN]] },
    });
  }

  if (msg.photo || msg.document) {
    if (!admin) {
      return tg(env, "sendMessage", { chat_id: chatId, text: "Чек алынды. Жақын арада жауап береміз 🙏" });
    }
    const who = [msg.from.first_name, msg.from.last_name].filter(Boolean).join(" ") +
      (msg.from.username ? " (@" + msg.from.username + ")" : "") + "\nID: " + chatId;
    await tg(env, "copyMessage", {
      chat_id: admin,
      from_chat_id: chatId,
      message_id: msg.message_id,
      caption: "🧾 Жаңа чек\n" + who + (msg.caption ? "\n\nХабар: " + msg.caption : ""),
      reply_markup: {
        inline_keyboard: [[
          { text: "✅ Растау", callback_data: "ok:" + chatId },
          { text: "❌ Қабылдамау", callback_data: "no:" + chatId },
        ]],
      },
    });
    return tg(env, "sendMessage", {
      chat_id: chatId,
      text: "🧾 Чек алынды! Тексеріп жатырмыз, расталған соң каналға кіретін сілтеме осында келеді ⏳",
    });
  }

  if (String(chatId) === admin) return;
  // Басқа хабарларды админге жеткізу
  if (admin && text) {
    const who = [msg.from.first_name, msg.from.last_name].filter(Boolean).join(" ") +
      (msg.from.username ? " (@" + msg.from.username + ")" : "") + ", ID: " + chatId;
    await tg(env, "sendMessage", { chat_id: admin, text: "💬 " + who + ":\n" + text });
  }
  return tg(env, "sendMessage", {
    chat_id: chatId,
    text: "Хабарыңызды алдық 🙏\nКурсқа қосылу үшін төмендегі батырманы басыңыз 👇",
    reply_markup: { inline_keyboard: [[PAY_BTN]] },
  });
}

function sendPay(env, chatId, price) {
  if (!env.KASPI_PHONE) return tg(env, "sendMessage", { chat_id: chatId, text: "Төлем жақында ашылады 🙏" });
  return tg(env, "sendMessage", {
    chat_id: chatId,
    text:
      "Қалай төлейсіз:\n\n" +
      "1️⃣ Kaspi-ге " + price + " аударыңыз:\n" + env.KASPI_PHONE + (env.KASPI_NAME ? " (" + env.KASPI_NAME + ")" : "") + "\n\n" +
      "2️⃣ Чектің скриншотын осы чатқа жіберіңіз 📸\n\n" +
      "3️⃣ Төлем расталған соң жабық каналға кіретін сілтеме осында келеді ✅\n\n" +
      "🎁 AI MONEY GUIDE гайды каналдың ішінде, сізге тегін",
  });
}

async function tg(env, method, body) {
  const r = await fetch("https://api.telegram.org/bot" + env.BOT_TOKEN + "/" + method, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return r.json();
}

async function sha(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 48);
}
