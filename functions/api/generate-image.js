// Endpoint didático: a imagem é gerada pelo Workers AI, sem publicar nada.
export async function onRequestPost(context) {
  let body;

  try {
    body = await context.request.json();
  } catch (_error) {
    return jsonResponse({ error: "Envie um JSON válido." }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse({ error: "Envie um objeto JSON válido." }, 400);
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) {
    return jsonResponse({ error: "Informe o prompt visual da imagem." }, 400);
  }

  if (prompt.length > 2048) {
    return jsonResponse({ error: "O prompt visual excede o limite permitido de 2048 caracteres." }, 400);
  }

  if (!context.env?.AI) {
    return jsonResponse({ error: "O serviço de inteligência artificial não está disponível neste momento." }, 503);
  }

  if (!context.env.IMAGE_MODEL) {
    return jsonResponse({ error: "O modelo de imagem não está configurado." }, 503);
  }

  try {
    // Formato fornecido para FLUX.1 schnell: prompt e, opcionalmente, steps.
    const modelResult = await context.env.AI.run(context.env.IMAGE_MODEL, {
      prompt,
    });

    if (!modelResult || typeof modelResult.image !== "string" || !modelResult.image.trim()) {
      console.error("Resposta FLUX sem imagem:", {
        topLevelKeys: modelResult && typeof modelResult === "object" ? Object.keys(modelResult).slice(0, 20) : [],
      });
      return jsonResponse({ error: "A imagem não pôde ser processada neste momento." }, 503);
    }

    const imageBytes = base64ToBytes(modelResult.image);
    if (!imageBytes || imageBytes.byteLength === 0) {
      return jsonResponse({ error: "A imagem não pôde ser processada neste momento." }, 503);
    }

    if (imageBytes[0] !== 0xff || imageBytes[1] !== 0xd8 || imageBytes[2] !== 0xff) {
      return jsonResponse({ error: "O modelo não devolveu uma imagem JPEG válida. Tente novamente." }, 503);
    }

    return new Response(imageBytes, {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Falha na geração FLUX:", error?.name || "ErroWorkersAI", error);
    return jsonResponse({
      error: "Não foi possível gerar a imagem agora. Pode haver indisponibilidade ou cota atingida; aguarde e tente novamente.",
    }, 503);
  }
}

export async function onRequest(context) {
  return jsonResponse({ error: "Use o método POST neste endpoint." }, 405);
}

function base64ToBytes(base64) {
  try {
    const normalized = base64.replace(/^data:image\/[a-zA-Z]+;base64,/, "").replace(/\s/g, "");
    const binary = atob(normalized);
    const bytes = new Uint8Array(binary.length);

    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }

    return bytes;
  } catch (_error) {
    return null;
  }
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json;charset=UTF-8",
      "Cache-Control": "no-store",
    },
  });
}
