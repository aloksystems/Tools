(function () {
  "use strict";

  var input = document.getElementById("all-tools-query");
  if (!input) return;

  var cards = Array.from(document.querySelectorAll(".all-tools-card"));
  var categories = Array.from(document.querySelectorAll(".all-tools-category"));
  var categoryLinks = Array.from(document.querySelectorAll("[data-category-jump]"));
  var count = document.getElementById("all-tools-count");
  var emptyState = document.getElementById("all-tools-empty");

  function normalize(value) {
    return value.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function updateDirectory() {
    var query = normalize(input.value.trim());
    var terms = query.split(/\s+/).filter(Boolean);
    var visibleCount = 0;
    var visibleCategories = 0;

    cards.forEach(function (card) {
      var searchable = normalize(card.dataset.search || card.textContent);
      var matches = terms.length === 0 || terms.every(function (term) {
        return searchable.includes(term);
      });
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    categories.forEach(function (category) {
      var categoryCount = category.querySelectorAll(".all-tools-card:not([hidden])").length;
      var visible = categoryCount > 0;
      category.hidden = !visible;
      if (visible) visibleCategories += 1;
      category.querySelector("[data-category-count]").textContent =
        categoryCount + (categoryCount === 1 ? " tool" : " tools");
    });

    categoryLinks.forEach(function (link) {
      var category = document.getElementById(link.dataset.categoryJump);
      link.hidden = !category || category.hidden;
    });

    count.textContent = query
      ? visibleCount + (visibleCount === 1 ? " matching tool" : " matching tools")
      : visibleCount + " tools in " + visibleCategories + " categories";
    emptyState.hidden = visibleCount > 0;
  }

  input.addEventListener("input", updateDirectory);
  updateDirectory();
})();
