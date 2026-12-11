(function () {
  function buildSquad(baseOvr, stars, countryNat) {
    const positions = ["GK", "RB", "CB", "CB", "LB", "CDM", "CM", "CAM", "RW", "LW", "ST", "GK", "CB", "RB", "CM", "LW", "RW", "ST"];
    const firstNames = ["Marco", "Luca", "Matteo", "Alessandro", "Lorenzo", "Andrea", "Davide", "Simone", "Federico", "Nicolo", "Giacomo", "Riccardo", "Tommaso", "Filippo", "Pietro", "Daniele", "Stefano", "Gabriele"];
    const lastNames = ["Rossi", "Russo", "Ferrari", "Esposito", "Bianchi", "Romano", "Colombo", "Ricci", "Marino", "Greco", "Bruno", "Gallo", "Conti", "De Luca", "Mancini", "Costa", "Giordano", "Rizzo"];
    const squad = [];
    for (let i = 0; i < 18; i++) {
      const s = stars[i];
      const pos = s ? s[1] : positions[i];
      const ovr = s ? s[2] : Math.max(58, Math.min(89, baseOvr + (i < 11 ? 0 : -4) + ((i * 3) % 5) - 2));
      const age = s ? s[3] : (19 + ((i * 7 + baseOvr) % 13));
      const nat = s ? s[4] : countryNat;
      const name = s ? s[0] : `${firstNames[(i + baseOvr) % firstNames.length]} ${lastNames[(i * 3 + baseOvr) % lastNames.length]}`;
      const isAtt = ["ST", "LW", "RW", "CAM"].includes(pos);
      const isDef = ["CB", "RB", "LB", "CDM", "GK"].includes(pos);
      squad.push({
        name, nat, age, pos, ovr,
        pac: Math.min(97, Math.max(45, ovr + (pos === "GK" ? -18 : isAtt ? 4 : -2))),
        sho: Math.min(97, Math.max(35, ovr + (isAtt ? 5 : isDef ? -15 : -3))),
        pas: Math.min(97, Math.max(45, ovr + (["CM", "CAM", "CDM"].includes(pos) ? 5 : -2))),
        dri: Math.min(97, Math.max(40, ovr + (isAtt ? 4 : pos === "GK" ? -20 : -3))),
        def: Math.min(97, Math.max(30, ovr + (isDef ? 5 : -18))),
        phy: Math.min(97, Math.max(50, ovr + (pos === "CB" || pos === "ST" ? 4 : -2))),
        contractWeeks: 48 + ((i * 19) % 140),
        salary: Math.round(Math.pow(Math.max(1, ovr - 52), 2.05) * 165),
        stamina: 100, morale: 75, xp: 0,
        goals: 0, assists: 0, apps: 0, ratingSum: 0, cleanSheets: 0
      });
    }
    return squad;
  }

  const serieARaw = [
    ["ita_int", "Inter Milano", "Inter", "INT", "#010E80", 95, 91, "Simone Inzaghi", 84, [["Yann Sommer","GK",84,37,"CH"],["Denzel Dumfries","RB",83,30,"NL"],["Alessandro Bastoni","CB",88,27,"IT"],["Benjamin Pavard","CB",84,30,"FR"],["Federico Dimarco","LB",86,28,"IT"],["Hakan Calhanoglu","CDM",86,32,"TR"],["Nicolo Barella","CM",88,29,"IT"],["Davide Frattesi","CM",83,26,"IT"],["Marcus Thuram","ST",86,29,"FR"],["Lautaro Martinez","ST",89,29,"AR"]]],
    ["ita_nap", "SSC Napoli", "Napoli", "NAP", "#12A0D7", 85, 87, "Antonio Conte", 82, [["Alex Meret","GK",82,29,"IT"],["Giovanni Di Lorenzo","RB",83,33,"IT"],["Alessandro Buongiorno","CB",85,27,"IT"],["Amir Rrahmani","CB",82,32,"XK"],["Mathias Olivera","LB",81,28,"UY"],["Stanislav Lobotka","CDM",84,31,"SK"],["Scott McTominay","CM",83,29,"GB"],["Andre-Frank Zambo Anguissa","CM",83,30,"CM"],["David Neres","RW",82,29,"BR"],["Romelu Lukaku","ST",84,33,"BE"]]],
    ["ita_ata", "Atalanta BC", "Atalanta", "ATA", "#1E71B8", 75, 86, "Gian Piero Gasperini", 82, [["Marco Carnesecchi","GK",83,26,"IT"],["Raoul Bellanova","RB",81,26,"IT"],["Isak Hien","CB",82,27,"SE"],["Giorgio Scalvini","CB",82,22,"IT"],["Matteo Ruggeri","LB",80,24,"IT"],["Ederson","CDM",85,27,"BR"],["Marten de Roon","CM",81,35,"NL"],["Charles De Ketelaere","CAM",84,25,"BE"],["Ademola Lookman","LW",86,28,"NG"],["Mateo Retegui","ST",84,27,"IT"]]],
    ["ita_juv", "Juventus", "Juventus", "JUV", "#111111", 90, 88, "Thiago Motta", 82, [["Michele Di Gregorio","GK",83,29,"IT"],["Andrea Cambiaso","RB",84,26,"IT"],["Gleison Bremer","CB",87,29,"BR"],["Pierre Kalulu","CB",82,26,"FR"],["Juan Cabal","LB",79,25,"CO"],["Manuel Locatelli","CDM",82,28,"IT"],["Khephren Thuram","CM",82,25,"FR"],["Teun Koopmeiners","CAM",84,28,"NL"],["Kenan Yildiz","LW",83,21,"TR"],["Francisco Conceicao","RW",82,23,"PT"],["Dusan Vlahovic","ST",85,26,"RS"]]],
    ["ita_mil", "AC Milan", "Milan", "MIL", "#FB090B", 88, 88, "Sergio Conceicao", 82, [["Mike Maignan","GK",87,31,"FR"],["Emerson Royal","RB",79,27,"BR"],["Fikayo Tomori","CB",82,28,"GB"],["Malick Thiaw","CB",81,25,"DE"],["Theo Hernandez","LB",86,28,"FR"],["Youssouf Fofana","CDM",83,27,"FR"],["Tijjani Reijnders","CM",85,28,"NL"],["Christian Pulisic","RW",85,27,"US"],["Rafael Leao","LW",87,27,"PT"],["Santiago Gimenez","ST",83,25,"MX"]]],
    ["ita_laz", "SS Lazio", "Lazio", "LAZ", "#87D8F7", 55, 81, "Marco Baroni", 79, [["Ivan Provedel","GK",81,32,"IT"],["Manuel Lazzari","RB",78,32,"IT"],["Mario Gila","CB",81,26,"ES"],["Alessio Romagnoli","CB",80,31,"IT"],["Nuno Tavares","LB",81,26,"PT"],["Nicolo Rovella","CDM",82,24,"IT"],["Matteo Guendouzi","CM",82,27,"FR"],["Mattia Zaccagni","LW",83,31,"IT"],["Taty Castellanos","ST",81,27,"AR"]]],
    ["ita_rom", "AS Roma", "Roma", "ROM", "#8E1F2F", 60, 82, "Claudio Ranieri", 80, [["Mile Svilar","GK",83,27,"RS"],["Gianluca Mancini","CB",82,30,"IT"],["Evan Ndicka","CB",82,27,"CI"],["Angelino","LB",80,29,"ES"],["Manu Kone","CM",82,25,"FR"],["Lorenzo Pellegrini","CAM",81,30,"IT"],["Paulo Dybala","RW",86,32,"AR"],["Artem Dovbyk","ST",83,29,"UA"]]],
    ["ita_fio", "ACF Fiorentina", "Fiorentina", "FIO", "#482E92", 52, 80, "Raffaele Palladino", 79, [["David de Gea","GK",83,35,"ES"],["Dodo","RB",81,27,"BR"],["Pietro Comuzzo","CB",79,21,"IT"],["Robin Gosens","LB",80,32,"DE"],["Albert Gudmundsson","CAM",82,29,"IS"],["Moise Kean","ST",82,26,"IT"]]],
    ["ita_bol", "Bologna FC", "Bologna", "BOL", "#1A2F48", 48, 79, "Vincenzo Italiano", 78, [["Lukasz Skorupski","GK",80,35,"PL"],["Sam Beukema","CB",81,27,"NL"],["Lewis Ferguson","CM",81,27,"GB"],["Riccardo Orsolini","RW",82,29,"IT"],["Santiago Castro","ST",79,21,"AR"]]],
    ["ita_tor", "Torino FC", "Torino", "TOR", "#8B0000", 35, 76, "Paolo Vanoli", 76, [["Vanja Milinkovic-Savic","GK",81,29,"RS"],["Samuele Ricci","CDM",82,25,"IT"],["Che Adams","ST",78,30,"GB"],["Duvan Zapata","ST",80,35,"CO"]]],
    ["ita_udi", "Udinese", "Udinese", "UDI", "#222222", 30, 75, "Kosta Runjaic", 75, [["Maduka Okoye","GK",78,27,"NG"],["Jaka Bijol","CB",80,27,"SI"],["Lorenzo Lucca","ST",79,25,"IT"]]],
    ["ita_gen", "Genoa CFC", "Genoa", "GEN", "#A71930", 28, 75, "Patrick Vieira", 75, [["Morten Frendrup","CM",80,25,"DK"],["Andrea Pinamonti","ST",78,27,"IT"]]],
    ["ita_com", "Como 1907", "Como", "COM", "#005CA9", 45, 75, "Cesc Fabregas", 76, [["Nico Paz","CAM",81,21,"AR"],["Assane Diao","RW",78,21,"ES"],["Patrick Cutrone","ST",77,28,"IT"]]],
    ["ita_par", "Parma Calcio", "Parma", "PAR", "#FFCC00", 28, 74, "Fabio Pecchia", 74, [["Zion Suzuki","GK",78,24,"JP"],["Adrian Bernabe","CM",79,25,"ES"],["Ange-Yoan Bonny","ST",77,22,"FR"]]],
    ["ita_cag", "Cagliari", "Cagliari", "CAG", "#A50034", 24, 73, "Davide Nicola", 74, [["Yerry Mina","CB",78,31,"CO"],["Roberto Piccoli","ST",76,25,"IT"]]],
    ["ita_ver", "Hellas Verona", "Verona", "VER", "#003399", 22, 73, "Paolo Zanetti", 73, [["Tomas Suslov","CAM",77,24,"SK"],["Casper Tengstedt","ST",76,26,"DK"]]],
    ["ita_lec", "US Lecce", "Lecce", "LEC", "#E2001A", 22, 73, "Marco Giampaolo", 73, [["Wladimiro Falcone","GK",79,31,"IT"],["Nikola Krstovic","ST",78,26,"ME"]]],
    ["ita_sas", "US Sassuolo", "Sassuolo", "SAS", "#00A650", 30, 74, "Fabio Grosso", 74, [["Domenico Berardi","RW",81,32,"IT"],["Armand Lauriente","LW",78,27,"FR"]]],
    ["ita_pis", "Pisa SC", "Pisa", "PIS", "#00529F", 22, 72, "Filippo Inzaghi", 73, [["Matteo Tramoni","CAM",75,26,"FR"]]],
    ["ita_spe", "Spezia Calcio", "Spezia", "SPE", "#333333", 20, 72, "Luca D'Angelo", 72, [["Francesco Pio Esposito","ST",76,21,"IT"]]]
  ];

  const serieBRaw = [
    ["ita_mon", "AC Monza", "Monza", "MON", "#E30613", 18, 71, "Alessandro Nesta", 71],
    ["ita_emp", "Empoli FC", "Empoli", "EMP", "#0057A8", 16, 71, "Roberto D'Aversa", 71],
    ["ita_ven", "Venezia FC", "Venezia", "VEN", "#006847", 15, 70, "Eusebio Di Francesco", 70],
    ["ita_pal", "Palermo FC", "Palermo", "PAL", "#F4A6B8", 18, 71, "Alessio Dionisi", 71],
    ["ita_cre", "US Cremonese", "Cremonese", "CRE", "#C8102E", 16, 70, "Giovanni Stroppa", 70],
    ["ita_sam", "UC Sampdoria", "Sampdoria", "SAM", "#0055A4", 15, 70, "Leonardo Semplici", 70],
    ["ita_bar", "SSC Bari", "Bari", "BAR", "#E30613", 14, 69, "Moreno Longo", 69],
    ["ita_cat", "US Catanzaro", "Catanzaro", "CAT", "#FFD100", 12, 69, "Fabio Caserta", 69],
    ["ita_ces", "Cesena FC", "Cesena", "CES", "#222222", 12, 69, "Michele Mignani", 68],
    ["ita_jst", "Juve Stabia", "Juve Stabia", "JST", "#FFCC00", 10, 68, "Guido Pagliuca", 68],
    ["ita_mod", "Modena FC", "Modena", "MOD", "#FFCC00", 12, 68, "Paolo Mandelli", 68],
    ["ita_bre", "Brescia Calcio", "Brescia", "BRS", "#0055A4", 12, 68, "Rolando Maran", 68],
    ["ita_reg", "AC Reggiana", "Reggiana", "REG", "#8B0000", 11, 67, "William Viali", 67],
    ["ita_man", "Mantova 1911", "Mantova", "MAN", "#D71920", 10, 67, "Davide Possanzini", 67],
    ["ita_car", "Carrarese", "Carrarese", "CRR", "#0055A4", 9, 66, "Antonio Calabro", 66],
    ["ita_cit", "AS Cittadella", "Cittadella", "CIT", "#800020", 9, 66, "Alessandro Dal Canto", 66],
    ["ita_fro", "Frosinone", "Frosinone", "FRO", "#FFCC00", 13, 68, "Leandro Greco", 68],
    ["ita_sal", "US Salernitana", "Salernitana", "SAL", "#7A1C1C", 13, 68, "Roberto Breda", 68],
    ["ita_sud", "FC Sudtirol", "Sudtirol", "SUD", "#E30613", 10, 67, "Fabrizio Castori", 67],
    ["ita_pad", "Calcio Padova", "Padova", "PAD", "#D71920", 11, 67, "Matteo Andreoletti", 67]
  ];

  window.EFPM_DATA.countries.ITA = {
    code: "ITA",
    name: "Italia",
    flag: "🇮🇹",
    divisions: {
      1: { name: "Serie A Enilive", promote: 0, playoff: 0, relegate: 3, ucl: 4, uel: 2 },
      2: { name: "Serie BKT", promote: 2, playoff: 6, relegate: 4, ucl: 0, uel: 0 }
    },
    clubs: [
      ...serieARaw.map(c => ({
        id: c[0], name: c[1], shortName: c[2], tag: c[3], country: "ITA", division: 1,
        color: c[4], cash: c[5] * 1e6, reputation: c[6],
        coach: { name: c[7], style: "balanced", rep: c[6] - 5 },
        squad: buildSquad(c[8], c[9] || [], "IT")
      })),
      ...serieBRaw.map(c => ({
        id: c[0], name: c[1], shortName: c[2], tag: c[3], country: "ITA", division: 2,
        color: c[4], cash: c[5] * 1e6, reputation: c[6],
        coach: { name: c[7], style: "balanced", rep: c[6] - 5 },
        squad: buildSquad(c[8], [], "IT")
      }))
    ]
  };
})();
