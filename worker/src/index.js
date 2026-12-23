/**
 * FixNS Cloudflare Worker
 * - POST /api/lead       -> Принимает FormData с сайта и отправляет заявку + фото в Telegram-бот
 * - POST /api/ai-assist  -> ИИ-помощник описания задачи (Gemini Flash или Cloudflare Workers AI)
 * - GET  /api/health     -> Проверка статуса воркера (без раскрытия секретов)
 */

const MAX_PHOTOS = 5;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB после клиентского сжатия
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const DEFAULT_ALLOWED_ORIGINS = [
  "https://atcpulkovo11-ops.github.io",
  "http://localhost:8000",
  "http://localhost:3000",
  "http://127.0.0.1:8000",
  "http://127.0.0.1:5500",
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = buildCorsHeaders(request, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    try {
      if (url.pathname === "/api/health" && request.method === "GET") {
        return jsonResponse(
          {
            ok: true,
            service: "fixns-worker",
            telegramConfigured: Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID),
            aiProvider: env.GEMINI_API_KEY
              ? "gemini-flash"
              : env.AI
              ? "workers-ai"
              : "none",
          },
          200,
          corsHeaders
        );
      }

      if (url.pathname === "/api/lead" && request.method === "POST") {
        return await handleLead(request, env, corsHeaders);
      }

      if (url.pathname === "/api/ai-assist" && request.method === "POST") {
        return await handleAiAssist(request, env, corsHeaders);
      }

      return jsonResponse({ ok: false, error: "Not found" }, 404, corsHeaders);
    } catch (err) {
      console.error("Worker unhandled error:", err);
      return jsonResponse({ ok: false, error: "Internal server error" }, 500, corsHeaders);
    }
  },
};

/* ---------------- CORS & Helpers ---------------- */

function buildCorsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowedList = (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const allowed = allowedList.length ? allowedList : DEFAULT_ALLOWED_ORIGINS;
  const allowOrigin = allowed.includes("*")
    ? "*"
    : allowed.includes(origin)
    ? origin
    : allowed[0];

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function jsonResponse(data, status, corsHeaders) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders,
    },
  });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function cleanText(value, maxLen = 500) {
  return String(value || "").trim().slice(0, maxLen);
}

/* ---------------- Telegram Lead Handler ---------------- */

