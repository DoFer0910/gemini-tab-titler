// content.js
// Geminiのタブタイトルを動的に書き換えるスクリプト

function extractChatTitle() {
    const path = window.location.pathname; // 例: /app/xxxxxxxx

    // 新規チャット画面
    if (path === '/app' || path === '/app/') {
        return "New Chat";
    }

    // URLからChatIDを推測する
    let chatId = "";
    if (path.includes('/app/')) {
        const parts = path.split('/app/');
        if (parts.length > 1 && parts[1].length > 0) {
            chatId = parts[1].split('/')[0]; // クエリ等を除外した純粋なID
        }
    }

    if (chatId) {
        // 1. aタグのhrefにchatIdが含まれるものを探す (サイドバーのリンクなど)
        const allLinks = document.querySelectorAll('a');
        for (const link of allLinks) {
            const href = link.getAttribute('href');
            if (href && href.includes(chatId)) {
                const text = link.textContent.trim();
                // 極端な長さのテキストを除外
                if (text && text.length > 0 && text.length < 80) {
                    return text;
                }
            }
        }

        // 見つからない場合は最低限IDを使って画面遷移したことを知らせる
        return "Chat " + chatId.substring(0, 6);
    }

    return null;
}

let lastSetTitle = "";

function updateTitle() {
    const extractedTitle = extractChatTitle();

    if (extractedTitle) {
        const newTitle = `${extractedTitle} - Gemini`;

        // タイトルが現在設定されているべきものと異なれば上書きする
        if (document.title !== newTitle) {
            document.title = newTitle;
            lastSetTitle = newTitle;
        }
    }
}

// ページロード時の初期実行
updateTitle();
setTimeout(updateTitle, 1000);
setTimeout(updateTitle, 3000);

// 強力なフォールバック: 1秒ごとにURLやDOMの変化を監視して確実に追従させる
setInterval(updateTitle, 1000);

// MutationObserverによるタイトル上書きのブロック用（Gemini自体がタイトルを書き換えてきた場合用）
const observer = new MutationObserver((mutations) => {
    let shouldUpdate = false;
    for (const mutation of mutations) {
        if (mutation.target.nodeName === 'TITLE') {
            if (document.title !== lastSetTitle && lastSetTitle !== "") {
                shouldUpdate = true;
            }
        }
    }
    if (shouldUpdate) {
        updateTitle();
    }
});

const headNode = document.querySelector('head');
if (headNode) {
    observer.observe(headNode, { childList: true, subtree: true });
}
