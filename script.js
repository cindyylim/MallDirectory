/* ============================================================
   ADVANCED SHOP DIRECTORY SYSTEM — FULL VERSION
   Includes:
   - jQuery rendering
   - Search + debounce
   - Smart suggestions
   - Pagination
   - Sorting
   - URL sync
   - Back-to-top
   - Dark mode
   - Loading skeletons
   - Removable filter chips
   - Animations
   - Category icons
============================================================ */

/* --------------------------
    DATA (same as before)
--------------------------- */
const directoryData = [
	{ title: "Apple Store", category: "Digital", level: "F1", venue: "F1.23", kind: "Retail" },
	{ title: "ZARA", category: "Fashion", level: "F1", venue: "F1.08", kind: "Retail" },
	{ title: "Uniqlo", category: "Fashion", level: "F2", venue: "F2.15", kind: "Retail" },
	{ title: "Samsung Experience", category: "Digital", level: "G", venue: "G.05", kind: "Retail" },
	{ title: "Starbucks", category: "Food & Beverages", level: "G", venue: "G.18", kind: "Cafe" },
	{ title: "McDonald's", category: "Food & Beverages", level: "LG", venue: "LG.02", kind: "Fast Food" },
	{ title: "Sephora", category: "Beauty", level: "F1", venue: "F1.34", kind: "Retail" },
	{ title: "Watsons", category: "Beauty", level: "LG", venue: "LG.28", kind: "Pharmacy" },
	{ title: "Golden Screen Cinemas", category: "Entertainment", level: "F2", venue: "F2.40", kind: "Cinema" },
	{ title: "H&M", category: "Fashion", level: "G", venue: "G.30", kind: "Retail" },
	{ title: "Nike", category: "Fashion", level: "F1", venue: "F1.02", kind: "Retail" },
	{ title: "Adidas", category: "Fashion", level: "F1", venue: "F1.03", kind: "Retail" },
	{ title: "Sushi Zanmai", category: "Food & Beverages", level: "F2", venue: "F2.05", kind: "Restaurant" },
	{ title: "Din Tai Fung", category: "Food & Beverages", level: "F1", venue: "F1.20", kind: "Restaurant" },
	{ title: "Sony Centre", category: "Digital", level: "F2", venue: "F2.22", kind: "Retail" },
	{ title: "Service Centre", category: "Services", level: "LG", venue: "LG.10", kind: "Customer Service" },
	{ title: "OPPO", category: "Digital", level: "G", venue: "G.11", kind: "Retail" },
	{ title: "Xiaomi", category: "Digital", level: "G", venue: "G.12", kind: "Retail" },
	{ title: "Burger King", category: "Food & Beverages", level: "LG", venue: "LG.07", kind: "Fast Food" },
	{ title: "KFC", category: "Food & Beverages", level: "LG", venue: "LG.08", kind: "Fast Food" },
	{ title: "MUJI", category: "Fashion", level: "F2", venue: "F2.18", kind: "Retail" },
	{ title: "Pull&Bear", category: "Fashion", level: "F2", venue: "F2.19", kind: "Retail" },
	{ title: "Levi's", category: "Fashion", level: "G", venue: "G.25", kind: "Retail" },
	{ title: "Timberland", category: "Fashion", level: "G", venue: "G.26", kind: "Retail" },
	{ title: "The Body Shop", category: "Beauty", level: "G", venue: "G.19", kind: "Cosmetics" },
	{ title: "Guardian", category: "Beauty", level: "LG", venue: "LG.29", kind: "Pharmacy" },
	{ title: "Uniqlo Kids", category: "Fashion", level: "F2", venue: "F2.16", kind: "Retail" },
	{ title: "Under Armour", category: "Fashion", level: "F1", venue: "F1.06", kind: "Retail" },
	{ title: "A&W", category: "Food & Beverages", level: "LG", venue: "LG.06", kind: "Fast Food" },
	{ title: "Tealive", category: "Food & Beverages", level: "G", venue: "G.21", kind: "Beverage" },
	{ title: "Boost Juice", category: "Food & Beverages", level: "G", venue: "G.22", kind: "Beverage" }
];

/* --------------------------
    STATE
--------------------------- */
const state = {
	query: "",
	category: "All",
	level: "All",
	letter: "All",
	sort: "az",
	page: 1,
	pageSize: 9,
	dark: false
};

