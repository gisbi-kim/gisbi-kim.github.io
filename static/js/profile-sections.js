(function () {
  const linkColumns = new Set(["Certificate", "Details Page", "Download Link", "Slide Link", "Photo", "Video", "Lecture Material Links", "Link", "Tutorial Site", "Explorer", "Event Link", "Website", "GitHub", "Award Photos", "Conference Photos"]);
  const compactColumns = new Set(["Year", "Date", "Published Date", "Semester", "Code", "Types", "Category"]);
  const linkLabels = {
    "Certificate": "Award certificate ↗",
    "Details Page": "Citation metrics ↗",
    "Video": "Video",
    "Download Link": "Paper",
    "Lecture Material Links": "Material",
    "Link": "Blog",
    "Tutorial Site": "Tutorial Site",
    "Explorer": "Explorer",
    "Event Link": "Event",
    "Website": "Website",
    "GitHub": "GitHub",
    "Award Photos": "Award photos ↗",
    "Conference Photos": "Conference photos ↗",
  };
  const publicationBadgeColumns = ["Year", "Types", "Category"];
  const publicationFilters = {
    type: [
      { value: "all", label: "All" },
      { value: "International", label: "International" },
      { value: "Domestic", label: "Domestic" },
    ],
    category: [
      { value: "all", label: "All" },
      { value: "Journal", label: "Journal" },
      { value: "Conference", label: "Conference" },
      { value: "Workshop", label: "Workshop" },
      { value: "Book", label: "Book" },
    ],
    aprl: [
      { value: "all", label: "All" },
      { value: "yes", label: "APRL" },
      { value: "no", label: "Non-APRL" },
    ],
  };

  const state = {
    data: null,
    filters: {},
  };

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function isUrl(value) {
    return /^https?:\/\//i.test(String(value || "").trim());
  }

  function isInternalPath(value) {
    return /^\//.test(String(value || "").trim());
  }

  function isLocalPreview() {
    const host = String(window.location && window.location.hostname ? window.location.hostname : "").toLowerCase();
    return host === "127.0.0.1" || host === "localhost" || host === "0.0.0.0";
  }

  function localPreviewHref(value) {
    const text = String(value || "").trim();
    if (!isUrl(text) || !isLocalPreview()) return text;
    try {
      const url = new URL(text);
      return url.hostname === "gisbi-kim.github.io" ? url.pathname + url.search + url.hash : text;
    } catch (_error) {
      return text;
    }
  }

  function hostLabel(value) {
    try {
      return new URL(value).hostname.replace(/^www\./, "");
    } catch (_error) {
      return "Open";
    }
  }

  function renderValue(column, value, labelOverride) {
    if (!value) return "";
    const text = String(value).trim();
    const href = localPreviewHref(text);
    const linkTarget = isUrl(href) || ["Details Page", "Certificate", "Award Photos"].includes(column) ? ' target="_blank" rel="noopener"' : "";
    if (linkColumns.has(column) && (isUrl(text) || isInternalPath(text))) {
      const host = hostLabel(text);
      const label = labelOverride || linkLabels[column] || (host.includes("dropbox.com") ? "Material" : `Open ${host}`);
      return `<a class="profile-data-link" href="${escapeHtml(href)}"${linkTarget}>${escapeHtml(label)}</a>`;
    }
    if (isUrl(text)) {
      return `<a href="${escapeHtml(href)}"${linkTarget}>${escapeHtml(text)}</a>`;
    }
    return escapeHtml(text);
  }

  function popupImages(row) {
    const images = Array.isArray(row["Popup Images"])
      ? row["Popup Images"].map((image) => String(image || "").trim()).filter(Boolean)
      : [];
    if (images.length) return images;
    const popupImage = String(row["Popup Image"] || "").trim();
    return popupImage ? [popupImage] : [];
  }

  function popupColumn(row, defaultColumn) {
    if (!popupImages(row).length) return "";
    return String(row["Popup Trigger"] || defaultColumn || "").trim();
  }

  function renderPopupValue(row, column, valueHtml) {
    const images = popupImages(row);
    if (!images.length) return valueHtml;
    return `<button class="profile-data-title-button" type="button" data-talk-popup-images="${escapeHtml(images.join("|"))}" data-talk-popup-title="${escapeHtml(row[column])}">${valueHtml}</button>`;
  }

  function renderPopupTitle(row, primary) {
    const title = renderValue(primary, row[primary]);
    return popupColumn(row, primary) === primary ? renderPopupValue(row, primary, title) : title;
  }

  function renderAuthors(value) {
    return escapeHtml(value)
      .replace(/\bGiseop Kim\b/g, "<strong>Giseop Kim</strong>")
      .replace(/김기섭/g, "<strong>김기섭</strong>");
  }

  function renderTeachingCourse(value) {
    const text = String(value || "").trim();
    const match = text.match(/^(.*?)\s*\(([^()]*)\)$/);
    if (!match) return escapeHtml(text);
    return `${escapeHtml(match[1])}<br><span class="profile-data-course-korean">(${escapeHtml(match[2])})</span>`;
  }

  function renderTeachingTa(value) {
    return escapeHtml(value)
      .replace(
        /\bBokeon Suh\b/g,
        '<a href="https://bksuh.github.io/" target="_blank" rel="noopener">Bokeon Suh</a>'
      )
      .replace(
        /\bJiseon Kim\b/g,
        '<a href="https://scholar.google.com/citations?hl=en&amp;user=KK3SC5sAAAAJ" target="_blank" rel="noopener">Jiseon Kim</a>'
      );
  }

  function renderRecipient(value) {
    return escapeHtml(value).replace(
      /\bJiseon Kim\b/g,
      '<a href="https://scholar.google.com/citations?hl=en&amp;user=KK3SC5sAAAAJ" target="_blank" rel="noopener">Jiseon Kim</a>'
    );
  }

  function renderEvent(row) {
    const event = String(row.Event || "").trim();
    const link = String(row["Event Link"] || "").trim();
    if (link && isUrl(link)) {
      return `<a href="${escapeHtml(link)}" target="_blank" rel="noopener">${escapeHtml(event)}</a>`;
    }
    return escapeHtml(event);
  }

  function renderTalkInvitation(value) {
    return renderTalkConferenceLinks(value)
      .replace(
        /\bSang Jun Lee\b/g,
        '<a href="https://sites.google.com/view/miljbnu/" target="_blank" rel="noopener">Sang Jun Lee</a>'
      )
      .replace(
        /\bHyondong Oh\b/g,
        '<a href="https://fair.kaist.ac.kr/" target="_blank" rel="noopener">Hyondong Oh</a>'
      )
      .replace(
        /\bBong Hoon Kim\b/g,
        '<a href="https://bonghoonkim.com/" target="_blank" rel="noopener">Bong Hoon Kim</a>'
      )
      .replace(
        /\bDaeun Song\b/g,
        '<a href="https://robotics.ewha.ac.kr/" target="_blank" rel="noopener">Daeun Song</a>'
      )
      .replace(
        /\bWansoo Kim\b/g,
        '<a href="https://harco.hanyang.ac.kr/" target="_blank" rel="noopener">Wansoo Kim</a>'
      )
      .replace(
        /\bSunglok Choi\b/g,
        '<a href="https://mint-lab.github.io/" target="_blank" rel="noopener">Sunglok Choi</a>'
      )
      .replace(
        /\bHyeonwoo Yu\b/g,
        '<a href="https://sites.google.com/view/hyeonwooyu/" target="_blank" rel="noopener">Hyeonwoo Yu</a>'
      )
      .replace(
        /\bYounghun Cho\b/g,
        '<a href="https://dudgnsrj.github.io/" target="_blank" rel="noopener">Younghun Cho</a>'
      )
      .replace(
        /\bTae-Hyuk Kwon\b/g,
        '<a href="https://kwon.kaist.ac.kr/" target="_blank" rel="noopener">Tae-Hyuk Kwon</a>'
      )
      .replace(
        /\bURobotics\b/g,
        '<a href="https://urobotics.ai/" target="_blank" rel="noopener">URobotics</a>'
      );
  }

  function renderTalkConferenceLinks(value) {
    return escapeHtml(value)
      .replace(
        /\bIROS 2026\b/g,
        '<a href="https://2026.ieee-iros.org/" target="_blank" rel="noopener">IROS 2026</a>'
      )
      .replace(
        /\bICRA 2026\b/g,
        '<a href="https://2026.ieee-icra.org/" target="_blank" rel="noopener">ICRA 2026</a>'
      )
      .replace(
        /\bICROS 2026\b/g,
        '<a href="https://2026.icros.org/" target="_blank" rel="noopener">ICROS 2026</a>'
      );
  }

  function renderTalkEventSession(row) {
    const eventSession = String(row["Event/Session"] || "").trim();
    const eventLink = String(row["Event Link"] || "").trim();
    if (eventSession && eventLink && isUrl(eventLink)) {
      return `<a href="${escapeHtml(eventLink)}" target="_blank" rel="noopener">${escapeHtml(eventSession)}</a>`;
    }
    return renderTalkConferenceLinks(eventSession);
  }

  function publicationFigure(row) {
    const figure = String(row.Figure || "/images/publication-dummy.svg").trim();
    const alt = `Figure for ${String(row.Title || "publication").trim()}`;
    return `<a class="profile-data-publication-figure" href="${escapeHtml(figure)}" target="_blank" rel="noopener"><img src="${escapeHtml(figure)}" alt="${escapeHtml(alt)}" loading="lazy"></a>`;
  }

  function cardFigure(row, fallback, label) {
    const figure = String(row.Figure || fallback).trim();
    const alt = `Figure for ${String(row.Project || row.Title || label).trim()}`;
    return `<a class="profile-data-publication-figure" href="${escapeHtml(figure)}" target="_blank" rel="noopener"><img src="${escapeHtml(figure)}" alt="${escapeHtml(alt)}" loading="lazy"></a>`;
  }

  function titleColumn(columns) {
    return columns.find((column) => ["Project", "Title", "Course"].includes(column)) || columns[0];
  }

  function metaColumns(columns, primary) {
    return columns.filter((column) => column !== primary && !linkColumns.has(column));
  }

  function actionColumns(columns) {
    return columns.filter((column) => linkColumns.has(column));
  }

  function visibleRows(rows) {
    return rows.filter((row) => !Object.values(row).some((value) => String(value || "").trim() === "EOL"));
  }

  function filtersFor(key) {
    if (!state.filters[key]) {
      state.filters[key] = {
        type: key === "publications" ? "International" : "all",
        category: key === "publications" ? ["Journal", "Conference", "Book"] : "all",
        aprl: "all",
        year: "all",
        venue: "all",
        tag: "all",
      };
    }
    return state.filters[key];
  }

  function selectedCategories(filters) {
    return Array.isArray(filters.category) ? filters.category : [];
  }

  function publicationBaseMatch(row, filters) {
    const typeMatch = filters.type === "all" || row.Types === filters.type;
    const category = String(row.Category || "");
    const categories = selectedCategories(filters);
    const categoryMatch =
      filters.category === "all" || !categories.length || categories.some((selected) => category.includes(selected));
    const aprl = isAprlPublication(row);
    const aprlMatch = filters.aprl === "all" || (filters.aprl === "yes" ? aprl : !aprl);
    return typeMatch && categoryMatch && aprlMatch;
  }

  function applyPublicationFilters(rows, filters) {
    return rows.filter((row) => {
      const baseMatch = publicationBaseMatch(row, filters);
      const yearMatch = filters.year === "all" || publicationYear(row) === filters.year;
      const venueMatch = filters.venue === "all" || venueShortName(row["Venue/Book Title"]) === filters.venue;
      return baseMatch && yearMatch && venueMatch;
    });
  }

  function applyPublicationBaseFilters(rows, filters) {
    return rows.filter((row) => publicationBaseMatch(row, filters));
  }

  function essayTags(row) {
    return String(row.Tags || "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  function isSelectedEssay(row) {
    const value = row && row.Selected;
    if (typeof value === "boolean") return value;
    return /^(true|yes|y|1|selected)$/i.test(String(value || "").trim());
  }

  function applyEssayFilters(rows, filters) {
    return filters.tag === "all" ? rows : rows.filter((row) => essayTags(row).includes(filters.tag));
  }

  function talkType(row) {
    if (row.Type) return row.Type;
    const talkContext = `${row["Event/Session"] || ""} ${row["Invitation From"] || ""}`;
    if (/(IROS|KRoC|ICEIC|Conference|Summer School|Award Session)/i.test(talkContext)) return "Conference";
    if (/Hyundai Motor Company|Mobile Robotics Team|URobotics/i.test(`${row["Host / Venue"] || ""} ${row["Invitation From"] || ""}`)) return "Industry";
    if (/Daegu's Innovation, Moving Towards a Robot and Future Mobility City/i.test(String(row.Title || ""))) return "Public Sector";
    if (/^Prof\./i.test(String(row["Invitation From"] || "").trim())) return "University";
    if (/ETRI|Korea Aerospace Research Institute|\bKARI\b/i.test(`${row["Host / Venue"] || ""} ${row["Invitation From"] || ""}`)) return "Research Institute";
    if (/^Dr\./i.test(String(row["Invitation From"] || "").trim())) return "Research Institute";
    return "Other";
  }

  function applyTalkFilters(rows, filters) {
    return rows.filter((row) => {
      const matchesType = !filters.talkType || filters.talkType === "all" || talkType(row) === filters.talkType;
      const matchesYear = !filters.talkYear || filters.talkYear === "all" || rowYear({ title: "Invited Talks" }, row) === filters.talkYear;
      const matchesScope = !filters.talkScope || filters.talkScope === "all" || row.Scope === filters.talkScope;
      return matchesType && matchesYear && matchesScope;
    });
  }

  function renderSegmentedFilter(key, group, label, options, activeValue) {
    const buttons = options
      .map((option) => {
        const active = option.value === activeValue ? " is-active" : "";
        const pressed = option.value === activeValue ? "true" : "false";
        return `<button class="profile-data-filter-button${active}" type="button" data-profile-key="${escapeHtml(key)}" data-profile-filter="${escapeHtml(group)}" data-profile-filter-value="${escapeHtml(option.value)}" aria-pressed="${pressed}">${escapeHtml(option.label)}</button>`;
      })
      .join("");
    return `<div class="profile-data-filter-group"><span>${escapeHtml(label)}</span><div class="profile-data-filter-buttons">${buttons}</div></div>`;
  }

  function renderMultiSelectFilter(key, group, label, options, activeValue) {
    const values = Array.isArray(activeValue) ? activeValue : [];
    const buttons = options
      .map((option) => {
        const active = option.value === "all" ? activeValue === "all" : activeValue !== "all" && values.includes(option.value);
        return `<button class="profile-data-filter-button${active ? " is-active" : ""}" type="button" data-profile-key="${escapeHtml(key)}" data-profile-filter="${escapeHtml(group)}" data-profile-filter-value="${escapeHtml(option.value)}" data-profile-filter-multi="true" aria-pressed="${active ? "true" : "false"}">${escapeHtml(option.label)}</button>`;
      })
      .join("");
    return `<div class="profile-data-filter-group"><span>${escapeHtml(label)}</span><div class="profile-data-filter-buttons">${buttons}</div></div>`;
  }

  function renderPublicationFilters(key, filters) {
    return `<div class="profile-data-filters" aria-label="Publication filters">
      ${renderSegmentedFilter(key, "type", "Region", publicationFilters.type, filters.type)}
      ${renderMultiSelectFilter(key, "category", "Type", publicationFilters.category, filters.category)}
      ${renderSegmentedFilter(key, "aprl", "APRL", publicationFilters.aprl, filters.aprl)}
    </div>`;
  }

  function renderEssayFilters(key, rows, filters) {
    const tags = Array.from(new Set(rows.flatMap(essayTags))).sort((a, b) => a.localeCompare(b));
    const options = [{ value: "all", label: "All" }, ...tags.map((tag) => ({ value: tag, label: tag }))];
    return `<div class="profile-data-filters" aria-label="Essay filters">
      ${renderSegmentedFilter(key, "tag", "Tag", options, filters.tag)}
    </div>`;
  }

  function renderTalkFilters(key, rows, filters) {
    const preferred = ["Conference", "University", "Research Institute", "Industry", "Public Sector", "Other"];
    const present = new Set(rows.map(talkType));
    const options = [{ value: "all", label: "All" }, ...preferred.filter((type) => present.has(type)).map((type) => ({ value: type, label: type }))];
    const years = Array.from(new Set(rows.map((row) => rowYear({ title: "Invited Talks" }, row)).filter(Boolean))).sort((a, b) => Number(b) - Number(a));
    const yearOptions = [{ value: "all", label: "All" }, ...years.map((year) => ({ value: year, label: year }))];
    return `<div class="profile-data-filters" aria-label="Invited talk filters">
      ${renderSegmentedFilter(key, "talkYear", "Year", yearOptions, filters.talkYear || "all")}
      ${renderSegmentedFilter(key, "talkType", "Type", options, filters.talkType || "all")}
      ${renderSegmentedFilter(key, "talkScope", "Scope", [{ value: "all", label: "All" }, { value: "International", label: "International" }, { value: "Domestic", label: "Domestic" }], filters.talkScope || "all")}
    </div>`;
  }

  function renderTalkCollapseControls() {
    return `<div class="profile-data-collapse-controls" aria-label="Invited talk year controls">
      <button class="profile-data-control-button" type="button" data-profile-talk-collapse="open">Expand all</button>
      <button class="profile-data-control-button" type="button" data-profile-talk-collapse="closed">Collapse all</button>
    </div>`;
  }

  function countBy(rows, column) {
    return rows.reduce((counts, row) => {
      const value = String(row[column] || "").trim();
      if (!value) return counts;
      counts[value] = (counts[value] || 0) + 1;
      return counts;
    }, {});
  }

  function sortedEntries(counts) {
    return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }

  function publicationYear(row) {
    const match = String(row.Year || "").match(/\d{4}/);
    return match ? match[0] : String(row.Year || "").trim();
  }

  function countPublicationYears(rows) {
    return rows.reduce((counts, row) => {
      const year = publicationYear(row);
      if (!year) return counts;
      counts[year] = (counts[year] || 0) + 1;
      return counts;
    }, {});
  }

  function venueShortName(venue) {
    const text = String(venue || "").replace(/\s+/g, " ").trim();
    if (text.includes("Robotics: Science and Systems")) return "RSS";
    if (text.includes("IFAC")) return "IFAC";
    if (text.includes("Robotics and Automation Letters")) return "RA-L";
    if (text.includes("International Conference on Robotics and Automation")) return "ICRA";
    if (text.includes("International Conference on Intelligent Robots and Systems")) return "IROS";
    if (text.includes("International Conference on Computer Vision")) return "ICCV";
    if (text.includes("International Conference on Learning Representations")) return "ICLR";
    if (text.includes("ICRA 2026 WS")) return "ICRA WS";
    if (text.includes("IROS 2025 WS")) return "IROS WS";
    if (text.includes("SLAM Handbook")) return "SLAM Handbook";
    return text;
  }

  function renderPublicationMetaValue(column, row) {
    if (column === "Authors") return renderAuthors(row[column]);
    if (column === "Venue/Book Title") return escapeHtml(String(row[column] || "").replace(/\s+/g, " ").trim());
    return renderValue(column, row[column]);
  }

  function metaLabel(column) {
    if (column === "Collaboration") return "Collaboration with";
    return column;
  }

  function isAprlPublication(row) {
    return /(?:\bGiseop Kim|김기섭)\s*[*†]*\s*$/.test(String(row.Authors || "").trim());
  }

  function countVenues(rows) {
    return rows.reduce((counts, row) => {
      const venue = venueShortName(row["Venue/Book Title"]);
      if (!venue) return counts;
      counts[venue] = (counts[venue] || 0) + 1;
      return counts;
    }, {});
  }

  function renderSummaryButton(key, group, value, label, count, activeValue) {
    const active = value === activeValue ? " is-active" : "";
    const pressed = value === activeValue ? "true" : "false";
    return `<button class="profile-data-summary-chip${active}" type="button" data-profile-key="${escapeHtml(key)}" data-profile-filter="${escapeHtml(group)}" data-profile-filter-value="${escapeHtml(value)}" data-profile-filter-toggle="true" aria-pressed="${pressed}"><b>${escapeHtml(label)}</b>${escapeHtml(count)}</button>`;
  }

  function renderPublicationSummary(key, rows, filters) {
    if (!rows.length) {
      return '<div class="profile-data-summary"><span>No publications match the current filters.</span></div>';
    }
    const byYear = sortedEntries(countPublicationYears(rows))
      .sort((a, b) => Number(b[0]) - Number(a[0]) || b[1] - a[1])
      .map(([year, count]) => renderSummaryButton(key, "year", year, year, count, filters.year))
      .join("");
    const byVenue = sortedEntries(countVenues(rows))
      .map(([venue, count]) => renderSummaryButton(key, "venue", venue, venue, count, filters.venue))
      .join("");
    return `<div class="profile-data-summary" aria-label="Publication summary">
      <div><strong>Year</strong>${byYear}</div>
      <div><strong>Venue</strong>${byVenue}</div>
    </div>`;
  }

  function renderFundedSummary(rows) {
    const currentRows = rows.filter((row) => String(row.Status || "").trim() === "Current");
    const totals = currentRows.reduce(
      (acc, row) => {
        const role = String(row.Role || "");
        const piMatch = role.match(/(\d+)\s*책/);
        const coMatch = role.match(/(\d+)\s*공/);
        const pi = piMatch ? Number(piMatch[1]) : 0;
        const co = coMatch ? Number(coMatch[1]) : 0;
        acc.pi += pi;
        acc.co += pi + co;
        return acc;
      },
      { pi: 0, co: 0 }
    );
    return `<div class="profile-data-summary profile-data-summary-funded" aria-label="Current funded project summary">
      <div><strong>Current</strong><span class="profile-data-summary-chip"><b>${totals.pi}책</b>${totals.co}공</span></div>
    </div>`;
  }

  function rowYear(section, row) {
    if (section.title === "Publications/Patents") return publicationYear(row);
    if (section.title === "Academic Service" && /\bpresent\s*$/i.test(String(row.Date || ""))) return "Current";
    if (section.title === "Teaching") return String(row.Year || "").trim();
    if (section.title === "Funded Projects") return String(row.Status || "").trim();
    const date = section.title === "Essays" ? row["Published Date"] : row.Date;
    const match = String(date || "").match(/\d{4}/);
    return match ? match[0] : "";
  }

  function renderCards(section) {
    const columns = section.columns || [];
    const isAwardsSection = section.title === "Awards";
    const primary = isAwardsSection ? "" : titleColumn(columns);
    const actions = actionColumns(columns);
    const isPublicationSection = section.title === "Publications/Patents";
    const isTalksSection = section.title === "Invited Talks";
    const isTeachingSection = section.title === "Teaching";
    const isEssaysSection = section.title === "Essays";
    const isPersonalProjectsSection = section.title === "Personal Projects";
    const isFundedProjectsSection = section.title === "Funded Projects";
    const isAcademicServiceSection = section.title === "Academic Service";
    const showYearSeparators = ["Publications/Patents", "Invited Talks", "Awards", "Academic Service", "Teaching", "Essays", "Funded Projects"].includes(section.title);
    const metas = metaColumns(columns, primary).filter((column) => {
      if (isPublicationSection && ["Types", "Category"].includes(column)) return false;
      if (isAcademicServiceSection && column === "Category") return false;
      if (isEssaysSection && ["Tags", "Selected"].includes(column)) return false;
      if (isFundedProjectsSection && column === "Status") return false;
      if (isFundedProjectsSection && column === "Figure") return false;
      return true;
    });
    function renderCard(row) {
        const publicationBadges = isPublicationSection
          ? publicationBadgeColumns
              .filter((column) => row[column])
              .map((column) => `<span class="profile-data-badge profile-data-badge-${column.toLowerCase()}">${renderValue(column, row[column])}</span>`)
              .join("")
          : "";
        const aprlBadge =
          isPublicationSection && isAprlPublication(row)
            ? '<span class="profile-data-badge profile-data-badge-aprl">APRL</span>'
            : "";
        const isSelected = isEssaysSection && isSelectedEssay(row);
        const selectedEssayBadge = isSelected
          ? '<span class="profile-data-badge profile-data-badge-selected">Selected</span>'
          : "";
        const essayTagBadges =
          isEssaysSection && row.Tags
            ? String(row.Tags)
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean)
                .map((tag) => `<span class="profile-data-badge profile-data-badge-essay-tag">${escapeHtml(tag)}</span>`)
                .join("")
            : "";
        const currentTalkType = isTalksSection ? talkType(row) : "";
        const talksBadge =
          currentTalkType === "University"
            ? '<span class="profile-data-badge profile-data-badge-university">University</span>'
            : "";
        const researchInstituteBadge =
          currentTalkType === "Research Institute"
            ? '<span class="profile-data-badge profile-data-badge-research-institute">Research Institute</span>'
            : "";
        const governmentBadge =
          currentTalkType === "Public Sector"
            ? '<span class="profile-data-badge profile-data-badge-government">Public Sector</span>'
            : "";
        const conferenceCategory = row.Scope;
        const conferenceCategoryBadge = isTalksSection && ["International", "Domestic"].includes(conferenceCategory)
          ? `<span class="profile-data-badge profile-data-badge-talk-${conferenceCategory.toLowerCase()}">${escapeHtml(conferenceCategory)}</span>`
          : "";
        const conferenceBadge = currentTalkType === "Conference" ? '<span class="profile-data-badge profile-data-badge-conference">Conference</span>' : "";
        const industryBadge = currentTalkType === "Industry" ? '<span class="profile-data-badge profile-data-badge-industry">Industry</span>' : "";
        const fundedStatusBadge =
          isFundedProjectsSection && row.Status
            ? `<span class="profile-data-badge profile-data-badge-funded-${String(row.Status).toLowerCase()}">${escapeHtml(String(row.Status))}</span>`
            : "";
        const academicServiceBadge =
          isAcademicServiceSection && row.Category
            ? `<span class="profile-data-badge profile-data-badge-service-${String(row.Category).toLowerCase().includes("international") ? "international" : "domestic"}">${escapeHtml(String(row.Category))}</span>`
            : "";
        const isMainTeaching =
          isTeachingSection &&
          /(Advancded mobile system|Introduction to Artificial Intelligence)/i.test(String(row.Course || ""));
        const teachingCodeBadge =
          isTeachingSection && row.Code
            ? `<span class="profile-data-badge profile-data-badge-code">${renderValue("Code", row.Code)}</span>`
            : "";
        const mainTeachingBadge = isMainTeaching ? '<span class="profile-data-badge profile-data-badge-main">Main</span>' : "";
        const awardScopeBadge = isAwardsSection && ["International", "Domestic"].includes(row.Scope)
          ? `<span class="profile-data-badge profile-data-badge-talk-${row.Scope.toLowerCase()}">${escapeHtml(row.Scope)}</span>`
          : "";
        const badgeHtml = `${awardScopeBadge}${publicationBadges}${aprlBadge}${selectedEssayBadge}${essayTagBadges}${conferenceCategoryBadge}${conferenceBadge}${talksBadge}${researchInstituteBadge}${industryBadge}${governmentBadge}${fundedStatusBadge}${academicServiceBadge}${teachingCodeBadge}${mainTeachingBadge}`;
        const metaHtml = metas
          .filter((column) => row[column] && !(isTeachingSection && column === "Code"))
          .map((column) => {
            const compact = compactColumns.has(column) ? " profile-data-meta-compact" : "";
            const author = isPublicationSection && column === "Authors" ? " profile-data-meta-author" : "";
            const fullLine = isTalksSection && ["Date", "Event/Session", "Host / Venue", "Invitation From"].includes(column) ? " profile-data-meta-full" : "";
            const value = isPublicationSection
              ? renderPublicationMetaValue(column, row)
              : isAwardsSection && column === "Recipient"
                ? popupColumn(row, "Award") === column
                  ? renderPopupValue(row, column, renderRecipient(row[column]))
                  : renderRecipient(row[column])
              : isAwardsSection && column === "Event"
                ? renderEvent(row)
              : isAwardsSection && column === "Award"
                ? popupColumn(row, "Award") === column
                  ? renderPopupValue(row, column, renderValue(column, row[column]))
                  : renderValue(column, row[column])
              : isTeachingSection && column === "TA"
                ? renderTeachingTa(row[column])
                : isTalksSection && column === "Event/Session"
                  ? renderTalkEventSession(row)
                : isTalksSection && ["Host / Venue", "Invitation From"].includes(column)
                  ? renderTalkInvitation(row[column])
                : isTalksSection
                  ? renderTalkConferenceLinks(row[column])
                : renderValue(column, row[column]);
            return `<span class="profile-data-meta${compact}${author}${fullLine}"><b>${escapeHtml(metaLabel(column))}</b>${value}</span>`;
          })
          .join("");
        const actionHtml = actions
          .filter((column) => (row[column] || row[`${column} Pending`]) && !(isAwardsSection && column === "Event Link"))
          .map((column) => {
            if (!row[column] && row[`${column} Pending`]) {
              const pendingLabel =
                typeof row[`${column} Pending`] === "string"
                  ? row[`${column} Pending`]
                  : `${linkLabels[column] || column} (TBA)`;
              return `<span class="profile-data-link is-disabled" aria-disabled="true">${escapeHtml(pendingLabel)}</span>`;
            }
            if (isTalksSection && column === "Photo") {
              return `<button class="profile-data-link award-photo-link" type="button" aria-haspopup="dialog" data-talk-popup-images="${escapeHtml(row.Photo.join("|"))}" data-talk-popup-title="${escapeHtml(row.Title)}" data-photo-date="${escapeHtml(row.Date)}" data-photo-caption="${escapeHtml(row["Photo Caption"] || "")}">Photo</button>`;
            }
            return isAwardsSection && row["Photo Viewer"] && ["Certificate", "Award Photos"].includes(column)
              ? `<button class="profile-data-link award-photo-link" type="button" data-talk-popup-images="${escapeHtml(column === "Certificate" ? `${row["Certificate"]}|${row["Award Photos"]}` : `${row["Award Photos"]}|${row["Certificate"]}`)}" data-talk-popup-title="IROS 2025 HEAI Best Poster Award">${escapeHtml(linkLabels[column].replace(" ↗", ""))}</button>`
              : renderValue(
              column,
              row[column],
              isPublicationSection && column === "Download Link" && row.Title === "Chapter 8: LiDAR SLAM"
                ? "Book (PDF)"
                : isTalksSection && column === "Slide Link"
                  ? row["Slide Link Label"] || ""
                : isAwardsSection && column === "Website"
                  ? "Materials"
                : isPersonalProjectsSection && column === "Link"
                  ? /\.pdf(?:$|[?#])/i.test(String(row[column]))
                    ? "PDF"
                    : "Website"
                  : ""
            );
          })
          .join("");
        const actionsBlock = actionHtml ? `<div class="profile-data-action">${actionHtml}</div>` : "";
        const hasCardFigure = isPublicationSection || isFundedProjectsSection;
        const fundedStatusClass =
          isFundedProjectsSection && row.Status
            ? ` profile-data-card-funded-${String(row.Status).toLowerCase()}`
            : "";
        const cardClass = `profile-data-card${hasCardFigure ? " profile-data-card-publication" : ""}${fundedStatusClass}${isMainTeaching ? " profile-data-card-main" : ""}${isSelected ? " profile-data-card-selected" : ""}`;
        const titleValue =
          isTeachingSection && primary === "Course"
            ? renderTeachingCourse(row[primary])
            : isTalksSection && primary === "Title"
              ? renderPopupTitle(row, primary)
              : renderValue(primary, row[primary]);
        const titleRow = primary ? `<div class="profile-data-title-row">${badgeHtml}<h3>${titleValue}</h3></div>` : (awardScopeBadge ? `<div class="profile-data-title-row">${awardScopeBadge}</div>` : "");
        const contentBlock = `<div class="profile-data-publication-body">
            ${titleRow}
            <div class="profile-data-meta-row">${metaHtml}</div>
            ${actionsBlock}
          </div>`;
        return `<article class="${cardClass}">
          ${contentBlock}
          ${isPublicationSection ? publicationFigure(row) : ""}
          ${isFundedProjectsSection ? cardFigure(row, "/images/publication-dummy.svg", "funded project") : ""}
        </article>`;
    }

    if (isTalksSection) {
      const currentYear = new Date().getFullYear();
      const groupedRows = section.rows.reduce((groups, row) => {
        const year = rowYear(section, row) || "Undated";
        if (!groups.has(year)) groups.set(year, []);
        groups.get(year).push(row);
        return groups;
      }, new Map());

      return Array.from(groupedRows.entries())
        .map(([year, rows]) => {
          const yearNum = Number(year);
          const open = !Number.isNaN(yearNum) && yearNum >= currentYear ? " open" : "";
          const cards = rows.map(renderCard).join("");
          return `<details class="profile-data-year-group" data-profile-talk-year="${escapeHtml(year)}"${open}>
            <summary>
              <span class="profile-data-year-group-title"><span class="profile-data-year-group-arrow" aria-hidden="true"></span>${escapeHtml(year)}</span>
              <span class="profile-data-year-group-status"><span>${rows.length} entries</span><span class="profile-data-year-group-hint"><span class="profile-data-year-group-hint-closed">Show entries</span><span class="profile-data-year-group-hint-open">Hide entries</span></span></span>
            </summary>
            <div class="profile-data-year-group-grid">${cards}</div>
          </details>`;
        })
        .join("");
    }

    const reviewerPanel = isAcademicServiceSection && section.reviewers
      ? `<details class="profile-data-year-group profile-reviewers">
          <summary><span class="profile-data-year-group-title"><span class="profile-data-year-group-arrow" aria-hidden="true"></span>Reviewers</span>
            <span class="profile-data-year-group-status"><span class="profile-data-year-group-hint"><span class="profile-data-year-group-hint-closed">Show entries</span><span class="profile-data-year-group-hint-open">Hide entries</span></span></span></summary>
          <div class="profile-reviewers-content">${Object.entries(section.reviewers).map(([category, entries]) => `<section><h3>${escapeHtml(category)}</h3><ul>${entries.map(([venue, years]) => `<li><span>${escapeHtml(venue)}</span><span class="profile-reviewers-years">${escapeHtml(years)}</span></li>`).join("")}</ul></section>`).join("")}</div>
        </details>`
      : "";

    // Ongoing appointments precede conference-year service without mutating source rows.
    const orderedRows = isAcademicServiceSection
      ? [...section.rows.filter((row) => rowYear(section, row) === "Current"),
         ...section.rows.filter((row) => rowYear(section, row) !== "Current")]
      : section.rows;
    let previousYear = "";
    return reviewerPanel + orderedRows
      .map((row) => {
        const year = showYearSeparators ? rowYear(section, row) : "";
        const separator =
          showYearSeparators && year && year !== previousYear
            ? `<div class="profile-data-year-separator"><span>${escapeHtml(year)}</span></div>`
            : "";
        if (year) previousYear = year;
        return `${separator}${renderCard(row)}`;
      })
      .join("");
  }

  function renderTable(section) {
    const columns = section.columns || [];
    const header = columns.map((column) => `<th>${escapeHtml(column)}</th>`).join("");
    const rows = section.rows
      .map((row) => `<tr>${columns.map((column) => `<td>${renderValue(column, row[column])}</td>`).join("")}</tr>`)
      .join("");
    return `<div class="profile-data-table-wrap"><table class="profile-data-table"><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function renderMount(mount) {
    const key = mount.getAttribute("data-profile-section");
    const section = state.data && state.data.sections && state.data.sections[key];
    if (!section) {
      mount.innerHTML = '<p class="profile-data-status">Data is not available.</p>';
      return;
    }

    const view = mount.getAttribute("data-profile-view") || "cards";
    const updatedAt = state.data.updatedAt ? new Date(state.data.updatedAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "";
    const filters = filtersFor(key);
    const baseRows = visibleRows(section.rows);
    const rows =
      key === "publications"
        ? applyPublicationFilters(baseRows, filters)
        : key === "talks"
          ? applyTalkFilters(baseRows, filters)
        : key === "essays"
          ? applyEssayFilters(baseRows, filters)
          : baseRows;
    const summaryRows = key === "publications" ? applyPublicationBaseFilters(baseRows, filters) : rows;
    const renderedSection = { ...section, rows };
    const countText = (key === "publications" || key === "talks" || key === "essays") && rows.length !== baseRows.length ? `${rows.length} of ${baseRows.length}` : baseRows.length;

    mount.innerHTML = `
      <div class="profile-data-toolbar">
        <span>${countText} entries${updatedAt ? ` · updated ${escapeHtml(updatedAt)}` : ""}</span>
      </div>
      ${key === "publications" ? renderPublicationFilters(key, filters) : ""}
      ${key === "publications" ? renderPublicationSummary(key, summaryRows, filters) : ""}
      ${key === "funded_projects" ? renderFundedSummary(baseRows) : ""}
      ${key === "talks" ? renderTalkFilters(key, baseRows, filters) : ""}
      ${key === "talks" && rows.length ? renderTalkCollapseControls() : ""}
      ${key === "essays" ? renderEssayFilters(key, baseRows, filters) : ""}
      ${key === "talks" && rows.length === 0 ? `<p class="profile-data-status" role="status">${baseRows.length ? "No talks match the selected filters. Try changing the year, type, or scope." : "No talks are available yet."}</p>` : view === "table" ? renderTable(renderedSection) : `<div class="profile-data-grid profile-data-grid-${escapeHtml(key)}">${renderCards(renderedSection)}</div>`}
    `;

    mount.querySelectorAll("[data-profile-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        const filterKey = button.getAttribute("data-profile-key");
        const group = button.getAttribute("data-profile-filter");
        const value = button.getAttribute("data-profile-filter-value");
        const currentFilters = filtersFor(filterKey);
        if (button.getAttribute("data-profile-filter-multi") === "true") {
          if (value === "all") {
            currentFilters[group] = "all";
          } else {
            const next = currentFilters[group] === "all" ? [] : [...selectedCategories(currentFilters)];
            const index = next.indexOf(value);
            if (index >= 0) {
              next.splice(index, 1);
            } else {
              next.push(value);
            }
            currentFilters[group] = next.length ? next : "all";
          }
        } else {
          currentFilters[group] = button.getAttribute("data-profile-filter-toggle") === "true" && currentFilters[group] === value ? "all" : value;
        }
        renderMount(mount);
      });
    });

    mount.querySelectorAll("[data-profile-talk-collapse]").forEach((button) => {
      button.addEventListener("click", () => {
        const shouldOpen = button.getAttribute("data-profile-talk-collapse") === "open";
        mount.querySelectorAll(".profile-data-year-group").forEach((group) => {
          group.open = shouldOpen;
        });
      });
    });

    mount.querySelectorAll("[data-talk-popup-images]").forEach((button) => {
      button.addEventListener("click", () => {
        openTalkImageModal(button.getAttribute("data-talk-popup-images"), button.getAttribute("data-talk-popup-title"), button.dataset.photoDate, button.dataset.photoCaption);
      });
    });

  }

  function ensureTalkImageModal() {
    let modal = document.querySelector(".talk-image-modal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.className = "talk-image-modal";
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `
      <button class="talk-image-modal-backdrop" type="button" aria-label="Close image gallery"></button>
      <div class="talk-image-modal-dialog" role="dialog" aria-modal="true" aria-label="Image gallery">
        <button class="talk-image-modal-close" type="button" aria-label="Close image gallery">×</button>
        <div class="talk-image-modal-stage">
          <img class="talk-image-modal-image" alt="">
          <button class="talk-image-modal-button talk-image-modal-button-prev" type="button" aria-label="Previous image">‹</button>
          <button class="talk-image-modal-button talk-image-modal-button-next" type="button" aria-label="Next image">›</button>
        </div>
        <div class="talk-image-modal-caption" hidden><strong></strong><span></span></div>
        <div class="talk-image-modal-footer">
          <span class="talk-image-modal-count" aria-live="polite"></span>
          <div class="talk-image-modal-dots" aria-label="Image selector"></div>
        </div>
      </div>`;
    modal.addEventListener("click", (event) => {
      if (event.target === modal || event.target.classList.contains("talk-image-modal-backdrop") || event.target.classList.contains("talk-image-modal-close")) {
        closeTalkImageModal();
      }
    });
    modal.querySelector(".talk-image-modal-button-prev").addEventListener("click", () => changeTalkImageSlide(-1));
    modal.querySelector(".talk-image-modal-button-next").addEventListener("click", () => changeTalkImageSlide(1));
    modal.querySelector(".talk-image-modal-dots").addEventListener("click", (event) => {
      const dot = event.target.closest("[data-talk-image-index]");
      if (dot) showTalkImageSlide(modal, Number(dot.getAttribute("data-talk-image-index")));
    });
    let touchStartX = 0;
    const stage = modal.querySelector(".talk-image-modal-stage");
    stage.addEventListener("touchstart", (event) => {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    stage.addEventListener("touchend", (event) => {
      const distance = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(distance) > 40) changeTalkImageSlide(distance > 0 ? -1 : 1);
    }, { passive: true });
    document.addEventListener("keydown", (event) => {
      if (!modal.classList.contains("is-open")) return;
      if (event.key === "Escape") closeTalkImageModal();
      if (event.key === "ArrowLeft") changeTalkImageSlide(-1);
      if (event.key === "ArrowRight") changeTalkImageSlide(1);
    });
    document.body.appendChild(modal);
    return modal;
  }

  function showTalkImageSlide(modal, requestedIndex) {
    const state = modal._talkImageState;
    if (!state || !state.images.length) return;
    const index = (requestedIndex + state.images.length) % state.images.length;
    state.index = index;
    const image = modal.querySelector(".talk-image-modal-image");
    image.src = state.images[index];
    image.alt = `${state.title || "Gallery image"} (${index + 1} of ${state.images.length})`;
    modal.querySelector(".talk-image-modal-count").textContent = `${index + 1} / ${state.images.length}`;
    const hasMultipleImages = state.images.length > 1;
    modal.querySelectorAll(".talk-image-modal-button").forEach((button) => {
      button.hidden = !hasMultipleImages;
    });
    const dots = modal.querySelector(".talk-image-modal-dots");
    dots.hidden = !hasMultipleImages;
    dots.innerHTML = state.images
      .map((_, dotIndex) => `<button class="talk-image-modal-dot${dotIndex === index ? " is-active" : ""}" type="button" data-talk-image-index="${dotIndex}" aria-label="Show image ${dotIndex + 1}"${dotIndex === index ? ' aria-current="true"' : ""}></button>`)
      .join("");
  }

  function changeTalkImageSlide(direction) {
    const modal = document.querySelector(".talk-image-modal.is-open");
    if (!modal || !modal._talkImageState || modal._talkImageState.images.length < 2) return;
    showTalkImageSlide(modal, modal._talkImageState.index + direction);
  }

  function openTalkImageModal(sources, title, date, caption) {
    const images = String(sources || "").split("|").map((image) => image.trim()).filter(Boolean);
    if (!images.length) return;
    const modal = ensureTalkImageModal();
    const description = modal.querySelector(".talk-image-modal-caption");
    description.hidden = !caption;
    description.querySelector("strong").textContent = date || "";
    description.querySelector("span").textContent = caption || "";
    modal._returnFocus = document.activeElement;
    modal._talkImageState = { images, title: title || "Image gallery", index: 0 };
    showTalkImageSlide(modal, 0);
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("talk-image-modal-open");
    modal.querySelector(".talk-image-modal-close").focus();
  }

  function closeTalkImageModal() {
    const modal = document.querySelector(".talk-image-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("talk-image-modal-open");
    if (modal._returnFocus && typeof modal._returnFocus.focus === "function") modal._returnFocus.focus();
  }

  function copySectionUri(section) {
    const url = new URL(window.location.href);
    url.hash = section.id;
    const sectionUrl = url.toString();
    if (window.location.hash !== `#${section.id}`) {
      window.history.pushState(null, "", `#${section.id}`);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(sectionUrl).catch(() => {});
      return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = sectionUrl;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
    } catch (_error) {
      // Ignore copy failures; clicking the heading should never disrupt the page.
    }
    document.body.removeChild(textarea);
  }

  function initSectionHeadingCopy() {
    document.querySelectorAll("section.home-section[id] .section-heading :is(h1, h2, h3), #about .col-lg-8 > h1").forEach((heading) => {
      const section = heading.closest("section.home-section[id]");
      if (!section) return;
      if (heading.querySelector(".section-copy-link")) return;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "section-copy-link";
      button.setAttribute("aria-label", `Copy link to ${heading.textContent.trim()}`);
      button.setAttribute("title", "Copy section link");
      button.textContent = "#";
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        copySectionUri(section);
      });
      button.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        event.stopPropagation();
        copySectionUri(section);
      });
      heading.appendChild(button);
    });
  }

  function initProfileAffiliationLinks() {
    document.querySelectorAll(".portrait-title h3 a").forEach((link) => {
      if (link.textContent.replace(/\s+/g, " ").trim() !== "APRL | DGIST") return;
      link.outerHTML = [
        '<a href="https://team-aprl.github.io/" target="_blank" rel="noopener">APRL</a>',
        '<span class="profile-affiliation-separator"> | </span>',
        '<a href="https://www.dgist.ac.kr" target="_blank" rel="noopener">DGIST</a>',
      ].join("");
    });
  }

  function initProfileEmailLink() {
    document.querySelectorAll(".portrait-title").forEach((title) => {
      if (title.querySelector(".profile-email-link")) return;
      const email = document.createElement("a");
      email.className = "profile-email-link";
      email.href = "mailto:gsk@dgist.ac.kr";
      email.textContent = "gsk@dgist.ac.kr";
      title.appendChild(email);
    });
  }

  function initScholarIconFallback() {
    document.querySelectorAll('.network-icon a[aria-label="google-scholar"]').forEach((link) => {
      if (link.querySelector(".profile-scholar-fallback")) return;
      link.innerHTML = '<i class="fas fa-graduation-cap big-icon profile-scholar-fallback" aria-hidden="true"></i>';
    });
  }

  function initNavbarSectionUrls() {
    const navbar = document.getElementById("navbar-main");
    if (!navbar) return;

    // Handle section clicks before the theme queues its 800 ms scroll animation.
    navbar.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest("a.nav-link");
      if (!link || link.origin !== window.location.origin || link.pathname !== window.location.pathname || (link.search && link.search !== window.location.search)) return;
      const section = link.hash && document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!section) return;

      event.preventDefault();
      event.stopPropagation();
      // The theme's delegated mobile menu handler also needs to be replaced.
      const menu = navbar.querySelector(".navbar-collapse.show");
      if (menu) window.jQuery?.(menu).collapse("hide");
      if (window.location.hash !== link.hash) {
        window.history.pushState(null, "", link.hash);
      }
      const top = window.scrollY + section.getBoundingClientRect().top - navbar.getBoundingClientRect().height;
      window.scrollTo({ top, behavior: "instant" });
    }, true);
  }

  function initNavbarCleanup() {
    document.querySelectorAll("#navbar-main .nav-link").forEach((link) => {
      if (link.textContent.replace(/\s+/g, " ").trim() !== "Home") return;
      const href = link.getAttribute("href") || "";
      const target = link.getAttribute("data-target") || "";
      if (href.endsWith("#about") || target === "#about") {
        link.closest(".nav-item")?.remove();
      }
    });
  }

  function init() {
    const mounts = Array.from(document.querySelectorAll("[data-profile-section]"));
    initSectionHeadingCopy();
    initProfileAffiliationLinks();
    initProfileEmailLink();
    initScholarIconFallback();
    initNavbarCleanup();
    initNavbarSectionUrls();
    if (!mounts.length) return;

    fetch("/data/profile-sections.json", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        state.data = data;
        mounts.forEach(renderMount);
      })
      .catch((error) => {
        mounts.forEach((mount) => {
          mount.innerHTML = `<p class="profile-data-status">Could not load local JSON data: ${escapeHtml(error.message)}</p>`;
        });
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
