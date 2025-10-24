const tipEl = document.getElementById("tip"),
    dateEl = document.getElementById("date"),
    menu = document.querySelector(".menu-toggle"),
    links = document.querySelector(".nav-links"),
    showFavBtn = document.getElementById("show-favorites"),
    favoritesSection = document.getElementById("favorites-section"),
    favoritesList = document.getElementById("favorites-list");

// Toggle mobile menu with ARIA support
menu.onclick = () => {
    const expanded = links.classList.toggle("active");
    menu.setAttribute("aria-expanded", expanded);
};

// Toggle favorites section visibility
showFavBtn.onclick = () => {
    const isHidden = favoritesSection.style.display === "none";
    favoritesSection.style.display = isHidden ? "block" : "none";
    showFavBtn.textContent = isHidden ? "💔 Hide Favorites" : "💖 Show Favorites";
};

(async () => {
    try {
        const res = await fetch("tips.json");
        const tips = await res.json();
        const today = new Date();
        const key = parseInt(today.toISOString().split("T")[0].replace(/-/g, ""));
        const tip = tips[key % tips.length];
        const todayStr = today.toISOString().split("T")[0];

        // Daily Tip LocalStorage
        let todayTip = localStorage.getItem("todayTip");
        let tipDate = localStorage.getItem("tipDate");

        if (tipDate === todayStr && todayTip) {
            tipEl.textContent = todayTip;
        } else {
            tipEl.textContent = tip;
            localStorage.setItem("todayTip", tip);
            localStorage.setItem("tipDate", todayStr);
        }

        // Display formatted date
        dateEl.textContent = `📅 ${today.toLocaleDateString(undefined, {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        })}`;

        // History & Score Tracking
        let history = JSON.parse(localStorage.getItem("tipHistory") || "[]");
        if (!history.includes(todayStr)) {
            history.push(todayStr);
            localStorage.setItem("tipHistory", JSON.stringify(history));
        }

        let score = parseInt(localStorage.getItem("score") || "0");
        score++;
        localStorage.setItem("score", score);

        // Add Favorite Button (only once)
        if (!document.getElementById("fav-btn")) {
            const favBtn = document.createElement("button");
            favBtn.id = "fav-btn";
            favBtn.textContent = "❤️ Favorite Tip";
            favBtn.style.marginTop = "1rem";
            favBtn.onclick = () => {
                let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
                if (!favorites.includes(tipEl.textContent)) {
                    favorites.push(tipEl.textContent);
                    localStorage.setItem("favorites", JSON.stringify(favorites));
                    renderFavorites();
                    showNotification("Added to favorites!");
                } else {
                    showNotification("Tip already in favorites.");
                }
            };
            tipEl.parentNode.appendChild(favBtn);
        }

        // Render Favorites List
        function renderFavorites() {
            const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
            favoritesList.innerHTML = "";
            favorites.forEach((fav, index) => {
                const li = document.createElement("li");
                li.style.display = "flex";
                li.style.justifyContent = "space-between";
                li.style.alignItems = "center";
                li.style.marginBottom = "0.5rem";

                const span = document.createElement("span");
                span.textContent = fav;

                const removeBtn = document.createElement("button");
                removeBtn.textContent = "❌";
                removeBtn.style.marginLeft = "1rem";
                removeBtn.onclick = () => {
                    favorites.splice(index, 1);
                    localStorage.setItem("favorites", JSON.stringify(favorites));
                    renderFavorites();
                    showNotification("Removed from favorites.");
                };

                li.appendChild(span);
                li.appendChild(removeBtn);
                favoritesList.appendChild(li);
            });
        }

        // Floating Notification
        function showNotification(message) {
            let note = document.createElement("div");
            note.className = "notification";
            note.textContent = message;
            document.body.appendChild(note);
            setTimeout(() => note.classList.add("show"), 100);
            setTimeout(() => {
                note.classList.remove("show");
                setTimeout(() => note.remove(), 400);
            }, 2500);
        }

        // Initial render
        renderFavorites();

    } catch (error) {
        console.error(error);
        tipEl.textContent = "Oops! Couldn't load a tip. Try refreshing the page.";
    }
})();
