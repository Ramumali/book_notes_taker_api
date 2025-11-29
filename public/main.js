document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("search-title");
  const searchButton = document.getElementById("search-button");
  const searchResults = document.getElementById("search-results");
  const isbnInput = document.getElementById("isbn");

  if (!searchInput || !searchButton || !searchResults) {
    return;
  }

  searchButton.addEventListener("click", async () => {
    const query = searchInput.value.trim();
    if (!query) {
      alert("Please enter a title to search.");
      return;
    }

    searchResults.innerHTML = "";
    searchResults.disabled = true;

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      if (!response.ok) {
        throw new Error("Failed to fetch search results");
      }
      const data = await response.json();
      const results = data.results || [];

      if (results.length === 0) {
        const option = document.createElement("option");
        option.textContent = "No results";
        option.value = "";
        searchResults.appendChild(option);
        searchResults.disabled = true;
        return;
      }

      searchResults.disabled = false;
      results.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.isbn;
        option.textContent = `${item.title} - ${item.author} (ISBN: ${item.isbn})`;
        searchResults.appendChild(option);
      });
    } catch (err) {
      console.error(err);
      alert("Error searching Open Library. See console for details.");
    }
  });

  // When user selects an option, populate ISBN field
  searchResults.addEventListener("change", () => {
    const chosenIsbn = searchResults.value;
    if (chosenIsbn && isbnInput) {
      isbnInput.value = chosenIsbn;
    }
  });
});
