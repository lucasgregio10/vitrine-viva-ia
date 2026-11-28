const form = document.querySelector("#campaign-form");
const statusText = document.querySelector("#status");
const headline = document.querySelector("#headline");
const caption = document.querySelector("#caption");
const copyButton = document.querySelector("#copy-button");
const campaignImage = document.querySelector("#campaign-image");
const imagePlaceholder = document.querySelector("#image-placeholder");
const downloadButton = document.querySelector("#download-button");

const landingHeadline = document.querySelector("#landing-headline");
const landingCaption = document.querySelector("#landing-caption");

function setStatus(message) {
  statusText.textContent = message;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = document.querySelector("#generate-button");
  button.disabled = true;
  copyButton.disabled = true;
  setStatus("Gerando textos e preparando a imagem...");

  const data = {
    audience: form.elements.audience.value,
    objective: form.elements.objective.value,
    tone: form.elements.tone.value,
  };

  try {
    const textResponse = await fetch("/api/generate-text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const textData = await textResponse.json();
    if (!textResponse.ok) throw new Error(textData.error || "Não foi possível gerar os textos.");

    headline.value = textData.headline || "";
    caption.value = textData.caption || "";
    landingHeadline.textContent = headline.value || "Uma fatia de aconchego no seu dia";
    landingCaption.textContent = caption.value || "Experimente o bolo de fubá em fatias por R$ 12.";
    copyButton.disabled = false;

    const imageResponse = await fetch("/api/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ headline: headline.value, caption: caption.value }),
    });

    if (!imageResponse.ok) {
      const errorData = await imageResponse.json();
      throw new Error(errorData.error || "Não foi possível gerar a imagem.");
    }

    const imageBlob = await imageResponse.blob();
    const imageUrl = URL.createObjectURL(imageBlob);

    if (campaignImage.dataset.objectUrl) {
      URL.revokeObjectURL(campaignImage.dataset.objectUrl);
    }

    campaignImage.dataset.objectUrl = imageUrl;
    campaignImage.src = imageUrl;
    campaignImage.hidden = false;
    imagePlaceholder.hidden = true;
    downloadButton.disabled = false;
    setStatus("Campanha gerada com sucesso.");
  } catch (error) {
    setStatus(error.message);
  } finally {
    button.disabled = false;
  }
});

copyButton.addEventListener("click", async () => {
  const content = `${headline.value}\n\n${caption.value}`;

  try {
    await navigator.clipboard.writeText(content);
    setStatus("Textos copiados para a área de transferência.");
  } catch (_error) {
    setStatus("Não foi possível copiar. Selecione os textos manualmente.");
  }
});

downloadButton.addEventListener("click", () => {
  const link = document.createElement("a");
  link.href = campaignImage.src;
  link.download = "cafe-ipe-campanha.png";
  link.click();
});