async function handleLead(request, env, corsHeaders) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return jsonResponse(
      { ok: false, error: "Telegram secrets are not configured on Worker" },
      503,
      corsHeaders
    );
  }

  const contentType = request.headers.get("Content-Type") || "";
  if (!contentType.includes("multipart/form-data")) {
    return jsonResponse(
      { ok: false, error: "Expected multipart/form-data" },
      400,
      corsHeaders
    );
  }

  const formData = await request.formData();

  // Honeypot check: silently succeed to avoid teaching bots
  if (cleanText(formData.get("_gotcha"), 100)) {
    return jsonResponse({ ok: true }, 200, corsHeaders);
  }

  const category = cleanText(formData.get("category"), 60);
  const categoryLabel = cleanText(formData.get("categoryLabel"), 100) || category;
  const description = cleanText(formData.get("description"), 1500);
  const address = cleanText(formData.get("address"), 200);
  const preferredDate = cleanText(formData.get("preferredDate"), 40);
  const preferredTime = cleanText(formData.get("preferredTime"), 60);
  const messenger = cleanText(formData.get("messenger"), 30) || "Viber";
  const contact = cleanText(formData.get("contact"), 120);
  const lang = cleanText(formData.get("lang"), 10).toUpperCase() || "SR";

  if (!category || description.length < 4 || address.length < 2 || contact.length < 3) {
    return jsonResponse(
      { ok: false, error: "Missing required fields" },
      400,
      corsHeaders
    );
  }

  // Validate photos (strictly images, up to MAX_PHOTOS)
  const rawPhotos = formData.getAll("photos").filter((entry) => entry instanceof File && entry.size > 0);
  if (rawPhotos.length > MAX_PHOTOS) {
    return jsonResponse(
      { ok: false, error: `Maximum ${MAX_PHOTOS} photos allowed` },
      400,
      corsHeaders
    );
  }

  const photos = [];
  for (const file of rawPhotos) {
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return jsonResponse(
        { ok: false, error: "Only JPG, PNG, or WEBP photos are allowed" },
        400,
        corsHeaders
      );
    }
    if (file.size > MAX_PHOTO_BYTES) {
      return jsonResponse(
        { ok: false, error: "Photo exceeds size limit (5 MB)" },
        400,
        corsHeaders
      );
    }
    photos.push(file);
  }

  const timingParts = [preferredDate, preferredTime].filter(Boolean);
  const timingDisplay = timingParts.length ? timingParts.join(" · ") : "По договорённости";

  const messageHtml = [
    `🛠 <b>Новая заявка FixNS</b> [${escapeHtml(lang)}]`,
    ``,
    `📌 <b>Категория:</b> ${escapeHtml(categoryLabel)}`,
    `📝 <b>Описание:</b>`,
    `${escapeHtml(description)}`,
    ``,
    `📍 <b>Адрес (Нови-Сад):</b> ${escapeHtml(address)}`,
    `🕒 <b>Сроки:</b> ${escapeHtml(timingDisplay)}`,
    `💬 <b>Контакт (${escapeHtml(messenger)}):</b> <code>${escapeHtml(contact)}</code>`,
    photos.length ? `📷 <b>Фото:</b> ${photos.length} шт.` : `📷 <b>Фото:</b> без фото`,
  ].join("\n");

  const tgBase = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;
  const chatId = env.TELEGRAM_CHAT_ID;

  if (photos.length === 0) {
    await sendTelegramMessage(tgBase, chatId, messageHtml);
  } else if (photos.length === 1) {
    if (messageHtml.length <= 1000) {
      await sendTelegramPhoto(tgBase, chatId, photos[0], messageHtml);
    } else {
      await sendTelegramMessage(tgBase, chatId, messageHtml);
      await sendTelegramPhoto(tgBase, chatId, photos[0], "");
    }
  } else {
    if (messageHtml.length <= 1000) {
      await sendTelegramMediaGroup(tgBase, chatId, photos, messageHtml);
    } else {
      await sendTelegramMessage(tgBase, chatId, messageHtml);
      await sendTelegramMediaGroup(tgBase, chatId, photos, "");
    }
  }

  return jsonResponse({ ok: true }, 200, corsHeaders);
}

async function sendTelegramMessage(tgBase, chatId, html) {
  const resp = await fetch(`${tgBase}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: html,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Telegram sendMessage failed: ${resp.status} ${errText}`);
  }
}

