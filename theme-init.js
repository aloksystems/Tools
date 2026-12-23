;(function () {
  try {
    var saved = localStorage.getItem("tools-theme")
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    var theme = saved === "dark" || (!saved && prefersDark) ? "dark" : "light"
    document.documentElement.setAttribute("data-theme", theme)
  } catch (e) {}
})()
