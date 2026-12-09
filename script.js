const imageInput = document.getElementById("imageInput");
const uploadZone = document.getElementById("uploadZone");
const previewPanel = document.getElementById("previewPanel");
const imagePreview = document.getElementById("imagePreview");
const fileName = document.getElementById("fileName");
const analyzeButton = document.getElementById("analyzeButton");
const removeButton = document.getElementById("removeButton");
const statusBox = document.getElementById("status");
const resultsSection = document.getElementById("resultsSection");
const analysisOutput = document.getElementById("analysisOutput");
const newAnalysisButton = document.getElementById("newAnalysisButton");

let selectedFile = null;
let previewUrl = null;

function showStatus(message, isError = false) {
  statusBox.textContent = message;
  statusBox.classList.toggle("error", isError);
}

function selectImage(file) {
  if (!file) return;
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    showStatus("Please select a JPG, PNG, or WEBP image.", true);
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    showStatus("This image is larger than 8 MB. Please choose a smaller image.", true);
    return;
  }

  selectedFile = file;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  imagePreview.src = previewUrl;
  fileName.textContent = `${file.name} · ${(file.size / (1024 * 1024)).toFixed(2)} MB`;
  previewPanel.classList.remove("hidden");
  analyzeButton.disabled = false;
  resultsSection.classList.add("hidden");
  showStatus("Photograph ready. Select Analyze photograph when you are ready.");
}

imageInput.addEventListener("change", () => selectImage(imageInput.files[0]));
removeButton.addEventListener("click", () => {
  selectedFile = null;
  imageInput.value = "";
  previewPanel.classList.add("hidden");
  analyzeButton.disabled = true;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  showStatus("Image removed. Choose another photograph.");
});

["dragenter", "dragover"].forEach(eventName => {
  uploadZone.addEventListener(eventName, event => {
    event.preventDefault();
    uploadZone.classList.add("dragover");
  });
});
["dragleave", "drop"].forEach(eventName => {
  uploadZone.addEventListener(eventName, event => {
    event.preventDefault();
    uploadZone.classList.remove("dragover");
  });
});
uploadZone.addEventListener("drop", event => {
  const file = event.dataTransfer.files[0];
  selectImage(file);
});

analyzeButton.addEventListener("click", async () => {
  if (!selectedFile) {
    showStatus("Please choose a photograph first.", true);
    return;
  }

  const formData = new FormData();
  formData.append("image", selectedFile);
  analyzeButton.disabled = true;
  analyzeButton.textContent = "Analyzing photograph...";
  showStatus("EARTHGUARD AI is examining the photograph. This may take a little while.");
  resultsSection.classList.add("hidden");

  try {
    const response = await fetch("/api/analyze", { method: "POST", body: formData });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Analysis failed. Please try again.");

    analysisOutput.textContent = data.analysis;
    resultsSection.classList.remove("hidden");
    showStatus("Your environmental report is ready.");
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    showStatus(error.message || "Unable to connect to EARTHGUARD AI. Check that the server is running.", true);
  } finally {
    analyzeButton.disabled = !selectedFile;
    analyzeButton.innerHTML = 'Analyze photograph <span>→</span>';
  }
});

newAnalysisButton.addEventListener("click", () => {
  resultsSection.classList.add("hidden");
  showStatus("Choose another photograph to begin a new analysis.");
  window.scrollTo({ top: 0, behavior: "smooth" });
});