/* --------------------------
    UTILITIES
--------------------------- */
const debounce = (fn, delay=200) => {
	let t;
	return (...args) => {
		clearTimeout(t);
		t = setTimeout(()=>fn(...args), delay);
	};
};

const normalize = t => t.toLowerCase();

const categoryIcons = {
	"Fashion": "👗",
	"Digital": "📱",
	"Food & Beverages": "🍽️",
	"Beauty": "💄",
	"Entertainment": "🎬",
	"Services": "🛠️"
};

/* --------------------------
    FILTERING + SORTING
--------------------------- */
function matchesLetter(title, letter) {
	if (letter === "All") return true;
	const first = title.trim()[0] || "";
	if (letter === "0-9") return /\d/.test(first);
	return first.toUpperCase() === letter;
}

function applyFilters(data) {
	let q = normalize(state.query);

	let result = data.filter(item => {
		const matchesQuery = !q.length ||
			[item.title, item.category, item.kind, item.venue]
				.some(v => normalize(String(v)).includes(q));

		const matchesCategory = state.category === "All" || item.category === state.category;
		const matchesLevel = state.level === "All" || item.level === state.level;
		const matchesLet = matchesLetter(item.title, state.letter);

		return matchesQuery && matchesCategory && matchesLevel && matchesLet;
	});

	// Sorting
	result.sort((a, b) => {
		if (state.sort === "az") return a.title.localeCompare(b.title);
		if (state.sort === "za") return b.title.localeCompare(a.title);
		return 0;
	});

	return result;
}

/* --------------------------
    LOADING SKELETONS
--------------------------- */
function showSkeletons() {
	const el = $("#cards").html("");
	for (let i = 0; i < state.pageSize; i++) {
		el.append(`
			<div class="card skeleton">
				<div class="card-cover"></div>
				<div class="card-body">
					<div class="sk-line sk-title"></div>
					<div class="sk-line sk-meta"></div>
					<div class="sk-line sk-meta"></div>
				</div>
			</div>
		`);
	}
}

/* --------------------------
    RENDER CARDS
--------------------------- */
function renderCards(items) {
	const el = $("#cards").html("");

	const paged = items.slice(0, state.page * state.pageSize);

	paged.forEach(shop => {
		const icon = categoryIcons[shop.category] ?? "🏷️";

		el.append(`
			<article class="card fade-in">
				<div class="card-cover">${icon}</div>
				<div class="card-body">
					<h3>${shop.title}</h3>
					<div class="card-meta">
						<span class="badge">${shop.category}</span>
						<span>${shop.kind}</span>
						<span>${shop.venue}</span>
						<span>${shop.level}</span>
					</div>
				</div>
			</article>
		`);
	});

	$("#load-more").prop("disabled", paged.length >= items.length);
	$("#no-results").toggle(items.length === 0);
	$("#results-summary").text(`${items.length} result${items.length === 1 ? "" : "s"} found`);

	updateActiveFilterChips();
}

/* --------------------------
    SUGGESTIONS
--------------------------- */
function updateSuggestions() {
	const box = $("#search-suggestions");
	const q = normalize(state.query);

	if (q.length < 2) return box.removeClass("is-open").html("");

	const matches = directoryData
		.map(d => ({
			...d,
			score:
				normalize(d.title).startsWith(q) ? 1 :
				normalize(d.title).includes(q) ? 2 :
				999
		}))
		.filter(v => v.score < 999)
		.sort((a,b) => a.score - b.score)
		.slice(0, 8);

	if (!matches.length) return box.removeClass("is-open").html("");

	box.html(
		matches
			.map(m => `<div class="suggestions-item" data-title="${m.title}">${m.title}</div>`)
			.join("")
	).addClass("is-open");
}
const debouncedSuggestions = debounce(updateSuggestions, 150);

/* --------------------------
    ACTIVE FILTER CHIPS
--------------------------- */
function updateActiveFilterChips() {
	const bar = $("#active-filters").html("");

	let chips = [];

	if (state.query) chips.push({type:"query", label: state.query});
	if (state.category !== "All") chips.push({type:"category", label: state.category});
	if (state.level !== "All") chips.push({type:"level", label: state.level});
	if (state.letter !== "All") chips.push({type:"letter", label: state.letter});

	chips.forEach(ch => {
		bar.append(`
			<div class="active-chip" data-type="${ch.type}">
				${ch.label} <span class="remove-chip">✕</span>
			</div>
		`);
	});
}

