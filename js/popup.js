document.addEventListener("DOMContentLoaded", () => {
    const fontUrlInput = document.getElementById("fontUrl");
    const applyButton = document.getElementById("applyFont");
    const clearButton = document.getElementById("clearFont");

    // Recupera a fonte armazenada
    chrome.storage.sync.get("fontUrl", (data) => {
        if (data.fontUrl) {
            fontUrlInput.value = data.fontUrl;
        }
    });

    applyButton.addEventListener("click", async () => {
        const fontUrl = fontUrlInput.value.trim();

        if (isValidFontUrl(fontUrl)) {
            chrome.storage.sync.set({ fontUrl }, async () => {
                const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

                if (tab && tab.url && isValidPage(tab.url)) {
                    chrome.scripting.executeScript({
                        target: { tabId: tab.id, allFrames: true },
                        function: applyFont,
                        args: [fontUrl]
                    });
                } else {
                    alert("Não é possível modificar esta página.");
                }
            });
            console.log("inseriu fonte");
        } else {
            alert("URL inválida. Insira um link válido para uma fonte.");
        }
    });

    clearButton.addEventListener("click", async () => {
        chrome.storage.sync.remove("fontUrl", async () => {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

            if (tab && tab.url && isValidPage(tab.url)) {
                chrome.scripting.executeScript({
                    target: { tabId: tab.id, allFrames: true },
                    function: removeFont
                });
            }
        });

        fontUrlInput.value = "";
    });

    function isValidFontUrl(url) {
        return url.match(/\.(woff|woff2|ttf|otf)$/);
    }

    function isValidPage(url) {
        return !url.startsWith("chrome://") && 
               !url.startsWith("edge://") && 
               !url.startsWith("about:") && 
               !url.includes("chrome.google.com/webstore");
    }

    function applyFont(fontUrl) {
        const style = document.createElement("style");
        style.id = "customFontStyle";
        style.textContent = `
            @font-face {
                font-family: 'CustomFont';
                src: url('${fontUrl}') format('woff2');
            }
            * {
                font-family: 'CustomFont' !important;
            }
        `;
        document.head.appendChild(style);
    }

    function removeFont() {
        const existingStyle = document.getElementById("customFontStyle");
        if (existingStyle) {
            existingStyle.remove();
        }
    }
});
