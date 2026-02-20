// content.js
// Geminiのタブタイトルを動的に書き換えるスクリプト

function extractChatTitle() {
  // 現在のパス
  const path = window.location.pathname; // 例: /app/xxxxxxxx

  // 特定のチャットを開いていない場合は除外
  if (path === '/app' || path === '/app/') {
      return "New Chat"; // 新規チャット画面
  }

  // 1. ヘッダーやサイドバーからタイトルを探す
  // Geminiのサイドバーでは現在のURLに合致するaタグがハイライトされていることが多い
  const currentChatLinks = Array.from(document.querySelectorAll(`a[href="${path}"]`));
  for (const link of currentChatLinks) {
       const parentNav = link.closest('nav');
       // サイドバー等のナビゲーション内にあるリンクを優先
       if (parentNav) {
           return link.textContent.trim();
       }
  }

  // 2. 他の要素からのフォールバック抽出
  // aria-selected="true" や tabindex="0" なリストアイテムを探す
  const activeItems = document.querySelectorAll('[aria-selected="true"], .active, [data-is-active="true"]');
  for (const item of activeItems) {
      if (item.tagName === 'A' && item.getAttribute('href') === path) {
         return item.textContent.trim();
      }
      const anchor = item.querySelector('a');
      if (anchor && anchor.getAttribute('href') === path) {
         return anchor.textContent.trim();
      }
  }

  // 抽出できなかった場合
  return null;
}

let lastSetTitle = "";

function updateTitle() {
  // 現在のタイトルを取得
  const currentTitle = document.title;
  
  // "Google Gemini" や "Gemini" などの一般的なタイトルである、
  // もしくは私たち自身が設定したタイトルがさらに別のものに書き換えられた場合に処理を実行
  const extractedTitle = extractChatTitle();
  
  if (extractedTitle) {
      const newTitle = `${extractedTitle} - Gemini`;
      
      // すでに目的のタイトルなら何もしない
      if (currentTitle !== newTitle && document.title !== newTitle) {
          document.title = newTitle;
          lastSetTitle = newTitle;
      }
  }
}

// ページのロード完了後の初期実行
setTimeout(updateTitle, 1000);
setTimeout(updateTitle, 3000); // 遅延読み込み対策

// DOM全体の変更を監視し、SPAのルーティングやサイドバーの遅延読み込みに対応する
const observer = new MutationObserver((mutations) => {
    let shouldUpdate = false;

    // titleタグ自体の変更を検知した場合
    for (const mutation of mutations) {
        if (mutation.target.nodeName === 'TITLE') {
             // Gemini本体がタイトルを上書きしようとした場合、私たちが設定したものでなければ上書きし直す
             if (document.title !== lastSetTitle && lastSetTitle !== "") {
                 shouldUpdate = true;
             }
        }
        // 他のDOMノードの追加によるサイドバーの描画検知など
        if (mutation.addedNodes.length > 0) {
            shouldUpdate = true;
        }
    }

    if (shouldUpdate) {
        // 重複実行を防ぐための簡易デバウンス
        clearTimeout(window.titleUpdateTimeout);
        window.titleUpdateTimeout = setTimeout(updateTitle, 200);
    }
});

// body全体とtitleの変更を監視
observer.observe(document.body, { childList: true, subtree: true });
const titleElement = document.querySelector('title');
if (titleElement) {
    observer.observe(titleElement, { childList: true });
}

// SPAでのルーティング（URL変更）を検知するためのHistory APIのパッチ
let lastUrl = window.location.pathname;
const originalPushState = history.pushState;
history.pushState = function() {
    originalPushState.apply(this, arguments);
    if (lastUrl !== window.location.pathname) {
        lastUrl = window.location.pathname;
        setTimeout(updateTitle, 200);
    }
};

const originalReplaceState = history.replaceState;
history.replaceState = function() {
    originalReplaceState.apply(this, arguments);
    if (lastUrl !== window.location.pathname) {
        lastUrl = window.location.pathname;
        setTimeout(updateTitle, 200);
    }
};

window.addEventListener('popstate', () => {
    if (lastUrl !== window.location.pathname) {
        lastUrl = window.location.pathname;
        setTimeout(updateTitle, 200);
    }
});