/* --------------------------
    URL SYNC
--------------------------- */
function syncURL() {
	const p = new URLSearchParams();

	if (state.query) p.set("q", state.query);
	if (state.category !== "All") p.set("cat", state.category);
	if (state.level !== "All") p.set("lvl", state.level);
	if (state.letter !== "All") p.set("let", state.letter);
	if (state.sort !== "az") p.set("sort", state.sort);

	history.replaceState({}, "", "?" + p.toString());
}

function loadFromURL() {
	const p = new URLSearchParams(location.search);

	if (p.has("q")) state.query = p.get("q");
	if (p.has("cat")) state.category = p.get("cat");
	if (p.has("lvl")) state.level = p.get("lvl");
	if (p.has("let")) state.letter = p.get("let");
	if (p.has("sort")) state.sort = p.get("sort");

	$("#search-input").val(state.query);
	$("#filter-category").val(state.category);
	$("#filter-level").val(state.level);
	$("#sort-select").val(state.sort);

	if (state.letter !== "All")
		$(`.letter[data-letter="${state.letter}"]`).addClass("is-active");
}

/* --------------------------
    UPDATE
--------------------------- */
function update() {
	showSkeletons();

	setTimeout(() => {
		const filtered = applyFilters(directoryData);
		renderCards(filtered);
		syncURL();
	}, 200);

	debouncedSuggestions();
	toggleClearButton();
}

function toggleClearButton() {
	$("#clear-search").toggleClass("is-visible", state.query.length > 0);
}

/* --------------------------
    BACK TO TOP
--------------------------- */
function setupBackToTop() {
	const btn = $("#back-to-top");
	$(window).on("scroll", () => {
		btn.toggleClass("visible", window.scrollY > 300);
	});
	btn.on("click", () => {
		$("html, body").animate({scrollTop: 0}, 300);
	});
}

/* --------------------------
    DARK MODE
--------------------------- */
function setupDarkMode() {
	const btn = $("#dark-toggle");

	btn.on("click", () => {
		state.dark = !state.dark;
		$("body").toggleClass("dark", state.dark);
		btn.text(state.dark ? "☀️ Light Mode" : "🌙 Dark Mode");
	});
}

/* --------------------------
    EVENTS
--------------------------- */
function bindEvents() {

	$("#search-input").on("input", function () {
		state.query = $(this).val();
		state.page = 1;
		update();
	});

	$("#clear-search").on("click", () => {
		state.query = "";
		$("#search-input").val("");
		update();
	});

	$(".chip").on("click", function () {
		const category = $(this).data("category");
		const normalized = (category === "F&B") ? "Food & Beverages" : category;
	
		$("#filter-category").val(normalized);
		state.category = normalized;
	
		state.page = 1;
		update();
	});
	
	// Suggest click
	$("#search-suggestions").on("click", ".suggestions-item", function () {
		state.query = $(this).data("title");
		$("#search-input").val(state.query);
		$("#search-suggestions").removeClass("is-open");
		update();
	});

	// Close suggestions on outside click
	$(document).on("click", e => {
		if (!$(e.target).closest("#search-input, #search-suggestions").length) {
			$("#search-suggestions").removeClass("is-open");
		}
	});

	// Select filters
	$("#filter-category").on("change", function () {
		state.category = $(this).val();
		state.page = 1;
		update();
	});

	$("#filter-level").on("change", function () {
		state.level = $(this).val();
		state.page = 1;
		update();
	});

	$("#sort-select").on("change", function () {
		state.sort = $(this).val();
		state.page = 1;
		update();
	});

	// Letters
	$(".letter").on("click", function () {
		$(".letter").removeClass("is-active");
		$(this).addClass("is-active");
		state.letter = $(this).data("letter");
		state.page = 1;
		update();
	});

	// Remove active filter chip
	$("#active-filters").on("click", ".remove-chip", function () {
		const type = $(this).parent().data("type");

		if (type === "query") {
			state.query = "";
			$("#search-input").val("");
		}
		if (type === "category") {
			state.category = "All";
			$("#filter-category").val("All");
		}
		if (type === "level") {
			state.level = "All";
			$("#filter-level").val("All");
		}
		if (type === "letter") {
			state.letter = "All";
			$(".letter").removeClass("is-active");
		}

		update();
	});

	// Load more
	$("#load-more").on("click", () => {
		state.page++;
		update();
	});
}

/* --------------------------
    INIT
--------------------------- */
$(document).ready(() => {
	loadFromURL();
	bindEvents();
	setupBackToTop();
	setupDarkMode();
	update();
});
