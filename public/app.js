let matches = [];

const matchTable = document.getElementById("matchTable");
const searchInput = document.getElementById("searchInput");
const teamFilter = document.getElementById("teamFilter");
const yearFilter = document.getElementById("yearFilter");
const competitionFilter = document.getElementById("competitionFilter");
const stadiumFilter = document.getElementById("stadiumFilter");

// Escape database text before inserting it into HTML
function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}

// Retrieve all matches from the API
async function loadMatches() {
  try {
    const response = await fetch("/matches");

    if (!response.ok) {
      throw new Error("Unable to retrieve matches");
    }

    matches = await response.json();

    populateFilters();
    applyFilters();
  } catch (err) {
    console.error(err);

    matchTable.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          Unable to load matches.
        </td>
      </tr>
    `;
  }
}

// Determine the result from the supported team's perspective
function getResult(match) {
  const supportedId = match.supportedTeam?._id;
  const homeId = match.homeTeam?._id;
  const awayId = match.awayTeam?._id;

  if (!supportedId) return "-";

  if (supportedId !== homeId && supportedId !== awayId) {
    return "-";
  }

  let homeScore = match.score?.home;
  let awayScore = match.score?.away;

  if (homeScore == null || awayScore == null) {
    return "-";
  }

  // Account for penalty shootouts
  if (
    homeScore === awayScore &&
    match.shootout?.home != null &&
    match.shootout?.away != null
  ) {
    homeScore = match.shootout.home;
    awayScore = match.shootout.away;
  }

  if (homeScore === awayScore) return "D";

  const homeWon = homeScore > awayScore;
  const supportsHome = supportedId === homeId;

  return homeWon === supportsHome ? "W" : "L";
}

// Return the CSS class for a result
function getResultClass(result) {
  return (
    {
      W: "win",
      D: "draw",
      L: "loss",
    }[result] || ""
  );
}

// Format a match date
function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

// Calculate dashboard statistics
function updateStatistics(data) {
  const results = data.map(getResult);

  const stadiums = new Set(
    data.map((match) => match.stadium?._id).filter(Boolean),
  );

  const goals = data.reduce((total, match) => {
    return total + (match.score?.home ?? 0) + (match.score?.away ?? 0);
  }, 0);

  document.getElementById("totalMatches").textContent = data.length;

  document.getElementById("totalWins").textContent = results.filter(
    (result) => result === "W",
  ).length;

  document.getElementById("totalDraws").textContent = results.filter(
    (result) => result === "D",
  ).length;

  document.getElementById("totalLosses").textContent = results.filter(
    (result) => result === "L",
  ).length;

  document.getElementById("totalStadiums").textContent = stadiums.size;

  document.getElementById("totalGoals").textContent = goals;
}

// Render the match history table
function renderMatches(data) {
  matchTable.innerHTML = "";

  document.getElementById("recordCount").textContent =
    `${data.length} of ${matches.length} matches`;

  if (!data.length) {
    matchTable.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          No matches found.
        </td>
      </tr>
    `;

    return;
  }

  data.forEach((match) => {
    const result = getResult(match);

    const homeSupported = match.supportedTeam?._id === match.homeTeam?._id;

    const awaySupported = match.supportedTeam?._id === match.awayTeam?._id;

    const row = document.createElement("tr");

    row.classList.add("match-row");
    row.tabIndex = 0;

    row.innerHTML = `
      <td>${formatDate(match.date)}</td>

      <td class="${homeSupported ? "supported-team" : ""}">
        ${escapeHtml(match.homeTeam?.name || "Unknown")}
      </td>

      <td class="score">
        ${escapeHtml(match.score?.home ?? "-")}
        -
        ${escapeHtml(match.score?.away ?? "-")}
      </td>

      <td class="${awaySupported ? "supported-team" : ""}">
        ${escapeHtml(match.awayTeam?.name || "Unknown")}
      </td>

      <td>${escapeHtml(match.competition?.name || "-")}</td>

      <td>${escapeHtml(match.stadium?.name || "-")}</td>

      <td>
        <span class="result ${getResultClass(result)}">
          ${result}
        </span>
      </td>
    `;

    row.addEventListener("click", () => {
      toggleMatchDetails(row, match);
    });

    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleMatchDetails(row, match);
      }
    });

    matchTable.appendChild(row);
  });
}

