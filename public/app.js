const form = document.querySelector("#campaign-form");
const statusText = document.querySelector("#status");
const exampleButton = document.querySelector("#example-button");
const textButton = document.querySelector("#generate-text-button");
const imageButton = document.querySelector("#generate-image-button");
const downloadButton = document.querySelector("#download-button");
const campaignImage = document.querySelector("#campaign-image");
const imagePlaceholder = document.querySelector("#image-placeholder");

const resultFields = ["concept", "headline", "caption", "story", "landingText"];
let visualPrompt = "";

const exampleBriefing = {
  nomeNegocio: "Café Ipê",
  produto: "Bolo de laranja",
  descricao: "Bolo de laranja feito no local e vendido em fatias.",
  preco: "R$ 12 por fatia",
  validade: "Válido até domingo enquanto houver disponibilidade",
  publico: "Pessoas que moram ou trabalham nas proximidades",
  tom: "acolhedor e simples",
  restricoes: "Não afirmar que o bolo é sem glúten ou sem lactose.",
};

function setStatus(message, type = "") {
  statusText.textContent = message;
  statusText.className = `status ${type}`.trim();
}

function fillExample() {
  Object.entries(exampleBriefing).forEach(([field, value]) => {
    const element = form.elements[field];
    if (element) element.value = value;
  });
  updateOfferPreview();
  setStatus("Exemplo Café Ipê preenchido. Confira os dados antes de gerar.");
}

function readBriefing() {
  return {
    nomeNegocio: form.elements.nomeNegocio.value.trim(),
    produto: form.elements.produto.value.trim(),
    descricao: form.elements.descricao.value.trim(),
    preco: form.elements.preco.value.trim(),
    validade: form.elements.validade.value.trim(),
    publico: form.elements.publico.value.trim(),
    tom: form.elements.tom.value.trim(),
    restricoes: form.elements.restricoes.value.trim(),
  };
}

function updateOfferPreview(briefing = readBriefing()) {
  document.querySelector("#offer-name").textContent = briefing.nomeNegocio || "Café Ipê";
  document.querySelector("#offer-product").textContent = briefing.produto || "Bolo de laranja";
  document.querySelector("#offer-price").textContent = briefing.preco || "R$ 12 por fatia";
  document.querySelector("#offer-validity").textContent = briefing.validade || "Válido até domingo enquanto houver disponibilidade.";

  document.querySelector("#landing-name").textContent = briefing.nomeNegocio || "Café Ipê";
  document.querySelector("#landing-headline").textContent = briefing.produto || "Bolo de laranja em fatias";
  document.querySelector("#landing-price").textContent = briefing.preco || "R$ 12 por fatia";
  document.querySelector("#landing-validity").textContent = briefing.validade || "Válido até domingo enquanto houver disponibilidade.";
}

exampleButton.addEventListener("click", fillExample);

form.addEventListener("input", () => updateOfferPreview());

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const briefing = readBriefing();
  textButton.disabled = true;
  imageButton.disabled = true;
  setStatus("Gerando os textos da campanha...", "loading");

  try {
    const response = await fetch("/api/generate-text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(briefing),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Não foi possível gerar os textos. Tente novamente.");
    }

    for (const field of resultFields) {
      document.querySelector(`#${field}`).textContent = typeof data[field] === "string" ? data[field] : "";
    }

    visualPrompt = typeof data.visualPrompt === "string" ? data.visualPrompt : "";
    document.querySelector("#landing-headline").textContent = data.headline || briefing.produto;
    document.querySelector("#landing-caption").textContent = data.landingText || "Confira a oferta fictícia desta atividade.";

    imageButton.disabled = !visualPrompt;
    setStatus("Textos gerados. Leia, revise e confira todos os fatos.");
  } catch (error) {
    setStatus(error.message || "Não foi possível gerar os textos. Tente novamente.", "error");
  } finally {
    textButton.disabled = false;
  }
});

imageButton.addEventListener("click", async () => {
  if (!visualPrompt) {
    setStatus("Gere os textos primeiro para obter a descrição da imagem.", "error");
    return;
  }

  imageButton.disabled = true;
  setStatus("Gerando a imagem da campanha...", "loading");

  try {
    const response = await fetch("/api/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: visualPrompt }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Não foi possível gerar a imagem. Tente novamente.");
    }

    const blob = await response.blob();
    const newUrl = URL.createObjectURL(blob);

    if (campaignImage.dataset.objectUrl) {
      URL.revokeObjectURL(campaignImage.dataset.objectUrl);
    }

    campaignImage.dataset.objectUrl = newUrl;
    campaignImage.src = newUrl;
    campaignImage.hidden = false;
    imagePlaceholder.hidden = true;
    downloadButton.disabled = false;
    setStatus("Imagem gerada. Revise também a imagem antes de usar.");
  } catch (error) {
    setStatus(error.message || "Não foi possível gerar a imagem. Tente novamente.", "error");
  } finally {
    imageButton.disabled = false;
  }
});

document.querySelectorAll(".copy-button").forEach((button) => {
  button.addEventListener("click", async () => {
    const field = button.dataset.copy;
    const text = document.querySelector(`#${field}`).textContent;

    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setStatus("Texto copiado para a área de transferência.");
    } catch (_error) {
      setStatus("Não foi possível copiar automaticamente. Selecione o texto manualmente.", "error");
    }
  });
});

downloadButton.addEventListener("click", () => {
  if (!campaignImage.src) return;

  const link = document.createElement("a");
  link.href = campaignImage.src;
  link.download = "cafe-ipe-campanha.jpg";
  link.click();
});

window.addEventListener("beforeunload", () => {
  if (campaignImage.dataset.objectUrl) {
    URL.revokeObjectURL(campaignImage.dataset.objectUrl);
  }
});

fillExample();
