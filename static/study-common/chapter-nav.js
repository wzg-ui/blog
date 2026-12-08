(() => {
  const chapterDirectory = document.querySelector(".chapter-nav");
  if (!chapterDirectory) return;
  const compactLayout = matchMedia("(max-width: 760px)");

  function matchDirectoryToLayout() {
    chapterDirectory.open = !compactLayout.matches;
  }

  matchDirectoryToLayout();
  compactLayout.addEventListener("change", matchDirectoryToLayout);
  chapterDirectory.addEventListener("click", (event) => {
    if (compactLayout.matches && event.target.closest(".nav-link")) {
      chapterDirectory.open = false;
      const content = document.getElementById("content");
      if (content) {
        content.focus({ preventScroll: true });
        content.scrollIntoView({ block: "start" });
      }
    }
  });
})();
