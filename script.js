// 이 파일은 고칠 필요가 없습니다. 내용은 config.js 에서 바꾸세요.
(function () {
  const C = window.CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  document.title = C.pageTitle || "감사장";
  $("photo").src = C.photo || "";
  $("photo").onerror = function () {
    // 사진 파일이 없을 때 안내 상자 표시
    const box = document.createElement("div");
    box.className = "photo-empty";
    box.textContent = `사진 파일을 찾을 수 없어요: ${C.photo}`;
    this.replaceWith(box);
  };
  $("title").textContent = C.title || "";
  $("message").innerHTML = (C.message || []).map((l) => `<p>${esc(l)}</p>`).join("");
  $("names").innerHTML = (C.names || []).map((l) => `<p>${esc(l)}</p>`).join("");

  // 로딩 타자 효과
  const loading = $("loading");
  const text = C.loadingText || "";
  if (!text) loading.remove();
  else {
    let i = 0;
    const t = setInterval(() => {
      $("typing").textContent = text.slice(0, ++i);
      if (i >= text.length) {
        clearInterval(t);
        setTimeout(() => { loading.classList.add("hide"); setTimeout(() => loading.remove(), 900); }, 900);
      }
    }, 110);
  }

  // 스크롤 페이드인
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll(".fade").forEach((el) => io.observe(el));

  // 배경음악 (브라우저 정책상 첫 터치 후 재생)
  if (C.music) {
    const bgm = $("bgm"), btn = $("musicBtn");
    bgm.src = C.music;
    btn.hidden = false;
    btn.classList.add("off");
    const play = () => bgm.play().then(() => btn.classList.remove("off")).catch(() => {});
    document.addEventListener("click", function first(e) {
      document.removeEventListener("click", first);
      if (e.target.closest("#musicBtn")) return;
      play();
    });
    btn.addEventListener("click", () => {
      if (bgm.paused) play(); else { bgm.pause(); btn.classList.add("off"); }
    });
  }

  // 카카오톡 공유하기
  const pageUrl = C.siteUrl || location.href.split("#")[0];
  const absUrl = (p) => { try { return new URL(p, pageUrl).href; } catch (_) { return p; } };

  let kakaoReady = false;
  if (C.kakaoKey && window.Kakao) {
    try {
      if (!Kakao.isInitialized()) Kakao.init(C.kakaoKey);
      kakaoReady = Kakao.isInitialized();
    } catch (e) { console.warn("카카오 초기화 실패:", e); }
  }

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(pageUrl); } catch (_) {}
    $("toast").classList.add("show");
    setTimeout(() => $("toast").classList.remove("show"), 1800);
  };

  $("shareBtn").addEventListener("click", () => {
    if (!kakaoReady) return copyLink(); // 키가 없으면 링크 복사
    const link = { mobileWebUrl: pageUrl, webUrl: pageUrl };
    try {
      Kakao.Share.sendDefault({
        objectType: "feed",
        content: {
          title: C.shareTitle || C.title || document.title,
          description: C.shareDescription || "",
          imageUrl: absUrl(C.shareImage || C.photo),
          link
        },
        buttons: [{ title: C.shareButton || "감사장 보기", link }]
      });
    } catch (e) {
      console.warn("카카오 공유 실패:", e);
      copyLink();
    }
  });
})();