async function sendTelegramPhoto(tgBase, chatId, file, captionHtml) {
  const fd = new FormData();
  fd.append("chat_id", chatId);
  fd.append("photo", file, file.name || "photo.jpg");
  if (captionHtml) {
    fd.append("caption", captionHtml);
    fd.append("parse_mode", "HTML");
  }
  const resp = await fetch(`${tgBase}/sendPhoto`, {
    method: "POST",
    body: fd,
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Telegram sendPhoto failed: ${resp.status} ${errText}`);
  }
}

async function sendTelegramMediaGroup(tgBase, chatId, files, captionHtml) {
  const fd = new FormData();
  fd.append("chat_id", chatId);

  const media = files.map((file, idx) => {
    const attachKey = `photo${idx}`;
    fd.append(attachKey, file, file.name || `photo_${idx + 1}.jpg`);
    const item = {
      type: "photo",
      media: `attach://${attachKey}`,
    };
    if (idx === 0 && captionHtml) {
      item.caption = captionHtml;
      item.parse_mode = "HTML";
    }
    return item;
  });

  fd.append("media", JSON.stringify(media));

  const resp = await fetch(`${tgBase}/sendMediaGroup`, {
    method: "POST",
    body: fd,
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Telegram sendMediaGroup failed: ${resp.status} ${errText}`);
  }
}

/* ---------------- AI Assistant Handler ---------------- */

async function handleAiAssist(request, env, corsHeaders) {
  let body;
  try {
    body = await request.json();
  } catch (_) {
    return jsonResponse({ ok: false, error: "Invalid JSON" }, 400, corsHeaders);
  }

  const description = cleanText(body.description, 1500);
  const categoryLabel = cleanText(body.categoryLabel || body.category, 100) || "Home repair";
  const lang = ["sr", "ru", "en"].includes(body.lang) ? body.lang : "sr";
  const answers = Array.isArray(body.answers)
    ? body.answers
        .slice(0, 5)
        .map((a) => ({
          question: cleanText(a.question, 200),
          answer: cleanText(a.answer, 200),
        }))
        .filter((a) => a.question && a.answer)
    : [];

  if (description.length < 3) {
    return jsonResponse({ ok: false, error: "Description too short" }, 400, corsHeaders);
  }

  const langNames = {
    sr: "Serbian (Latin script ONLY, ekavica, natural Novi Sad phrasing)",
    ru: "Russian",
    en: "English",
  };

  const systemPrompt = [
    "You are a concise, practical assistant for FixNS, a local handyman / home repair service in Novi Sad.",
    `Always respond ONLY in ${langNames[lang]}.`,
    "Your job: turn a short customer draft into a clear, technician-ready job description so the handyman can estimate a fixed price right away.",
    "Output STRICT JSON with exactly two keys:",
    '  "questions": array of 0 to 3 short, high-value clarifying questions (e.g. wall type, bracket owned or not, concealed vs external cistern, model/quantity). If the user already answered clarifying questions or the draft is already very detailed, return an empty array [].',
    '  "improvedDescription": string — a clean, structured, concise description (2-5 short lines, plain text, no markdown asterisks) summarizing the task and any user answers.',
    "Never invent facts the customer did not state. Never quote prices.",
  ].join("\n");

  const userLines = [
    `Category: ${categoryLabel}`,
    `Customer draft: ${description}`,
  ];
  if (answers.length) {
    userLines.push("Customer answers to clarifying questions:");
    answers.forEach((a) => userLines.push(`- ${a.question} -> ${a.answer}`));
  }
  const userPrompt = userLines.join("\n");

  let parsed = null;
  let provider = "";

  // 1) Prefer Gemini Flash if GEMINI_API_KEY secret is set
  if (env.GEMINI_API_KEY) {
    parsed = await callGeminiFlash(env.GEMINI_API_KEY, systemPrompt, userPrompt);
    provider = "Gemini Flash";
  }
  // 2) Otherwise fall back to Cloudflare Workers AI binding (zero extra API keys)
  else if (env.AI) {
    parsed = await callWorkersAi(env.AI, systemPrompt, userPrompt);
    provider = "Workers AI";
  } else {
    return jsonResponse(
      { ok: false, error: "No AI provider configured (set GEMINI_API_KEY or [ai] binding)" },
      503,
      corsHeaders
    );
  }

  const questions = Array.isArray(parsed.questions)
    ? parsed.questions
        .map((q) => cleanText(q, 180))
        .filter(Boolean)
        .slice(0, 3)
    : [];

  const improvedDescription = cleanText(parsed.improvedDescription, 1400) || description;

  return jsonResponse(
    {
      ok: true,
      questions,
      improvedDescription,
      provider,
    },
    200,
    corsHeaders
  );
}

async function callGeminiFlash(apiKey, systemPrompt, userPrompt) {
  const model = "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const resp = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 500,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Gemini API failed: ${resp.status} ${errText}`);
  }

  const data = await resp.json();
  const rawText =
    data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "{}";
  return safeParseJson(rawText);
}

async function callWorkersAi(aiBinding, systemPrompt, userPrompt) {
  const result = await aiBinding.run("@cf/meta/llama-3.1-8b-instruct-fast", {
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_tokens: 450,
    temperature: 0.3,
  });

  if (result && typeof result === "object") {
    if (result.response && typeof result.response === "object") {
      return result.response;
    }
    if (typeof result.response === "string") {
      return safeParseJson(result.response);
    }
    if (Array.isArray(result.questions) || typeof result.improvedDescription === "string") {
      return result;
    }
  }
  return safeParseJson(result);
}

function safeParseJson(raw) {
  if (raw && typeof raw === "object") return raw;
  const trimmed = String(raw || "").trim();
  try {
    return JSON.parse(trimmed);
  } catch (_) {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (_) {
        // fall through
      }
    }
    return { questions: [], improvedDescription: trimmed };
  }
}