// Expand or collapse match details
function toggleMatchDetails(row, match) {
  const nextRow = row.nextElementSibling;

  if (nextRow?.classList.contains("details-row")) {
    nextRow.remove();
    return;
  }

  const detailsRow = document.createElement("tr");

  detailsRow.classList.add("details-row");

  const goals = (match.goals || [])
    .map((goal) => {
      const minute =
        goal.minute != null
          ? `${goal.minute}${goal.stoppageTime ? `+${goal.stoppageTime}` : ""}'`
          : "";

      const assist = goal.assist?.name ? ` — Assist: ${goal.assist.name}` : "";

      const type =
        goal.type && goal.type !== "Regular" ? ` (${goal.type})` : "";

      return `
      <li>
        ${escapeHtml(minute)}
        ${escapeHtml(goal.player?.name || "Unknown scorer")}
        ${escapeHtml(type)}
        — ${escapeHtml(goal.team?.name || "Unknown team")}
        ${escapeHtml(assist)}
      </li>
    `;
    })
    .join("");

  const shootout =
    match.shootout?.home != null && match.shootout?.away != null
      ? `<p><strong>Penalty Shootout:</strong>
          ${escapeHtml(match.shootout.home)} -
          ${escapeHtml(match.shootout.away)}
        </p>`
      : "";

  detailsRow.innerHTML = `
    <td colspan="7">
      <div class="match-details">

        <h3>Match Details</h3>

        <p>
          <strong>Round:</strong>
          ${escapeHtml(match.round || "-")}
        </p>

        <p>
          <strong>Supported Team:</strong>
          ${escapeHtml(match.supportedTeam?.name || "Neutral")}
        </p>

        <p>
          <strong>Location:</strong>
          ${escapeHtml(
            [
              match.stadium?.location?.city,
              match.stadium?.location?.state,
              match.stadium?.location?.country,
            ]
              .filter(Boolean)
              .join(", ") || "-",
          )}
        </p>

        ${shootout}

        <h4>Goals</h4>

        ${
          goals
            ? `<ul class="goal-list">${goals}</ul>`
            : "<p>No goalscorer information recorded.</p>"
        }

        <p>
          <strong>Notes:</strong>
          ${escapeHtml(match.notes || "No notes")}
        </p>

      </div>
    </td>
  `;

  row.after(detailsRow);
}

// Add unique options to a filter
function addFilterOptions(element, values, descending = false) {
  const uniqueValues = [...new Set(values.filter(Boolean))];

  uniqueValues.sort((a, b) =>
    String(a).localeCompare(String(b), undefined, {
      numeric: true,
    }),
  );

  if (descending) uniqueValues.reverse();

  uniqueValues.forEach((value) => {
    const option = document.createElement("option");

    option.value = value;
    option.textContent = value;

    element.appendChild(option);
  });
}

// Populate filter dropdowns from match data
function populateFilters() {
  addFilterOptions(
    teamFilter,
    matches.flatMap((match) => [match.homeTeam?.name, match.awayTeam?.name]),
  );

  addFilterOptions(
    yearFilter,
    matches
      .filter((match) => match.date)
      .map((match) => new Date(match.date).getUTCFullYear()),
    true,
  );

  addFilterOptions(
    competitionFilter,
    matches.map((match) => match.competition?.name),
  );

  addFilterOptions(
    stadiumFilter,
    matches.map((match) => match.stadium?.name),
  );
}

// Apply selected filters
function applyFilters() {
  const search = searchInput.value.trim().toLowerCase();
  const team = teamFilter.value;
  const year = yearFilter.value;
  const competition = competitionFilter.value;
  const stadium = stadiumFilter.value;

  const filteredMatches = matches.filter((match) => {
    const searchableText = [
      match.homeTeam?.name,
      match.awayTeam?.name,
      match.competition?.name,
      match.stadium?.name,
      match.notes,
      ...(match.goals || []).map((goal) => goal.player?.name),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = !search || searchableText.includes(search);

    const matchesTeam =
      !team || match.homeTeam?.name === team || match.awayTeam?.name === team;

    const matchesYear =
      !year || String(new Date(match.date).getUTCFullYear()) === year;

    const matchesCompetition =
      !competition || match.competition?.name === competition;

    const matchesStadium = !stadium || match.stadium?.name === stadium;

    return (
      matchesSearch &&
      matchesTeam &&
      matchesYear &&
      matchesCompetition &&
      matchesStadium
    );
  });

  updateStatistics(filteredMatches);
  renderMatches(filteredMatches);
}

// Filter event listeners
searchInput.addEventListener("input", applyFilters);
teamFilter.addEventListener("change", applyFilters);
yearFilter.addEventListener("change", applyFilters);
competitionFilter.addEventListener("change", applyFilters);
stadiumFilter.addEventListener("change", applyFilters);

// Clear all filters
document.getElementById("clearFilters").addEventListener("click", () => {
  searchInput.value = "";
  teamFilter.value = "";
  yearFilter.value = "";
  competitionFilter.value = "";
  stadiumFilter.value = "";

  applyFilters();
});

// Initialize the dashboard
loadMatches();
