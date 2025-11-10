chrome.storage.sync.get("fontUrl", (data) => {
    if (data.fontUrl) {
        applyFont(data.fontUrl);
    }
});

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
