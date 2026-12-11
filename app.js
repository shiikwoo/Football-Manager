const FORMATIONS = {
  "4-3-3":   ["GK","RB","CB","CB","LB","CDM","CM","CM","RW","LW","ST"],
  "4-2-3-1": ["GK","RB","CB","CB","LB","CDM","CDM","CAM","RW","LW","ST"],
  "4-4-2":   ["GK","RB","CB","CB","LB","RW","CM","CM","LW","ST","ST"],
  "3-5-2":   ["GK","CB","CB","CB","RB","CDM","CM","CAM","LB","ST","ST"],
  "3-4-3":   ["GK","CB","CB","CB","RB","CM","CM","LB","RW","LW","ST"],
  "5-3-2":   ["GK","RB","CB","CB","CB","LB","CM","CM","CM","ST","ST"],
  "4-1-4-1": ["GK","RB","CB","CB","LB","CDM","RW","CM","CM","LW","ST"]
};

const POS_SECTOR = {
  GK: "GK", RB: "DEF", CB: "DEF", LB: "DEF",
  CDM: "MID", CM: "MID", CAM: "MID",
  RW: "ATT", LW: "ATT", ST: "ATT"
};

const SAVE_KEY = "efpm2627_save_v1";

const App = {
  lang: "PT",
  selectedProfile: "strategist",
  state: null,
  activeTab: "home",
  careerSubTab: "board",
  swapIndex: null,
  liveMatch: null,
  marketFilters: { country: "ALL", pos: "ALL" },
  tableSelection: { country: "ENG", division: 1 },

  init() {
    this.populateStartCountries();
    this.checkExistingSave();
    this.applyI18n();
  },

  t(key) {
    return (window.I18N && window.I18N[this.lang] && window.I18N[this.lang][key]) || key;
  },

  setLanguage(lang) {
    this.lang = lang;
    const btnPt = document.getElementById("btn-lang-pt");
    const btnIt = document.getElementById("btn-lang-it");
    if (btnPt) btnPt.classList.toggle("active", lang === "PT");
    if (btnIt) btnIt.classList.toggle("active", lang === "IT");
    if (this.state) {
      this.state.lang = lang;
      this.saveToStorage();
      this.render();
    }
    this.applyI18n();
  },

  applyI18n() {
    document.querySelectorAll("[data-i18n]").forEach(el => {
      el.textContent = this.t(el.getAttribute("data-i18n"));
    });
  },

  selectProfile(prof) {
    this.selectedProfile = prof;
    document.querySelectorAll(".profile-card").forEach(el => {
      el.classList.toggle("selected", el.dataset.profile === prof);
    });
  },

  populateStartCountries() {
    const sel = document.getElementById("start-country");
    sel.innerHTML = "";
    const countries = Object.values((window.EFPM_DATA && window.EFPM_DATA.countries) || {});
    if (!countries.length) {
      sel.innerHTML = `<option value="">Erro: data/eng.js e data/ita.js não carregados</option>`;
      document.getElementById("start-club").innerHTML = `<option value="">Verifique a pasta data/</option>`;
      return;
    }
    countries.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.code;
      opt.textContent = `${c.flag} ${c.name}`;
      sel.appendChild(opt);
    });
    this.populateStartClubs();
  },

  populateStartClubs() {
    const countryCode = document.getElementById("start-country").value;
    const countryObj = window.EFPM_DATA && window.EFPM_DATA.countries[countryCode];
    if (!countryObj) return;
    const div = Number(document.getElementById("start-division").value);
    const clubs = countryObj.clubs.filter(c => c.division === div);
    const sel = document.getElementById("start-club");
    sel.innerHTML = "";
    clubs.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = `${c.name} (Rep ${c.reputation} • €${(c.cash / 1e6).toFixed(0)}M)`;
      sel.appendChild(opt);
    });
  },

  checkExistingSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const club = parsed.clubs[parsed.userClubId];
      document.getElementById("continue-save-box").classList.remove("hidden");
      document.getElementById("continue-save-desc").textContent =
        `${parsed.manager.name} • ${club ? club.name : this.t("unemployed")} • ${parsed.season} (S${parsed.week})`;
    } catch (e) {
      console.warn("Erro ao verificar save:", e);
    }
  },

  continueSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      this.state = JSON.parse(raw);
      this.lang = this.state.lang || "PT";
      this.enterGame();
    } catch (e) {
      alert("Erro ao continuar save: " + e.message);
    }
  },

  startNewCareer() {
    try {
      const name = document.getElementById("mgr-name").value.trim() || "Alex Silva";
      const age = Number(document.getElementById("mgr-age").value) || 36;
      const nat = document.getElementById("mgr-nat").value;
      const clubId = document.getElementById("start-club").value;

      if (!clubId) {
        alert("Selecione um clube inicial válido.");
        return;
      }

      const clubs = {};
      const leagues = {};
      Object.values(window.EFPM_DATA.countries).forEach(country => {
        [1, 2].forEach(div => {
          const key = `${country.code}_${div}`;
          const divClubs = country.clubs.filter(c => c.division === div);
          divClubs.forEach(c => {
            clubs[c.id] = JSON.parse(JSON.stringify(c));
            clubs[c.id].trophies = [];
            clubs[c.id].chemistry = 72;
            clubs[c.id].formation = "4-3-3";
            clubs[c.id].stance = "balanced";
            clubs[c.id].sponsorBoostWeeks = 0;
          });
          leagues[key] = {
            country: country.code,
            division: div,
            name: country.divisions[div].name,
            rules: country.divisions[div],
            clubIds: divClubs.map(c => c.id),
            table: this.initTable(divClubs.map(c => c.id)),
            fixtures: this.generateRoundRobin(divClubs.map(c => c.id))
          };
        });
      });

      const userClub = clubs[clubId];
      if (!userClub) {
        alert("Clube não encontrado na base de dados.");
        return;
      }

      this.state = {
        version: 1,
        lang: this.lang,
        season: "2026/27",
        seasonNum: 1,
        week: 1,
        maxWeeks: 46,
        userClubId: clubId,
        firedFromClubId: null,
        manager: {
          name, age, nat,
          profile: this.selectedProfile,
          reputation: Math.max(25, userClub.reputation - 20),
          boardConfidence: 70,
          record: { w: 0, d: 0, l: 0 },
          trophies: [],
          history: [{ clubId, clubName: userClub.name, tag: userClub.tag, color: userClub.color, from: "2026/27", to: "Atual", w: 0, d: 0, l: 0, trophies: 0, reason: "" }]
        },
        clubs,
        leagues,
        trainedThisWeek: false,
        specialActionDone: false,
        doubleXpWeek: false,
        aiOffers: [],
        financesLog: []
      };

      this.tableSelection = { country: userClub.country, division: userClub.division };
      this.saveToStorage();
      this.enterGame();
    } catch (err) {
      alert("Erro ao iniciar carreira: " + err.message);
      console.error(err);
    }
  },

  initTable(ids) {
    const t = {};
    ids.forEach(id => { t[id] = { id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }; });
    return t;
  },

  generateRoundRobin(ids) {
    const list = [...ids];
    if (list.length % 2 !== 0) list.push(null);
    const n = list.length;
    const rounds = [];
    for (let r = 0; r < n - 1; r++) {
      const matches = [];
      for (let i = 0; i < n / 2; i++) {
        const home = list[i], away = list[n - 1 - i];
        if (home && away) matches.push(r % 2 === 0 ? { home, away, played: false } : { home: away, away: home, played: false });
      }
      rounds.push(matches);
      list.splice(1, 0, list.pop());
    }
    const secondHalf = rounds.map(r => r.map(m => ({ home: m.away, away: m.home, played: false })));
    return [...rounds, ...secondHalf];
  },

  enterGame() {
    document.getElementById("start-screen").classList.remove("active");
    document.getElementById("game-screen").classList.add("active");
    this.applyI18n();
    this.render();
  },

  saveToStorage() {
    try {
      if (this.state) localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn("Save local indisponível:", e);
    }
  },

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === tab);
    });
    this.render();
  },

  getUserClub() {
    return this.state.userClubId ? this.state.clubs[this.state.userClubId] : null;
  },

  getUserLeague() {
    const club = this.getUserClub();
    if (!club) return null;
    return this.state.leagues[`${club.country}_${club.division}`];
  },

  getSortedTable(league) {
    return Object.values(league.table).sort((a, b) =>
      b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf
    );
  },

  getOvrClass(ovr) {
    if (ovr >= 85) return "ovr-elite";
    if (ovr >= 75) return "ovr-gold";
    if (ovr >= 65) return "ovr-silver";
    return "ovr-bronze";
  },

  getClubCrestSVG(club, size = 34) {
    const bg = club.color || "#334155";
    return `<svg width="${size}" height="${size}" viewBox="0 0 40 40">
      <path d="M20 2 L35 8 V20 C35 30 27 36 20 38 C13 36 5 30 5 20 V8 Z" fill="${bg}" stroke="#e2e8f0" stroke-width="2"/>
      <text x="20" y="24" text-anchor="middle" fill="#ffffff" font-family="Chakra Petch, sans-serif" font-weight="700" font-size="11">${club.tag}</text>
    </svg>`;
  },

  getEffectiveOvr(player, slotPos) {
    if (!slotPos || player.pos === slotPos) return { ovr: player.ovr, penalty: 0 };
    const pSec = POS_SECTOR[player.pos], sSec = POS_SECTOR[slotPos];
    if (pSec === "GK" || sSec === "GK") return { ovr: Math.round(player.ovr * 0.55), penalty: -45 };
    if (pSec === sSec) return { ovr: Math.round(player.ovr * 0.90), penalty: -10 };
    return { ovr: Math.round(player.ovr * 0.80), penalty: -20 };
  },

  getMarketValue(p) {
    const ageFactor = p.age <= 21 ? 1.35 : p.age <= 25 ? 1.15 : p.age <= 29 ? 1.0 : p.age <= 32 ? 0.7 : 0.45;
    const base = Math.pow(Math.max(1, p.ovr - 55), 2.35) * 18000;
    return Math.max(250000, Math.round(base * ageFactor));
  },

  formatMoney(val) {
    const abs = Math.abs(val);
    const sign = val < 0 ? "-" : "";
    if (abs >= 1e6) return `${sign}€${(abs / 1e6).toFixed(1)}M`;
    if (abs >= 1e3) return `${sign}€${Math.round(abs / 1e3)}K`;
    return `${sign}€${Math.round(abs)}`;
  },

  getCurrentRoundIndex(league) {
    const freeWeeks = [4, 12, 24, 34];
    if (freeWeeks.includes(this.state.week)) return -1;
    const passedFree = freeWeeks.filter(w => w < this.state.week).length;
    const idx = this.state.week - 1 - passedFree;
    return idx < league.fixtures.length ? idx : -1;
  },

  renderTopbar() {
    const club = this.getUserClub();
    if (!club) {
      document.getElementById("top-club-logo").innerHTML = "👔";
      document.getElementById("top-club-name").textContent = this.t("unemployed");
      document.getElementById("top-season-week").textContent = `${this.state.season} • S${this.state.week}`;
      document.getElementById("top-cash").textContent = "-";
      document.getElementById("top-pos").textContent = "-";
      return;
    }
    const league = this.getUserLeague();
    const sorted = this.getSortedTable(league);
    const pos = sorted.findIndex(r => r.id === club.id) + 1;
    document.getElementById("top-club-logo").innerHTML = this.getClubCrestSVG(club, 34);
    document.getElementById("top-club-name").textContent = club.shortName;
    document.getElementById("top-season-week").textContent = `${this.state.season} • S${this.state.week}/${this.state.maxWeeks}`;
    document.getElementById("top-cash").textContent = this.formatMoney(club.cash);
    document.getElementById("top-pos").textContent = `${pos}º`;
  },

  render() {
    this.renderTopbar();
    const main = document.getElementById("main-content");
    if (this.activeTab === "home") main.innerHTML = this.renderHome();
    else if (this.activeTab === "squad") main.innerHTML = this.renderSquad();
    else if (this.activeTab === "market") main.innerHTML = this.renderMarket();
    else if (this.activeTab === "tables") main.innerHTML = this.renderTables();
    else if (this.activeTab === "finances") main.innerHTML = this.renderFinances();
    else if (this.activeTab === "career") main.innerHTML = this.renderCareer();
  },

  renderHome() {
    const club = this.getUserClub();
    if (!club) {
      return `
        <div class="card">
          <h2 class="section-title">${this.t("unemployed")}</h2>
          <p class="text-muted">Reputação atual: <strong>${this.state.manager.reputation}</strong></p>
          <div class="mt-12" style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-primary" onclick="App.switchTab('career');App.careerSubTab='jobs';App.render()">${this.t("sub_jobs")}</button>
            <button class="btn btn-ghost" onclick="App.advanceWeekUnemployed()">${this.t("btn_advance_week")}</button>
          </div>
        </div>`;
    }

    const league = this.getUserLeague();
    const rIdx = this.getCurrentRoundIndex(league);
    let matchCard = "";

    if (rIdx >= 0) {
      const m = league.fixtures[rIdx].find(x => x.home === club.id || x.away === club.id);
      if (m && !m.played) {
        const h = this.state.clubs[m.home], a = this.state.clubs[m.away];
        matchCard = `
          <div class="card">
            <div class="section-title">
              <span>${this.t("next_match")} — ${league.name}</span>
              <span class="pos-badge">R${rIdx + 1}</span>
            </div>
            <div class="match-hero">
              <div class="match-team">${this.getClubCrestSVG(h, 48)}<strong>${h.shortName}</strong></div>
              <div class="match-vs">VS</div>
              <div class="match-team">${this.getClubCrestSVG(a, 48)}<strong>${a.shortName}</strong></div>
            </div>
            <button class="btn btn-primary btn-lg" onclick="App.openMatchModal('${m.home}','${m.away}',${rIdx})">${this.t("btn_play_match")}</button>
          </div>`;
      } else {
        matchCard = `<div class="card"><button class="btn btn-primary btn-lg" onclick="App.advanceWeek()">${this.t("btn_advance_week")}</button></div>`;
      }
    } else {
      matchCard = `
        <div class="card highlight-card">
          <div class="section-title">${this.t("free_week_title")}</div>
          <p class="text-muted">${this.t("free_week_desc")}</p>
          <div class="grid-2 mt-12">
            <button class="btn btn-ghost" style="flex-direction:column;align-items:flex-start;padding:12px" ${this.state.specialActionDone ? "disabled" : ""} onclick="App.doSpecialAction('camp')">
              <strong>${this.t("action_camp")}</strong><small class="text-muted">${this.t("action_camp_desc")}</small>
            </button>
            <button class="btn btn-ghost" style="flex-direction:column;align-items:flex-start;padding:12px" ${this.state.specialActionDone ? "disabled" : ""} onclick="App.doSpecialAction('friendly')">
              <strong>${this.t("action_friendly")}</strong><small class="text-muted">${this.t("action_friendly_desc")}</small>
            </button>
            <button class="btn btn-ghost" style="flex-direction:column;align-items:flex-start;padding:12px" ${this.state.specialActionDone ? "disabled" : ""} onclick="App.doSpecialAction('media')">
              <strong>${this.t("action_media")}</strong><small class="text-muted">${this.t("action_media_desc")}</small>
            </button>
            <button class="btn btn-ghost" style="flex-direction:column;align-items:flex-start;padding:12px" ${this.state.specialActionDone ? "disabled" : ""} onclick="App.doSpecialAction('rest')">
              <strong>${this.t("action_rest")}</strong><small class="text-muted">${this.t("action_rest_desc")}</small>
            </button>
          </div>
          <button class="btn btn-primary btn-lg mt-12" onclick="App.advanceWeek()">${this.t("btn_advance_week")}</button>
        </div>`;
    }

    const avgOvr = Math.round(club.squad.slice(0, 11).reduce((s, p) => s + p.ovr, 0) / 11);
    const offersHtml = this.state.aiOffers.length ? `
      <div class="card">
        <div class="section-title">${this.t("ai_offers")}</div>
        ${this.state.aiOffers.map((o, idx) => `
          <div class="flex-between" style="padding:8px 0;border-bottom:1px solid var(--border)">
            <div>
              <strong>${o.playerName}</strong>
              <span class="pos-badge pos-${POS_SECTOR[o.pos]}">${o.pos}</span>
              <span class="ovr-badge ${this.getOvrClass(o.ovr)}">${o.ovr}</span>
              <div class="text-muted" style="font-size:12px">
                ${o.buyerName} • Valor: ${this.formatMoney(o.marketVal)} → Oferta: <strong class="text-green">${this.formatMoney(o.offerVal)}</strong>
              </div>
            </div>
            <div style="display:flex;gap:6px">
              <button class="btn btn-success btn-sm" onclick="App.respondOffer(${idx}, true)">${this.t("accept")}</button>
              <button class="btn btn-danger btn-sm" onclick="App.respondOffer(${idx}, false)">${this.t("reject")}</button>
            </div>
          </div>`).join("")}
      </div>` : "";

    return `
      ${club.cash < 0 ? `<div class="card" style="border-color:var(--red);color:var(--red)"><strong>${this.t("debt_warning")}</strong></div>` : ""}
      ${matchCard}
      ${offersHtml}
      <div class="card">
        <div class="section-title">${this.t("club_status")}</div>
        <div class="grid-2">
          <div>
            <div class="flex-between"><span>${this.t("chemistry")}</span><strong>${club.chemistry}%</strong></div>
            <div class="progress-bar mt-12"><div class="progress-fill" style="width:${club.chemistry}%"></div></div>
          </div>
          <div>
            <div class="flex-between"><span>${this.t("board_conf")}</span><strong>${this.state.manager.boardConfidence}%</strong></div>
            <div class="progress-bar mt-12"><div class="progress-fill" style="width:${this.state.manager.boardConfidence}%;background:var(--green)"></div></div>
          </div>
        </div>
        <div class="mt-12 text-muted">${this.t("avg_ovr")}: <span class="ovr-badge ${this.getOvrClass(avgOvr)}">${avgOvr}</span> • ${club.formation}</div>
      </div>`;
  },

  doSpecialAction(type) {
    const club = this.getUserClub();
    if (!club || this.state.specialActionDone) return;
    if (type === "camp") {
      club.cash -= 500000;
      this.state.doubleXpWeek = true;
      club.chemistry = Math.min(100, club.chemistry + 5);
    } else if (type === "friendly") {
      club.chemistry = Math.min(100, club.chemistry + 4);
      club.squad.forEach(p => { p.xp += 18; });
    } else if (type === "media") {
      const bonus = Math.round(club.reputation * 25000);
      club.cash += bonus;
      club.sponsorBoostWeeks = 6;
      this.state.manager.reputation = Math.min(99, this.state.manager.reputation + 1);
      this.state.manager.boardConfidence = Math.min(100, this.state.manager.boardConfidence + 4);
      club.squad.forEach(p => {
        p.morale = Math.min(100, p.morale + 5);
        p.stamina = Math.max(20, p.stamina - 5);
      });
    } else if (type === "rest") {
      club.squad.forEach(p => {
        p.stamina = Math.min(100, p.stamina + 25);
        p.morale = Math.min(100, p.morale + 8);
      });
    }
    this.state.specialActionDone = true;
    this.saveToStorage();
    this.render();
  },

  renderSquad() {
    const club = this.getUserClub();
    if (!club) return `<div class="card">${this.t("unemployed")}</div>`;
    const slots = FORMATIONS[club.formation];

    const renderRow = (p, idx, isStarter) => {
      const slotPos = isStarter ? slots[idx] : null;
      const eff = this.getEffectiveOvr(p, slotPos);
      const isSelected = this.swapIndex === idx;
      return `
        <tr style="${isSelected ? "background:rgba(0,229,255,0.18)" : ""}">
          <td><span class="pos-badge pos-${POS_SECTOR[p.pos]}">${slotPos || p.pos}</span></td>
          <td>
            <strong style="cursor:pointer;text-decoration:underline" onclick="App.openPlayerModal('${club.id}', ${idx})">${p.name}</strong>
            ${eff.penalty < 0 ? `<span class="text-amber" style="font-size:11px"> (${this.t("improvised")} ${eff.penalty}%)</span>` : ""}
          </td>
          <td><span class="ovr-badge ${this.getOvrClass(eff.ovr)}">${eff.ovr}</span></td>
          <td>${p.age}</td>
          <td>${Math.round(p.stamina)}%</td>
          <td>${Math.round(p.morale)}%</td>
          <td><button class="btn btn-ghost btn-sm" onclick="App.handleSwap(${idx})">${this.t("swap")}</button></td>
        </tr>`;
    };

    return `
      <div class="card">
        <div class="section-title">${this.t("squad_tactics")}</div>
        <div class="form-grid">
          <div class="form-group">
            <label>${this.t("formation")}</label>
            <select onchange="App.setFormation(this.value)">
              ${Object.keys(FORMATIONS).map(f => `<option value="${f}" ${club.formation === f ? "selected" : ""}>${f}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>${this.t("stance")}</label>
            <select onchange="App.setStance(this.value)">
              ${["very_attacking","attacking","balanced","counter","park_bus"].map(s => `<option value="${s}" ${club.stance === s ? "selected" : ""}>${this.t("stance_" + s)}</option>`).join("")}
            </select>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="section-title">${this.t("training_collective")}</div>
        ${this.state.trainedThisWeek ? `<p class="text-green">${this.t("train_done")}</p>` : `
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-ghost" onclick="App.applyTraining('attack')">⚡ ${this.t("train_attack")}</button>
            <button class="btn btn-ghost" onclick="App.applyTraining('defense')">🛡️ ${this.t("train_defense")}</button>
            <button class="btn btn-ghost" onclick="App.applyTraining('tactics')">🧠 ${this.t("train_tactics")}</button>
            <button class="btn btn-success" onclick="App.applyTraining('rest')">💤 ${this.t("train_rest")}</button>
          </div>`}
      </div>

      <div class="card">
        <div class="section-title">${this.t("starters")}</div>
        <div class="table-wrap"><table>
          <thead><tr><th>Pos</th><th>Nome</th><th>OVR</th><th>Id</th><th>Stam</th><th>Mor</th><th></th></tr></thead>
          <tbody>${club.squad.slice(0, 11).map((p, i) => renderRow(p, i, true)).join("")}</tbody>
        </table></div>
      </div>

      <div class="card">
        <div class="section-title">${this.t("bench")}</div>
        <div class="table-wrap"><table>
          <thead><tr><th>Pos</th><th>Nome</th><th>OVR</th><th>Id</th><th>Stam</th><th>Mor</th><th></th></tr></thead>
          <tbody>${club.squad.slice(11).map((p, i) => renderRow(p, i + 11, false)).join("")}</tbody>
        </table></div>
      </div>`;
  },

  setFormation(f) {
    this.getUserClub().formation = f;
    this.saveToStorage();
    this.render();
  },

  setStance(s) {
    this.getUserClub().stance = s;
    this.saveToStorage();
  },

  handleSwap(idx) {
    if (this.swapIndex === null) {
      this.swapIndex = idx;
    } else if (this.swapIndex === idx) {
      this.swapIndex = null;
    } else {
      const sq = this.getUserClub().squad;
      [sq[this.swapIndex], sq[idx]] = [sq[idx], sq[this.swapIndex]];
      this.swapIndex = null;
      this.saveToStorage();
    }
    this.render();
  },

  applyTraining(type) {
    const club = this.getUserClub();
    const isYouthCoach = this.state.manager.profile === "youth";
    const xpMult = this.state.doubleXpWeek ? 2 : 1;
    club.squad.forEach(p => {
      if (type === "rest") {
        p.stamina = Math.min(100, p.stamina + 16);
        p.morale = Math.min(100, p.morale + 3);
      } else {
        const cost = this.state.doubleXpWeek ? 5 : 8;
        if (p.stamina > 20) p.stamina = Math.max(20, p.stamina - cost);
        let gain = 14 * xpMult;
        if (p.age <= 21) gain *= isYouthCoach ? 1.45 : 1.3;
        else if (p.age >= 32) gain *= 0.4;
        p.xp += gain;
        if (p.xp >= 100 && p.ovr < 96) {
          p.xp -= 100;
          p.ovr += 1;
        }
      }
    });
    if (type === "tactics") club.chemistry = Math.min(100, club.chemistry + 3);
    this.state.trainedThisWeek = true;
    this.saveToStorage();
    this.render();
  },

  renderMarket() {
    const club = this.getUserClub();
    if (!club) return `<div class="card">${this.t("unemployed")}</div>`;
    const isNeg = this.state.manager.profile === "negotiator";

    let list = [];
    Object.values(this.state.clubs).forEach(c => {
      if (c.id === club.id) return;
      if (this.marketFilters.country !== "ALL" && c.country !== this.marketFilters.country) return;
      c.squad.slice(0, 14).forEach((p, idx) => {
        if (this.marketFilters.pos !== "ALL" && p.pos !== this.marketFilters.pos) return;
        list.push({ club: c, player: p, idx, val: this.getMarketValue(p) });
      });
    });
    list.sort((a, b) => b.player.ovr - a.player.ovr);
    list = list.slice(0, 40);

    return `
      <div class="card">
        <div class="section-title">${this.t("market_title")}</div>
        ${isNeg ? `<div class="discount-tag" style="margin-bottom:10px;display:inline-block">${this.t("negotiator_banner")}</div>` : ""}
        <div class="form-grid">
          <div class="form-group">
            <label>${this.t("filter_country")}</label>
            <select onchange="App.marketFilters.country=this.value;App.render()">
              <option value="ALL">${this.t("filter_all")}</option>
              ${Object.values(window.EFPM_DATA.countries).map(c => `<option value="${c.code}" ${this.marketFilters.country === c.code ? "selected" : ""}>${c.flag} ${c.name}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>${this.t("filter_pos")}</label>
            <select onchange="App.marketFilters.pos=this.value;App.render()">
              <option value="ALL">${this.t("filter_all")}</option>
              ${["GK","RB","CB","LB","CDM","CM","CAM","RW","LW","ST"].map(p => `<option value="${p}" ${this.marketFilters.pos === p ? "selected" : ""}>${p}</option>`).join("")}
            </select>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap"><table>
          <thead><tr><th>Pos</th><th>Jogador</th><th>Clube</th><th>OVR</th><th>Id</th><th>Preço</th><th></th></tr></thead>
          <tbody>
            ${list.map(item => {
              const finalPrice = isNeg ? Math.round(item.val * 0.9) : item.val;
              return `
                <tr>
                  <td><span class="pos-badge pos-${POS_SECTOR[item.player.pos]}">${item.player.pos}</span></td>
                  <td><strong>${item.player.name}</strong></td>
                  <td>${item.club.shortName}</td>
                  <td><span class="ovr-badge ${this.getOvrClass(item.player.ovr)}">${item.player.ovr}</span></td>
                  <td>${item.player.age}</td>
                  <td>
                    ${isNeg ? `<span class="price-old">${this.formatMoney(item.val)}</span><span class="price-new">${this.formatMoney(finalPrice)}</span>` : this.formatMoney(finalPrice)}
                  </td>
                  <td><button class="btn btn-primary btn-sm" ${club.cash < finalPrice ? "disabled" : ""} onclick="App.buyPlayer('${item.club.id}', ${item.idx}, ${finalPrice})">${this.t("buy")}</button></td>
                </tr>`;
            }).join("")}
          </tbody>
        </table></div>
      </div>`;
  },

  buyPlayer(fromClubId, idx, price) {
    const userClub = this.getUserClub();
    const seller = this.state.clubs[fromClubId];
    if (userClub.cash < price || seller.squad.length <= 14) return;
    const [player] = seller.squad.splice(idx, 1);
    userClub.cash -= price;
    seller.cash += price;
    userClub.squad.push(player);
    this.state.financesLog.unshift({ week: this.state.week, desc: `Compra: ${player.name}`, amount: -price });
    this.saveToStorage();
    this.render();
  },

  respondOffer(idx, accept) {
    const offer = this.state.aiOffers[idx];
    if (accept) {
      const club = this.getUserClub();
      const pIdx = club.squad.findIndex(p => p.name === offer.playerName);
      if (pIdx >= 0 && club.squad.length > 14) {
        const [p] = club.squad.splice(pIdx, 1);
        club.cash += offer.offerVal;
        this.state.clubs[offer.buyerId].squad.push(p);
        this.state.financesLog.unshift({ week: this.state.week, desc: `Venda: ${p.name}`, amount: offer.offerVal });
      }
    }
    this.state.aiOffers.splice(idx, 1);
    this.saveToStorage();
    this.render();
  },

  renderTables() {
    const key = `${this.tableSelection.country}_${this.tableSelection.division}`;
    const league = this.state.leagues[key];
    const sorted = this.getSortedTable(league);
    const total = sorted.length;

    return `
      <div class="card">
        <div class="section-title">${this.t("tables_title")}</div>
        <div class="form-grid">
          <div class="form-group">
            <select onchange="App.tableSelection.country=this.value;App.render()">
              ${Object.values(window.EFPM_DATA.countries).map(c => `<option value="${c.code}" ${this.tableSelection.country === c.code ? "selected" : ""}>${c.flag} ${c.name}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <select onchange="App.tableSelection.division=Number(this.value);App.render()">
              <option value="1" ${this.tableSelection.division === 1 ? "selected" : ""}>${this.t("div_1")}</option>
              <option value="2" ${this.tableSelection.division === 2 ? "selected" : ""}>${this.t("div_2")}</option>
            </select>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="section-title">${league.name}</div>
        <div class="table-wrap"><table>
          <thead><tr><th>#</th><th>Clube</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th><th>Pts</th></tr></thead>
          <tbody>
            ${sorted.map((r, i) => {
              const c = this.state.clubs[r.id];
              let z = "";
              if (league.division === 1) {
                if (i < league.rules.ucl) z = "zone-ucl";
                else if (i < league.rules.ucl + league.rules.uel) z = "zone-uel";
                else if (i >= total - league.rules.relegate) z = "zone-rel";
              } else {
                if (i < league.rules.promote) z = "zone-promo";
                else if (i < league.rules.promote + league.rules.playoff) z = "zone-playoff";
                else if (i >= total - league.rules.relegate) z = "zone-rel";
              }
              return `
                <tr class="${r.id === this.state.userClubId ? "row-user" : ""} ${z}">
                  <td>${i + 1}</td>
                  <td><strong>${c.shortName}</strong></td>
                  <td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td>
                  <td>${r.gf - r.ga}</td><td><strong>${r.pts}</strong></td>
                </tr>`;
            }).join("")}
          </tbody>
        </table></div>
      </div>`;
  },

  renderFinances() {
    const club = this.getUserClub();
    if (!club) return `<div class="card">${this.t("unemployed")}</div>`;
    const wages = club.squad.reduce((s, p) => s + p.salary, 0);
    const baseSponsor = club.reputation * 18000;
    const sponsor = club.sponsorBoostWeeks > 0 ? Math.round(baseSponsor * 1.35) : baseSponsor;

    return `
      <div class="card">
        <div class="section-title">${this.t("finances_title")}</div>
        <div class="grid-2">
          <div class="stat-pill"><span class="stat-label">${this.t("lbl_cash")}</span><strong>${this.formatMoney(club.cash)}</strong></div>
          <div class="stat-pill"><span class="stat-label">${this.t("weekly_wages")}</span><strong class="text-red">-${this.formatMoney(wages)}</strong></div>
          <div class="stat-pill"><span class="stat-label">${this.t("sponsor_income")}</span><strong class="text-green">+${this.formatMoney(sponsor)}</strong></div>
        </div>
      </div>
      <div class="card">
        <div class="table-wrap"><table>
          <thead><tr><th>Sem</th><th>Descrição</th><th>Valor</th></tr></thead>
          <tbody>
            ${this.state.financesLog.slice(0, 20).map(l => `
              <tr><td>S${l.week}</td><td>${l.desc}</td><td class="${l.amount >= 0 ? "text-green" : "text-red"}">${this.formatMoney(l.amount)}</td></tr>
            `).join("")}
          </tbody>
        </table></div>
      </div>`;
  },

  renderCareer() {
    const m = this.state.manager;
    const club = this.getUserClub();
    let content = "";

    if (this.careerSubTab === "board") {
      content = `
        <div class="card">
          <div class="section-title">${m.name} (${m.age}) • Rep ${m.reputation}</div>
          <p class="text-muted">Cartel: <strong>${m.record.w}V - ${m.record.d}E - ${m.record.l}D</strong></p>
          ${club ? `
            <div class="mt-12">
              <div class="flex-between"><span>${this.t("board_conf")}</span><strong>${m.boardConfidence}%</strong></div>
              <div class="progress-bar mt-12"><div class="progress-fill" style="width:${m.boardConfidence}%"></div></div>
            </div>
            <button class="btn btn-danger mt-16" onclick="App.resignClub()">${this.t("resign")}</button>
          ` : `<p class="mt-12 text-amber">${this.t("unemployed")}</p>`}
        </div>`;
    } else if (this.careerSubTab === "history") {
      content = `
        <div class="card">
          <div class="section-title">${this.t("sub_history")}</div>
          ${m.history.map(h => `
            <div class="flex-between" style="padding:10px 0;border-bottom:1px solid var(--border)">
              <div><strong>${h.clubName}</strong> <span class="text-muted">(${h.from} - ${h.to})</span></div>
              <div>${h.w}V-${h.d}E-${h.l}D • 🏆 ${h.trophies}</div>
            </div>`).join("")}
        </div>`;
    } else {
      const jobs = Object.values(this.state.clubs)
        .filter(c => c.id !== this.state.userClubId && c.id !== this.state.firedFromClubId)
        .sort((a, b) => b.reputation - a.reputation).slice(0, 25);
      content = `
        <div class="card">
          <div class="section-title">${this.t("sub_jobs")}</div>
          ${jobs.map(c => {
            const canApply = m.reputation >= c.reputation - 18;
            return `
              <div class="flex-between" style="padding:8px 0;border-bottom:1px solid var(--border)">
                <div><strong>${c.name}</strong> <span class="text-muted">(Div ${c.division} • Rep ${c.reputation})</span></div>
                <button class="btn btn-primary btn-sm" ${canApply ? "" : "disabled"} onclick="App.joinClub('${c.id}')">${this.t("apply_job")}</button>
              </div>`;
          }).join("")}
        </div>`;
    }

    return `
      <div class="subtabs">
        <button class="subtab-btn ${this.careerSubTab === "board" ? "active" : ""}" onclick="App.careerSubTab='board';App.render()">${this.t("sub_board")}</button>
        <button class="subtab-btn ${this.careerSubTab === "history" ? "active" : ""}" onclick="App.careerSubTab='history';App.render()">${this.t("sub_history")}</button>
        <button class="subtab-btn ${this.careerSubTab === "jobs" ? "active" : ""}" onclick="App.careerSubTab='jobs';App.render()">${this.t("sub_jobs")}</button>
      </div>
      ${content}`;
  },

  resignClub() {
    const m = this.state.manager;
    if (m.history[0]) m.history[0].to = this.state.season;
    this.state.userClubId = null;
    this.saveToStorage();
    this.render();
  },

  joinClub(clubId) {
    const c = this.state.clubs[clubId];
    this.state.userClubId = clubId;
    this.state.firedFromClubId = null;
    this.state.manager.boardConfidence = 70;
    this.state.manager.history.unshift({ clubId, clubName: c.name, tag: c.tag, color: c.color, from: this.state.season, to: "Atual", w: 0, d: 0, l: 0, trophies: 0, reason: "" });
    this.saveToStorage();
    this.switchTab("home");
  },

  /* ==================== MOTOR DE PARTIDA AO VIVO ==================== */
  openMatchModal(homeId, awayId, roundIdx) {
    this.liveMatch = {
      homeId, awayId, roundIdx, minute: 0,
      hGoals: 0, aGoals: 0, hShots: 0, aShots: 0, hXg: 0, aXg: 0, hPoss: 50,
      events: [], subsLeft: 5, finished: false, ratings: {}
    };
    this.renderMatchModal();
    document.getElementById("modal-overlay").classList.remove("hidden");
  },

  calcTeamPower(club, isHome) {
    const slots = FORMATIONS[club.formation || "4-3-3"];
    let sum = 0;
    club.squad.slice(0, 11).forEach((p, i) => {
      const eff = this.getEffectiveOvr(p, slots[i]).ovr;
      const stamFactor = 0.75 + (p.stamina / 400);
      sum += eff * stamFactor;
    });
    let power = (sum / 11) + (isHome ? 2.5 : 0) + ((club.chemistry - 70) * 0.08);
    if (club.id === this.state.userClubId && this.state.manager.profile === "strategist") power += 2.2;
    return power;
  },

  simMinutes(targetMin) {
    const lm = this.liveMatch;
    if (lm.finished) return;
    const h = this.state.clubs[lm.homeId], a = this.state.clubs[lm.awayId];
    const hPow = this.calcTeamPower(h, true), aPow = this.calcTeamPower(a, false);
    const diff = hPow - aPow;
    lm.hPoss = Math.max(32, Math.min(68, Math.round(50 + diff * 1.4)));

    while (lm.minute < targetMin && lm.minute < 90) {
      lm.minute++;
      const hChance = 0.024 + Math.max(-0.012, Math.min(0.018, diff * 0.0012));
      const aChance = 0.021 + Math.max(-0.012, Math.min(0.018, -diff * 0.0012));
      if (Math.random() < hChance) {
        lm.hShots++;
        const xg = 0.08 + Math.random() * 0.35;
        lm.hXg += xg;
        if (Math.random() < xg * 0.95) {
          lm.hGoals++;
          const scorer = h.squad[6 + Math.floor(Math.random() * 5)];
          scorer.goals++;
          lm.events.unshift(`⚽ ${lm.minute}' ${scorer.name} (${h.tag})`);
        }
      }
      if (Math.random() < aChance) {
        lm.aShots++;
        const xg = 0.08 + Math.random() * 0.35;
        lm.aXg += xg;
        if (Math.random() < xg * 0.95) {
          lm.aGoals++;
          const scorer = a.squad[6 + Math.floor(Math.random() * 5)];
          scorer.goals++;
          lm.events.unshift(`⚽ ${lm.minute}' ${scorer.name} (${a.tag})`);
        }
      }
    }

    if (lm.minute >= 90) {
      lm.finished = true;
      h.squad.slice(0, 11).forEach(p => { p.stamina = Math.max(20, p.stamina - 14); p.apps++; });
      a.squad.slice(0, 11).forEach(p => { p.stamina = Math.max(20, p.stamina - 14); p.apps++; });
      this.recordMatchResult(this.getUserLeague(), lm.roundIdx, lm.homeId, lm.awayId, lm.hGoals, lm.aGoals);
    }
    this.renderMatchModal();
  },

  makeHalftimeSub(outIdx, inIdx) {
    const lm = this.liveMatch;
    if (lm.subsLeft <= 0) return;
    const club = this.getUserClub();
    [club.squad[outIdx], club.squad[inIdx]] = [club.squad[inIdx], club.squad[outIdx]];
    lm.subsLeft--;
    lm.events.unshift(`🔄 ${lm.minute}' ${club.squad[outIdx].name} IN / ${club.squad[inIdx].name} OUT`);
    this.renderMatchModal();
  },

  renderMatchModal() {
    const lm = this.liveMatch;
    const h = this.state.clubs[lm.homeId], a = this.state.clubs[lm.awayId];
    const userClub = this.getUserClub();
    const isHT = lm.minute === 45 && !lm.finished;

    document.getElementById("modal-box").innerHTML = `
      <div class="scoreboard">
        <div class="match-team">${this.getClubCrestSVG(h, 46)}<strong>${h.shortName}</strong></div>
        <div class="score-num">${lm.hGoals} - ${lm.aGoals}</div>
        <div class="match-team">${this.getClubCrestSVG(a, 46)}<strong>${a.shortName}</strong></div>
      </div>
      <div class="match-minute">${lm.finished ? "FIM DE JOGO (90')" : `${lm.minute}'`}</div>

      <div class="flex-between text-muted mt-12" style="font-size:12px">
        <span>Posse: ${lm.hPoss}% - ${100 - lm.hPoss}%</span>
        <span>Finalizações: ${lm.hShots} - ${lm.aShots}</span>
        <span>xG: ${lm.hXg.toFixed(2)} - ${lm.aXg.toFixed(2)}</span>
      </div>

      <div class="event-log">
        ${lm.events.map(e => `<div class="event-item">${e}</div>`).join("") || `<div class="text-muted">Aguardando pontapé inicial...</div>`}
      </div>

      ${isHT ? `
        <div class="card" style="background:var(--bg-elevated)">
          <strong>${this.t("halftime_panel")}</strong>
          <div class="text-muted" style="font-size:12px">${this.t("subs_left")}: ${lm.subsLeft}</div>
          <div class="form-grid mt-12">
            <select onchange="App.setStance(this.value)">
              ${["very_attacking","attacking","balanced","counter","park_bus"].map(s => `<option value="${s}" ${userClub.stance === s ? "selected" : ""}>${this.t("stance_" + s)}</option>`).join("")}
            </select>
            <button class="btn btn-amber btn-sm" ${lm.subsLeft <= 0 ? "disabled" : ""} onclick="App.makeHalftimeSub(10, 17)">🔄 Sub Atacante</button>
            <button class="btn btn-amber btn-sm" ${lm.subsLeft <= 0 ? "disabled" : ""} onclick="App.makeHalftimeSub(6, 14)">🔄 Sub Meio-Campo</button>
          </div>
        </div>` : ""}

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        ${!lm.finished ? `
          ${lm.minute < 45 ? `<button class="btn btn-primary" onclick="App.simMinutes(45)">${this.t("sim_1st")}</button>` : ""}
          <button class="btn btn-ghost" onclick="App.simMinutes(Math.min(90, ${lm.minute} + 15))">${this.t("sim_15")}</button>
          <button class="btn btn-success" onclick="App.simMinutes(90)">${lm.minute >= 45 ? this.t("sim_2nd") : this.t("sim_full")}</button>
        ` : `<button class="btn btn-primary btn-lg" onclick="App.finishMatchAndAdvance()">${this.t("finish_match")}</button>`}
      </div>`;
  },

  recordMatchResult(league, rIdx, homeId, awayId, hg, ag) {
    const match = league.fixtures[rIdx].find(m => m.home === homeId && m.away === awayId);
    if (!match || match.played) return;
    match.played = true; match.hg = hg; match.ag = ag;

    const th = league.table[homeId], ta = league.table[awayId];
    th.p++; ta.p++; th.gf += hg; th.ga += ag; ta.gf += ag; ta.ga += hg;
    if (hg > ag) { th.w++; th.pts += 3; ta.l++; }
    else if (hg < ag) { ta.w++; ta.pts += 3; th.l++; }
    else { th.d++; ta.d++; th.pts++; ta.pts++; }

    if (homeId === this.state.userClubId || awayId === this.state.userClubId) {
      const userWon = (homeId === this.state.userClubId && hg > ag) || (awayId === this.state.userClubId && ag > hg);
      const draw = hg === ag;
      const m = this.state.manager;
      if (userWon) { m.record.w++; m.history[0].w++; m.boardConfidence = Math.min(100, m.boardConfidence + 3); }
      else if (draw) { m.record.d++; m.history[0].d++; }
      else { m.record.l++; m.history[0].l++; m.boardConfidence = Math.max(0, m.boardConfidence - 4); }
    }
  },

  finishMatchAndAdvance() {
    document.getElementById("modal-overlay").classList.add("hidden");
    this.advanceWeek();
  },

  advanceWeekUnemployed() {
    if (this.state.manager.reputation < 15) this.state.manager.reputation = Math.min(15, this.state.manager.reputation + 5);
    this.advanceWeek();
  },

  advanceWeek() {
    Object.values(this.state.leagues).forEach(league => {
      const rIdx = this.getCurrentRoundIndex(league);
      if (rIdx >= 0) {
        league.fixtures[rIdx].forEach(m => {
          if (!m.played) {
            const h = this.state.clubs[m.home], a = this.state.clubs[m.away];
            const diff = (this.calcTeamPower(h, true) - this.calcTeamPower(a, false)) / 10;
            const hg = Math.max(0, Math.round(Math.random() * 2.5 + Math.max(0, diff)));
            const ag = Math.max(0, Math.round(Math.random() * 2.2 + Math.max(0, -diff)));
            this.recordMatchResult(league, rIdx, m.home, m.away, hg, ag);
          }
        });
      }
    });

    const club = this.getUserClub();
    if (club) {
      const wages = club.squad.reduce((s, p) => s + p.salary, 0);
      const baseSponsor = club.reputation * 18000;
      const sponsor = club.sponsorBoostWeeks > 0 ? Math.round(baseSponsor * 1.35) : baseSponsor;
      if (club.sponsorBoostWeeks > 0) club.sponsorBoostWeeks--;
      const net = sponsor - wages;
      club.cash += net;
      this.state.financesLog.unshift({ week: this.state.week, desc: "Balanço Semanal (Patrocínio - Salários)", amount: net });

      club.squad.forEach(p => {
        p.stamina = Math.min(100, p.stamina + 10);
        if (club.cash < 0) p.morale = Math.max(20, p.morale - 4);
      });
      if (this.state.manager.profile === "man_manager") club.chemistry = Math.min(100, club.chemistry + 1);

      if (Math.random() < 0.25 && this.state.aiOffers.length < 2) {
        const p = club.squad[Math.floor(Math.random() * club.squad.length)];
        const buyers = Object.values(this.state.clubs).filter(c => c.id !== club.id && c.cash > 15e6);
        if (buyers.length) {
          const b = buyers[Math.floor(Math.random() * buyers.length)];
          const mv = this.getMarketValue(p);
          this.state.aiOffers.push({
            buyerId: b.id, buyerName: b.name, playerName: p.name, pos: p.pos, ovr: p.ovr,
            marketVal: mv, offerVal: Math.round(mv * (0.95 + Math.random() * 0.25))
          });
        }
      }
    }

    this.state.week++;
    this.state.trainedThisWeek = false;
    this.state.specialActionDone = false;
    this.state.doubleXpWeek = false;

    if (this.state.week > this.state.maxWeeks) {
      this.startNextSeason();
    }
    this.saveToStorage();
    this.render();
  },

  startNextSeason() {
    this.state.seasonNum++;
    const y1 = 2025 + this.state.seasonNum;
    this.state.season = `${y1}/${String(y1 + 1).slice(-2)}`;
    this.state.week = 1;
    Object.values(this.state.clubs).forEach(c => {
      c.squad.forEach(p => { p.age++; p.goals = 0; p.assists = 0; p.apps = 0; p.stamina = 100; });
    });
    Object.values(this.state.leagues).forEach(l => {
      l.table = this.initTable(l.clubIds);
      l.fixtures = this.generateRoundRobin(l.clubIds);
    });
    alert(this.t("season_ended"));
  },

  openPlayerModal(clubId, idx) {
    const c = this.state.clubs[clubId];
    const p = c.squad[idx];
    document.getElementById("modal-box").innerHTML = `
      <div class="flex-between">
        <div>
          <h2 class="section-title" style="margin:0">${p.name}</h2>
          <div class="text-muted">${c.name} • ${p.pos} • ${p.age} anos • ${p.nat}</div>
        </div>
        <span class="ovr-badge ${this.getOvrClass(p.ovr)}" style="font-size:20px;padding:6px 12px">${p.ovr}</span>
      </div>
      <div class="grid-2 mt-16">
        <div><strong>PAC:</strong> ${p.pac} | <strong>SHO:</strong> ${p.sho} | <strong>PAS:</strong> ${p.pas}</div>
        <div><strong>DRI:</strong> ${p.dri} | <strong>DEF:</strong> ${p.def} | <strong>PHY:</strong> ${p.phy}</div>
        <div><strong>Valor:</strong> ${this.formatMoney(this.getMarketValue(p))}</div>
        <div><strong>Salário:</strong> ${this.formatMoney(p.salary)}/sem</div>
        <div><strong>Jogos:</strong> ${p.apps} | <strong>Gols:</strong> ${p.goals}</div>
      </div>
      <button class="btn btn-ghost mt-16" onclick="document.getElementById('modal-overlay').classList.add('hidden')">${this.t("close")}</button>`;
    document.getElementById("modal-overlay").classList.remove("hidden");
  },

  /* ==================== SAVE & LOAD MODAL ==================== */
  openSaveModal() {
    const b64 = this.state ? btoa(unescape(encodeURIComponent(JSON.stringify(this.state)))) : "";
    document.getElementById("modal-box").innerHTML = `
      <h2 class="section-title">${this.t("save_modal_title")}</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        <button class="btn btn-primary" onclick="App.downloadSaveTxt()">${this.t("btn_download_txt")}</button>
        <label class="btn btn-ghost" style="cursor:pointer">
          ${this.t("btn_upload_txt")}
          <input type="file" accept=".txt" style="display:none" onchange="App.uploadSaveTxt(event)" />
        </label>
        <button class="btn btn-ghost" onclick="App.setLanguage('${this.lang === "PT" ? "IT" : "PT"}');App.openSaveModal()">🌐 ${this.lang === "PT" ? "Mudar para Italiano" : "Passa a Portoghese"}</button>
      </div>
      <label>Base64</label>
      <textarea id="save-b64-area" rows="4" class="mt-12">${b64}</textarea>
      <div style="display:flex;gap:8px;margin-top:10px">
        <button class="btn btn-ghost" onclick="navigator.clipboard.writeText(document.getElementById('save-b64-area').value)">${this.t("btn_copy_b64")}</button>
        <button class="btn btn-success" onclick="App.loadFromBase64()">${this.t("btn_load_b64")}</button>
        <button class="btn btn-ghost" onclick="document.getElementById('modal-overlay').classList.add('hidden')">${this.t("close")}</button>
      </div>`;
    document.getElementById("modal-overlay").classList.remove("hidden");
  },

  downloadSaveTxt() {
    if (!this.state) return;
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(this.state))));
    const blob = new Blob([b64], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `EFPM2627_${this.state.season.replace("/", "-")}_S${this.state.week}.txt`;
    a.click();
  },

  uploadSaveTxt(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      document.getElementById("save-b64-area").value = ev.target.result;
      this.loadFromBase64();
    };
    reader.readAsText(file);
  },

  loadFromBase64() {
    try {
      const b64 = document.getElementById("save-b64-area").value.trim();
      const json = decodeURIComponent(escape(atob(b64)));
      this.state = JSON.parse(json);
      this.lang = this.state.lang || "PT";
      this.saveToStorage();
      document.getElementById("modal-overlay").classList.add("hidden");
      this.enterGame();
    } catch (err) {
      alert("Código de save inválido.");
    }
  },

  closeModal(e) {
    if (e.target.id === "modal-overlay" && (!this.liveMatch || this.liveMatch.finished)) {
      document.getElementById("modal-overlay").classList.add("hidden");
    }
  }
};

window.App = App;
window.addEventListener("DOMContentLoaded", () => App.init());
