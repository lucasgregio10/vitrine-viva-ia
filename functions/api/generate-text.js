// Endpoint didático: recebe os dados da campanha e pede textos ao Workers AI.
export async function onRequestPost(context) {
  const { env } = context;

  try {
    const body = await context.request.json();
    const audience = String(body.audience || "público local").slice(0, 200);
    const objective = String(body.objective || "divulgar a oferta").slice(0, 200);
    const tone = String(body.tone || "acolhedor e simples").slice(0, 100);

    if (!env.TEXT_MODEL) {
      return jsonResponse({
        error: "TEXT_MODEL não configurada. Consulte a documentação oficial atual do Workers AI e informe o ID confirmado do modelo em TEXT_MODEL.",
      }, 503);
    }

    const prompt = [
      "Crie uma campanha curta em português para uma aula de marketing digital.",
      "Produto fictício: fatia de bolo de fubá do Café Ipê.",
      "Preço: R$ 12 por fatia.",
      "Validade: até domingo, enquanto houver disponibilidade.",
      `Público: ${audience}.`,
      `Objetivo: ${objective}.`,
      `Tom: ${tone}.`,
      "Não invente endereço, telefone, WhatsApp, e-mail ou redes sociais.",
      "Responda apenas em JSON com: headline e caption.",
    ].join("\n");

    // O formato de entrada deve ser confirmado na documentação oficial do modelo escolhido.
    const modelResult = await env.AI.run(env.TEXT_MODEL, {
      messages: [{ role: "user", content: prompt }],
    });

    const rawText = extractText(modelResult);
    const parsed = tryParseJson(rawText);

    return jsonResponse({
      headline: parsed?.headline || "Bolo de fubá fresquinho por R$ 12",
      caption: parsed?.caption || rawText || "Uma fatia especial do Café Ipê, válida até domingo enquanto houver disponibilidade.",
    });
  } catch (error) {
    return jsonResponse({ error: `Falha ao gerar textos: ${error.message}` }, 500);
  }
}

export async function onRequest(context) {
  return jsonResponse({ error: "Use o método POST neste endpoint." }, 405);
}

function extractText(result) {
  if (typeof result === "string") return result;
  if (result?.response) return String(result.response);
  if (result?.choices?.[0]?.message?.content) return String(result.choices[0].message.content);
  return "";
}

function tryParseJson(text) {
  try {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    return start >= 0 && end > start ? JSON.parse(text.slice(start, end + 1)) : null;
  } catch (_error) {
    return null;
  }
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json;charset=UTF-8" },
  });
}
