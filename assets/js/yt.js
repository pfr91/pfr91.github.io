/* Click-to-play YouTube previews: the player is loaded only when the visitor clicks. */
(function () {
  "use strict";
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".yt-play") : null;
    if (!b) return;
    e.preventDefault();
    var id = b.getAttribute("data-yt");
    if (!/^[A-Za-z0-9_-]{6,20}$/.test(id || "")) return;
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&playsinline=1";
    f.title = b.getAttribute("data-title") || "YouTube video";
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.setAttribute("style", "display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:14px;background:#000");
    b.parentNode.replaceChild(f, b);
    f.focus();
  });
})();
