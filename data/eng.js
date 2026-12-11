(function () {
  function buildSquad(baseOvr, stars, countryNat) {
    const positions = ["GK", "RB", "CB", "CB", "LB", "CDM", "CM", "CAM", "RW", "LW", "ST", "GK", "CB", "RB", "CM", "LW", "RW", "ST"];
    const firstNames = ["Jack", "Harry", "Oliver", "George", "Noah", "Liam", "Ethan", "Lucas", "Mason", "Callum", "Ben", "Sam", "Tom", "James", "Luke", "Ryan", "Charlie", "Alfie"];
    const lastNames = ["Smith", "Taylor", "Brown", "Wilson", "Evans", "Thomas", "Roberts", "Walker", "Wright", "Thompson", "White", "Hughes", "Edwards", "Green", "Hall", "Wood", "Harris", "Clarke"];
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
        contractWeeks: 48 + ((i * 17) % 140),
        salary: Math.round(Math.pow(Math.max(1, ovr - 52), 2.1) * 180),
        stamina: 100, morale: 75, xp: 0,
        goals: 0, assists: 0, apps: 0, ratingSum: 0, cleanSheets: 0
      });
    }
    return squad;
  }

  const plRaw = [
    ["eng_mci", "Manchester City", "Man City", "MCI", "#6CABDD", 160, 94, "Pep Guardiola", 85, [["Ederson","GK",87,32,"BR"],["Josko Gvardiol","LB",85,24,"HR"],["Ruben Dias","CB",88,29,"PT"],["John Stones","CB",85,32,"GB"],["Rico Lewis","RB",80,21,"GB"],["Rodri","CDM",91,30,"ES"],["Phil Foden","CAM",88,26,"GB"],["Bernardo Silva","CM",87,32,"PT"],["Savinho","RW",82,22,"BR"],["Jeremy Doku","LW",83,24,"BE"],["Erling Haaland","ST",92,26,"NO"]]],
    ["eng_ars", "Arsenal", "Arsenal", "ARS", "#EF0107", 140, 92, "Mikel Arteta", 84, [["David Raya","GK",85,30,"ES"],["Ben White","RB",84,28,"GB"],["William Saliba","CB",88,25,"FR"],["Gabriel Magalhaes","CB",87,28,"BR"],["Riccardo Calafiori","LB",82,24,"IT"],["Declan Rice","CDM",88,27,"GB"],["Martin Odegaard","CAM",89,27,"NO"],["Mikel Merino","CM",83,30,"ES"],["Bukayo Saka","RW",89,24,"GB"],["Gabriel Martinelli","LW",84,25,"BR"],["Kai Havertz","ST",85,27,"DE"]]],
    ["eng_liv", "Liverpool", "Liverpool", "LIV", "#C8102E", 145, 93, "Arne Slot", 84, [["Alisson","GK",88,33,"BR"],["Trent Alexander-Arnold","RB",87,27,"GB"],["Virgil van Dijk","CB",88,35,"NL"],["Ibrahima Konate","CB",85,27,"FR"],["Andy Robertson","LB",84,32,"GB"],["Ryan Gravenberch","CDM",84,24,"NL"],["Alexis Mac Allister","CM",86,27,"AR"],["Dominik Szoboszlai","CAM",84,25,"HU"],["Mohamed Salah","RW",89,34,"EG"],["Luis Diaz","LW",86,29,"CO"],["Diogo Jota","ST",85,29,"PT"]]],
    ["eng_che", "Chelsea", "Chelsea", "CHE", "#034694", 135, 88, "Enzo Maresca", 82, [["Robert Sanchez","GK",80,28,"ES"],["Malo Gusto","RB",82,23,"FR"],["Levi Colwill","CB",82,23,"GB"],["Wesley Fofana","CB",82,25,"FR"],["Marc Cucurella","LB",82,28,"ES"],["Moises Caicedo","CDM",85,24,"EC"],["Enzo Fernandez","CM",84,25,"AR"],["Cole Palmer","CAM",88,24,"GB"],["Estevao","RW",81,19,"BR"],["Pedro Neto","LW",83,26,"PT"],["Nicolas Jackson","ST",83,25,"SN"]]],
    ["eng_mun", "Manchester United", "Man Utd", "MUN", "#DA291C", 130, 89, "Ruben Amorim", 81, [["Andre Onana","GK",83,30,"CM"],["Diogo Dalot","RB",82,27,"PT"],["Matthijs de Ligt","CB",84,27,"NL"],["Lisandro Martinez","CB",84,28,"AR"],["Noussair Mazraoui","LB",81,28,"MA"],["Manuel Ugarte","CDM",82,25,"UY"],["Kobbie Mainoo","CM",82,21,"GB"],["Bruno Fernandes","CAM",87,31,"PT"],["Amad Diallo","RW",81,24,"CI"],["Alejandro Garnacho","LW",82,22,"AR"],["Rasmus Hojlund","ST",82,23,"DK"]]],
    ["eng_tot", "Tottenham Hotspur", "Tottenham", "TOT", "#132257", 115, 86, "Ange Postecoglou", 81, [["Guglielmo Vicario","GK",84,29,"IT"],["Pedro Porro","RB",84,26,"ES"],["Cristian Romero","CB",85,28,"AR"],["Micky van de Ven","CB",85,25,"NL"],["Destiny Udogie","LB",82,23,"IT"],["Yves Bissouma","CDM",81,30,"ML"],["James Maddison","CAM",84,29,"GB"],["Dejan Kulusevski","CM",84,26,"SE"],["Brennan Johnson","RW",81,25,"GB"],["Heung-Min Son","LW",85,34,"KR"],["Dominic Solanke","ST",83,28,"GB"]]],
    ["eng_avl", "Aston Villa", "Aston Villa", "AVL", "#670E36", 95, 84, "Unai Emery", 81, [["Emiliano Martinez","GK",87,33,"AR"],["Matty Cash","RB",80,29,"PL"],["Ezri Konsa","CB",82,28,"GB"],["Pau Torres","CB",83,29,"ES"],["Ian Maatsen","LB",81,24,"NL"],["Amadou Onana","CDM",82,25,"BE"],["Youri Tielemans","CM",83,29,"BE"],["Morgan Rogers","CAM",81,24,"GB"],["Leon Bailey","RW",82,29,"JM"],["Jacob Ramsey","LW",80,25,"GB"],["Ollie Watkins","ST",85,30,"GB"]]],
    ["eng_new", "Newcastle United", "Newcastle", "NEW", "#241F20", 110, 84, "Eddie Howe", 81, [["Nick Pope","GK",83,34,"GB"],["Tino Livramento","RB",81,23,"GB"],["Sven Botman","CB",83,26,"NL"],["Marc Guehi","CB",83,26,"GB"],["Lewis Hall","LB",80,21,"GB"],["Bruno Guimaraes","CDM",86,28,"BR"],["Sandro Tonali","CM",84,26,"IT"],["Joelinton","CM",82,30,"BR"],["Anthony Gordon","LW",84,25,"GB"],["Harvey Barnes","RW",80,28,"GB"],["Alexander Isak","ST",87,26,"SE"]]],
    ["eng_bha", "Brighton & Hove Albion", "Brighton", "BHA", "#0057B8", 75, 79, "Fabian Hurzeler", 79, [["Bart Verbruggen","GK",81,24,"NL"],["Joel Veltman","RB",78,34,"NL"],["Jan Paul van Hecke","CB",80,26,"NL"],["Lewis Dunk","CB",79,34,"GB"],["Pervis Estupinan","LB",80,28,"EC"],["Carlos Baleba","CDM",81,22,"CM"],["Matt O'Riley","CM",80,25,"DK"],["Georginio Rutter","CAM",80,24,"FR"],["Yankuba Minteh","RW",79,22,"GM"],["Kaoru Mitoma","LW",83,29,"JP"],["Joao Pedro","ST",82,24,"BR"]]],
    ["eng_whu", "West Ham United", "West Ham", "WHU", "#7A263A", 70, 79, "Graham Potter", 78, [["Alphonse Areola","GK",80,33,"FR"],["Aaron Wan-Bissaka","RB",80,28,"GB"],["Max Kilman","CB",80,29,"GB"],["Jean-Clair Todibo","CB",81,26,"FR"],["Emerson","LB",79,32,"IT"],["Edson Alvarez","CDM",80,28,"MX"],["Lucas Paqueta","CAM",83,29,"BR"],["Tomas Soucek","CM",79,31,"CZ"],["Jarrod Bowen","RW",84,29,"GB"],["Mohammed Kudus","LW",83,26,"GH"],["Niclas Fullkrug","ST",80,33,"DE"]]],
    ["eng_nfo", "Nottingham Forest", "Nottm Forest", "NFO", "#DD0000", 60, 77, "Nuno Espirito Santo", 78, [["Matz Sels","GK",80,34,"BE"],["Ola Aina","RB",79,29,"NG"],["Nikola Milenkovic","CB",81,28,"RS"],["Murillo","CB",82,24,"BR"],["Alex Moreno","LB",78,33,"ES"],["Elliot Anderson","CM",79,23,"GB"],["Morgan Gibbs-White","CAM",83,26,"GB"],["Anthony Elanga","RW",80,24,"SE"],["Callum Hudson-Odoi","LW",80,25,"GB"],["Chris Wood","ST",81,34,"NZ"]]],
    ["eng_ful", "Fulham", "Fulham", "FUL", "#111111", 55, 76, "Marco Silva", 78, [["Bernd Leno","GK",81,34,"DE"],["Kenny Tete","RB",78,30,"NL"],["Joachim Andersen","CB",80,30,"DK"],["Calvin Bassey","CB",79,26,"NG"],["Antonee Robinson","LB",82,29,"US"],["Sander Berge","CDM",79,28,"NO"],["Andreas Pereira","CAM",80,30,"BR"],["Emile Smith Rowe","CM",80,26,"GB"],["Alex Iwobi","LW",79,30,"NG"],["Rodrigo Muniz","ST",79,25,"BR"]]],
    ["eng_bou", "AFC Bournemouth", "Bournemouth", "BOU", "#DA291C", 55, 76, "Andoni Iraola", 78, [["Kepa Arrizabalaga","GK",80,31,"ES"],["Julian Araujo","RB",78,25,"MX"],["Illia Zabarnyi","CB",82,24,"UA"],["Dean Huijsen","CB",81,21,"ES"],["Milos Kerkez","LB",81,22,"HU"],["Tyler Adams","CDM",79,27,"US"],["Justin Kluivert","CAM",80,27,"NL"],["Antoine Semenyo","RW",81,26,"GH"],["Evanilson","ST",81,26,"BR"]]],
    ["eng_bre", "Brentford", "Brentford", "BRE", "#E30613", 50, 75, "Thomas Frank", 77, [["Mark Flekken","GK",79,33,"NL"],["Nathan Collins","CB",79,25,"IE"],["Sepp van den Berg","CB",79,24,"NL"],["Christian Norgaard","CDM",79,32,"DK"],["Mikkel Damsgaard","CAM",79,26,"DK"],["Bryan Mbeumo","RW",83,27,"CM"],["Yoane Wissa","ST",81,29,"CD"]]],
    ["eng_cry", "Crystal Palace", "Crystal Palace", "CRY", "#1B458F", 50, 76, "Oliver Glasner", 77, [["Dean Henderson","GK",80,29,"GB"],["Daniel Munoz","RB",80,30,"CO"],["Maxence Lacroix","CB",80,26,"FR"],["Adam Wharton","CDM",81,22,"GB"],["Eberechi Eze","CAM",84,28,"GB"],["Jean-Philippe Mateta","ST",81,29,"FR"]]],
    ["eng_eve", "Everton", "Everton", "EVE", "#003399", 45, 76, "David Moyes", 76, [["Jordan Pickford","GK",83,32,"GB"],["Jarrad Branthwaite","CB",82,24,"GB"],["James Tarkowski","CB",79,33,"GB"],["Iliman Ndiaye","LW",79,26,"SN"],["Dominic Calvert-Lewin","ST",78,29,"GB"]]],
    ["eng_wol", "Wolverhampton", "Wolves", "WOL", "#FDB913", 45, 75, "Vitor Pereira", 76, [["Jose Sa","GK",79,33,"PT"],["Rayan Ait-Nouri","LB",81,25,"DZ"],["Joao Gomes","CDM",81,25,"BR"],["Matheus Cunha","ST",83,27,"BR"],["Jorgen Strand Larsen","ST",79,26,"NO"]]],
    ["eng_lee", "Leeds United", "Leeds", "LEE", "#FFCD00", 42, 74, "Daniel Farke", 75, [["Illan Meslier","GK",78,26,"FR"],["Ethan Ampadu","CDM",78,25,"GB"],["Wilfried Gnonto","RW",78,22,"IT"],["Joel Piroe","ST",77,27,"NL"]]],
    ["eng_bur", "Burnley", "Burnley", "BUR", "#6C1D45", 38, 73, "Scott Parker", 74, [["James Trafford","GK",78,23,"GB"],["Maxime Esteve","CB",77,24,"FR"],["Luca Koleosho","LW",76,21,"IT"]]],
    ["eng_sun", "Sunderland", "Sunderland", "SUN", "#EB172B", 35, 73, "Regis Le Bris", 74, [["Anthony Patterson","GK",76,26,"GB"],["Jobe Bellingham","CM",78,20,"GB"],["Chris Rigg","CAM",75,19,"GB"]]]
  ];

  const champRaw = [
    ["eng_lei", "Leicester City", "Leicester", "LEI", "#003090", 28, 72, "Ruud van Nistelrooy", 73],
    ["eng_ips", "Ipswich Town", "Ipswich", "IPS", "#3A64A3", 25, 71, "Kieran McKenna", 72],
    ["eng_sou", "Southampton", "Southampton", "SOU", "#D71920", 26, 72, "Ivan Juric", 72],
    ["eng_shu", "Sheffield United", "Sheff Utd", "SHU", "#EE2737", 22, 71, "Chris Wilder", 72],
    ["eng_mid", "Middlesbrough", "Middlesbrough", "MID", "#E11B22", 20, 70, "Michael Carrick", 71],
    ["eng_wba", "West Bromwich Albion", "West Brom", "WBA", "#122F67", 19, 70, "Tony Mowbray", 71],
    ["eng_nor", "Norwich City", "Norwich", "NOR", "#00A650", 18, 70, "Johannes Hoff Thorup", 70],
    ["eng_cov", "Coventry City", "Coventry", "COV", "#27A9E1", 18, 70, "Frank Lampard", 70],
    ["eng_wat", "Watford", "Watford", "WAT", "#FBEE23", 17, 69, "Tom Cleverley", 70],
    ["eng_brc", "Bristol City", "Bristol City", "BRC", "#E21A23", 16, 69, "Liam Manning", 69],
    ["eng_mil", "Millwall", "Millwall", "MIL", "#001D5E", 14, 68, "Alex Neil", 69],
    ["eng_bla", "Blackburn Rovers", "Blackburn", "BLA", "#009EE0", 15, 69, "John Eustace", 69],
    ["eng_swa", "Swansea City", "Swansea", "SWA", "#121212", 14, 68, "Luke Williams", 68],
    ["eng_sto", "Stoke City", "Stoke", "STO", "#E03A3E", 15, 68, "Mark Robins", 68],
    ["eng_qpr", "Queens Park Rangers", "QPR", "QPR", "#1D5BA4", 13, 68, "Marti Cifuentes", 68],
    ["eng_shw", "Sheffield Wednesday", "Sheff Wed", "SHW", "#0066B3", 13, 68, "Danny Rohl", 68],
    ["eng_pne", "Preston North End", "Preston", "PNE", "#003366", 12, 67, "Paul Heckingbottom", 67],
    ["eng_hul", "Hull City", "Hull", "HUL", "#F5A12D", 14, 67, "Ruben Selles", 67],
    ["eng_der", "Derby County", "Derby", "DER", "#222222", 13, 67, "Paul Warne", 67],
    ["eng_car", "Cardiff City", "Cardiff", "CAR", "#0070B5", 12, 67, "Omer Riza", 67],
    ["eng_por", "Portsmouth", "Portsmouth", "POR", "#001489", 11, 66, "John Mousinho", 66],
    ["eng_oxf", "Oxford United", "Oxford", "OXF", "#FBE122", 10, 66, "Gary Rowett", 66],
    ["eng_bir", "Birmingham City", "Birmingham", "BIR", "#0000FF", 16, 68, "Chris Davies", 68],
    ["eng_wrx", "Wrexham AFC", "Wrexham", "WRX", "#D91A21", 15, 67, "Phil Parkinson", 67]
  ];

  window.EFPM_DATA.countries.ENG = {
    code: "ENG",
    name: "England",
    flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    divisions: {
      1: { name: "Premier League", promote: 0, playoff: 0, relegate: 3, ucl: 4, uel: 2 },
      2: { name: "EFL Championship", promote: 2, playoff: 4, relegate: 3, ucl: 0, uel: 0 }
    },
    clubs: [
      ...plRaw.map(c => ({
        id: c[0], name: c[1], shortName: c[2], tag: c[3], country: "ENG", division: 1,
        color: c[4], cash: c[5] * 1e6, reputation: c[6],
        coach: { name: c[7], style: "balanced", rep: c[6] - 5 },
        squad: buildSquad(c[8], c[9] || [], "GB")
      })),
      ...champRaw.map(c => ({
        id: c[0], name: c[1], shortName: c[2], tag: c[3], country: "ENG", division: 2,
        color: c[4], cash: c[5] * 1e6, reputation: c[6],
        coach: { name: c[7], style: "balanced", rep: c[6] - 5 },
        squad: buildSquad(c[8], [], "GB")
      }))
    ]
  };
})();
