// Endpoint didático: a imagem é gerada pelo Workers AI, sem publicar nada.
export async function onRequestPost(context) {
  const { env } = context;

  try {
    const body = await context.request.json();
    const headline = String(body.headline || "Bolo de fubá por R$ 12").slice(0, 300);

    if (!env.IMAGE_MODEL) {
      return jsonResponse({
        error: "IMAGE_MODEL não configurada. Consulte a documentação oficial atual do Workers AI e informe o ID confirmado do modelo em IMAGE_MODEL.",
      }, 503);
    }

    const prompt = [
      "Fotografia publicitária elegante de fatias de bolo de fubá em uma mesa acolhedora de cafeteria.",
      "Texto visual não deve conter palavras nem números.",
      "Identidade fictícia, brasileira, profissional e convidativa.",
      `Ideia da campanha: ${headline}`,
      "Proibido mostrar logo real, endereço, telefone, QR code ou redes sociais.",
    ].join(" ");

    // Entrada, saída e dimensão devem ser confirmadas para o modelo escolhido.
    const modelResult = await env.AI.run(env.IMAGE_MODEL, { prompt });

    if (modelResult instanceof Uint8Array || modelResult instanceof ArrayBuffer) {
      const bytes = modelResult instanceof Uint8Array ? modelResult : new Uint8Array(modelResult);
      return new Response(bytes, {
        status: 200,
        headers: { "Content-Type": "image/png", "Cache-Control": "no-store" },
      });
    }

    if (modelResult?.image instanceof Uint8Array) {
      return new Response(modelResult.image, {
        status: 200,
        headers: { "Content-Type": "image/png", "Cache-Control": "no-store" },
      });
    }

    if (typeof ReadableStream !== "undefined" && modelResult instanceof ReadableStream) {
      return new Response(modelResult, {
        status: 200,
        headers: { "Content-Type": "image/png", "Cache-Control": "no-store" },
      });
    }

    return jsonResponse({
      error: "O modelo foi chamado, mas o formato da resposta não foi reconhecido. Confirme a documentação oficial atual deste modelo.",
    }, 501);
  } catch (error) {
    return jsonResponse({ error: `Falha ao gerar imagem: ${error.message}` }, 500);
  }
}

export async function onRequest(context) {
  return jsonResponse({ error: "Use o método POST neste endpoint." }, 405);
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json;charset=UTF-8" },
  });
}
