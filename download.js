const OWNER = "catxproductions";
const REPOSITORY = "Fracturius";
const RELEASES_API = `https://api.github.com/repos/${OWNER}/${REPOSITORY}/releases?per_page=100`;

const elements = {
  select: document.querySelector("#release-select"),
  title: document.querySelector("#release-title"),
  meta: document.querySelector("#release-meta"),
  button: document.querySelector("#download-button"),
  notes: document.querySelector("#release-notes"),
  status: document.querySelector("#download-status")
};

let supportedReleases = [];

function setStatus(message, isError = false) {
  elements.status.textContent = message;
  elements.status.classList.toggle("error", isError);
}

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric", month: "long", day: "numeric"
  }).format(date);
}

function findWindowsAsset(release) {
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const executables = assets.filter(asset => /\.exe$/i.test(asset.name));
  const installers = assets.filter(asset => /\.msi$/i.test(asset.name));
  const archives = assets.filter(asset => /\.zip$/i.test(asset.name));
  const preferred = [...executables, ...installers, ...archives];
  return preferred[0] ?? null;
}

function assetLabel(asset) {
  if (/\.exe$/i.test(asset.name)) return "Download .EXE";
  if (/\.msi$/i.test(asset.name)) return "Download installer";
  return "Download Windows package";
}

function showRelease(release) {
  if (!release) {
    elements.title.textContent = "No Windows build published yet";
    elements.meta.textContent = "When a Windows .exe, .msi, or .zip is attached to a Fracturius release, it will appear here.";
    elements.button.href = "#";
    elements.button.textContent = "No build available";
    elements.button.setAttribute("aria-disabled", "true");
    elements.notes.href = `https://github.com/${OWNER}/${REPOSITORY}/releases`;
    setStatus("No downloadable Windows asset is attached to a published release yet.");
    return;
  }

  const asset = findWindowsAsset(release);
  elements.title.textContent = release.name || release.tag_name || "Fracturius release";
  elements.meta.textContent = [
    release.tag_name,
    "Published " + formatDate(release.published_at),
    asset ? asset.name + " · " + formatBytes(asset.size) : "No Windows asset attached"
  ].filter(Boolean).join("  ·  ");
  elements.notes.href = release.html_url || `https://github.com/${OWNER}/${REPOSITORY}/releases`;

  if (asset?.browser_download_url) {
    elements.button.href = asset.browser_download_url;
    elements.button.textContent = assetLabel(asset);
    elements.button.removeAttribute("aria-disabled");
    elements.button.setAttribute("download", asset.name);
    setStatus("Ready: " + asset.name);
  } else {
    elements.button.href = "#";
    elements.button.textContent = "No Windows build in this release";
    elements.button.setAttribute("aria-disabled", "true");
    elements.button.removeAttribute("download");
    setStatus("This release has no .exe, .msi, or .zip Windows asset.", true);
  }
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "Size unavailable";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

async function loadReleases() {
  try {
    const response = await fetch(RELEASES_API, {
      headers: { Accept: "application/vnd.github+json" }
    });
    if (!response.ok) {
      throw new Error("GitHub returned HTTP " + response.status + ".");
    }
    const releases = await response.json();
    supportedReleases = releases
      .filter(release => !release.draft && !release.prerelease && findWindowsAsset(release));

    elements.select.replaceChildren();
    if (supportedReleases.length === 0) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No Windows releases available";
      elements.select.append(option);
      elements.select.disabled = true;
      elements.title.textContent = "No Windows build published yet";
      elements.meta.textContent = "Publish a GitHub Release on the Fracturius website repository and attach a Windows .exe, .msi, or .zip asset.";
      elements.button.href = "#";
      elements.button.textContent = "No build available";
      elements.button.setAttribute("aria-disabled", "true");
      setStatus("No Windows release assets found. The downloader is connected and waiting for the first build.");
      return;
    }

    for (let index = 0; index < supportedReleases.length; index++) {
      const release = supportedReleases[index];
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = (release.name || release.tag_name) + (index === 0 ? " — latest" : "");
      elements.select.append(option);
    }
    elements.select.disabled = false;
    elements.select.value = "0";
    showRelease(supportedReleases[0]);
  } catch (error) {
    elements.title.textContent = "Could not load releases";
    elements.meta.textContent = "The release list could not be retrieved right now.";
    elements.select.disabled = true;
    elements.button.href = "#";
    elements.button.textContent = "Downloads unavailable";
    elements.button.setAttribute("aria-disabled", "true");
    setStatus(error instanceof Error ? error.message : "Unknown release lookup error.", true);
  }
}

elements.select.addEventListener("change", () => {
  const release = supportedReleases[Number(elements.select.value)];
  showRelease(release ?? null);
});

loadReleases();
