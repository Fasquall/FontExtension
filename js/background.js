chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === "complete" && tab.url && isValidPage(tab.url)) {
        chrome.storage.sync.get("fontUrl", (data) => {
            if (data.fontUrl) {
                chrome.scripting.executeScript({
                    target: { tabId },
                    function: applyFont,
                    args: [data.fontUrl]
                });
            }
        });
    }
});

// Função para verificar se a URL é válida (não é chrome:// ou edge://)
function isValidPage(url) {
    return !url.startsWith("chrome://") && !url.startsWith("edge://") && !url.startsWith("about:");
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
