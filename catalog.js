/* Claytone Media Conglomerate: the catalogue.
   Everything on the site is drawn from this file, and it follows the
   Claytone Charter: Principles & Brand Guide.
   To add a song, game or app: add an entry to `products` (copy one below),
   put its screenshots in /shots and list them under `shots`.
   - division: one or more division ids (the first one sets the page colour)
   - slot: its title strip on the home page jukebox: the division's letter, then the
     next free number (A1, A2... for Iron Métis). Leave it out to keep a release off the jukebox
   - short: the word printed on its record label; labelColor: the label's colour
   - status: short label shown as a pill (Out now, Playable build, Prototype...)
   - get: buttons under "How to get it" (leave [] if there is no public link yet)
     playable builds live in /play/<id>/index.html
   - howto: one or two sentences under "How to get it"
   - story: optional; where the idea came from, shown under "The story"
   - changelog: newest first, [when, what]. Every release keeps one (charter)
   - privacy: plain words on what's stored, where, and how to delete it (charter)
   - ai: how AI helped, or leave it out if AI wasn't used (charter)
   - art: built-in cover art ("waskesiu", "nations", "handsup", "trek") or `cover` for an image
   - spotify: "track/<id>" or "album/<id>" to offer the Spotify player
   To add a Michif word, add a row to `michif` and use it in the page as
   <span class="mi">word</span>. To post a guestbook entry Clayton has approved,
   add it to `guestbook` (first name or nickname only).
*/
window.CLAYTONE = {
  divisions: [
    {
      id: "iron-metis",
      code: "A",
      name: "Iron Métis",
      kind: "Music",
      color: "#1B1B1F",
      label: "#B5232A",
      font: "'Bebas Neue', Impact, sans-serif",
      tagline: "Forged metal meets beadwork.",
      blurb: "The music division. Songs written and recorded by Clayton under the name Iron Métis: heavy, dark and strong, with bright Métis colour breaking through. Streaming on Spotify.",
      links: [{ label: "Iron Métis on Spotify", url: "https://open.spotify.com/artist/7cBGxifwFjZbNpUWhLCMUA" }]
    },
    {
      id: "elchairmante-games",
      code: "B",
      name: "ElChairmante Games",
      kind: "Games",
      color: "#2E7D4F",
      label: "#F2B632",
      font: "'Press Start 2P', monospace",
      tagline: "Pixel beadwork.",
      blurb: "The games division. 8-bit pixel art and Métis beadwork are both pictures made from a grid of tiny dots, so the studio look joins them. Story games, party games and anything else that deserves a studio splash screen.",
      links: []
    },
    {
      id: "clai",
      code: "C",
      name: "CLAI",
      kind: "Apps",
      color: "#1F5AA6",
      label: "#FAF6EC",
      font: "'Atkinson Hyperlegible', system-ui, sans-serif",
      tagline: "Apps to the Nth degree.",
      blurb: "The apps division. CLAI, said \"clay eye,\" is Clayton plus AI: practical tools for the classroom and home, built with AI and tested by a teacher.",
      story: "The name is a mashup, because Clayton has always mashed words together. The bonus: there's a clay hiding in Barclay, the Star Trek: The Next Generation engineer who plugs his mind into the ship's computer in \"The Nth Degree.\" CLAI is Clayton doing the same, one app at a time. On a keyboard? Try talking to the computer.",
      links: []
    },
    {
      id: "w2k-inc",
      code: "D",
      name: "W2K Inc",
      kind: "Waskesiu",
      color: "#5B2A86",
      label: "#C6F432",
      font: "'Special Elite', 'Courier New', monospace",
      tagline: "Edgy since 1997.",
      blurb: "Everything Waskesiu. Thirty years of Waskesiu memories with the oldest friends a guy could have, turned into games, stories and whatever comes next.",
      story: "With love and gratitude to the whole W2K crew. The friendships are the point.",
      links: []
    }
  ],

  products: [
    {
      id: "ohio",
      slot: "A1",
      short: "OHIO",
      labelColor: "#B5232A",
      title: "Ohio",
      division: ["iron-metis"],
      cat: "CMC 45-001",
      format: "Cover single",
      status: "Out now",
      summary: "Iron Métis covers \"Ohio,\" Neil Young's 1970 protest song, first recorded by Crosby, Stills, Nash & Young. Streaming now on Spotify.",
      facts: [["Artist", "Iron Métis"], ["Written by", "Neil Young"], ["Format", "Cover single"], ["Length", "3:17"], ["Tempo", "About 84 BPM"]],
      features: [],
      howto: "Streaming free on Spotify. Follow Iron Métis there to hear new releases first.",
      get: [
        { label: "Listen on Spotify", url: "https://open.spotify.com/track/1l5t0vSRYppotn5i0fgWbM" },
        { label: "Follow Iron Métis", url: "https://open.spotify.com/artist/7cBGxifwFjZbNpUWhLCMUA" }
      ],
      changelog: [["Dec 4, 2026", "Listed on the Claytone site"]],
      privacy: "Nothing is collected here. The Spotify player only loads if you tap Load the player; after that, Spotify's own privacy policy applies. The cover image comes from Spotify for now.",
      spotify: "track/1l5t0vSRYppotn5i0fgWbM",
      cover: "https://i.scdn.co/image/ab67616d0000b27356c7dff95c9e56f974bae215",
      shots: []
    },
    {
      id: "nations-at-midnight",
      slot: "B1",
      short: "NATIONS",
      labelColor: "#2E7D4F",
      title: "Nations at Midnight",
      division: ["elchairmante-games"],
      cat: "CMC ECG-002",
      format: "Strategy card game for the web",
      status: "Playable beta",
      story: "Nations at Midnight has been floating around in Clayton's head for about ten years. He once bought paper materials to try making it by hand, but he thinks this version, played on screens, works better.",
      summary: "Run a nation, one card per round. Buy land, build armies, films and rockets, play dirty tricks, and keep one eye on the clock. Three rival nations move at the same time, and the evening news reports what happened.",
      facts: [["Developer", "ElChairmante Games"], ["Version", "0.10"], ["Rivals", "Three computer nations"], ["Modes", "Short game or Advanced"]],
      features: [
        "One card per round from a hand of land, build and action cards",
        "Manage gold, food, oil and tech, with a payday every round",
        "Three rivals play at the same time; the evening news tells you what everyone did",
        "Advisors brief you each round, with the case for and against every move",
        "Raids, cyber attacks, military parades and other dirty tricks",
        "A clock counts the minutes to midnight as tension rises",
        "Short game: 12 rounds of land, upgrades, action cards, raids and culture",
        "Advanced: biotech, plagues, fake news and advisors you can promote. It ends on the Moon or at midnight",
        "Design a flag for every nation and rename your rivals"
      ],
      howto: "Free to play in your browser on a computer, tablet or phone. No account, nothing to install, and your game is saved on your device as you go.",
      next: [
        "Couch mode: the newsreel on the TV while everyone plays their secret orders on their phones",
        "Play from anywhere with a room code, up to 8 players, with empty seats run as minor powers",
        "A no-TV option, and slow play at one round a day",
        "Painted art for the remaining cards",
        "A news channel for every nation with its own spin, and commercial breaks for whoever leads in Culture",
        "Shared threats, like an asteroid, that nations team up against, plus more sci-fi world events",
        "Government types, coups and cults of personality",
        "Covert ops: a spymaster, deep state control and underground networks",
        "Foreign investment and a finance track",
        "Full conquest, with rebellions that can win nations back",
        "Free releases on more stores, starting with itch.io"
      ],
      get: [{ label: "Play the beta now", url: "play/nations-at-midnight/" }],
      changelog: [["Dec 4, 2026", "Listed on the Claytone site"], ["v0.10", "Current playable beta, with Short and Advanced games"]],
      privacy: "No account and nothing sent to Claytone. Your game is saved in this browser on this device; clear the site's data in your browser settings to delete it. Its fonts load from Google Fonts for now.",
      ai: "Built with Claude, an AI from Anthropic, from Clayton's design. Clayton plays and tests every build before it goes up.",
      art: "nations",
      shots: [
        { src: "shots/nations-round.jpg", caption: "Round 4 in Claylandia: six minutes to midnight, and the Field Marshal wants to raid Melodia" },
        { src: "shots/nations-menu.jpg", caption: "The start screen, with the clock and the choice of Short or Advanced" }
      ]
    },
    {
      id: "hands-up",
      slot: "C1",
      short: "HANDS UP",
      labelColor: "#FFD23F",
      title: "Hands Up",
      division: ["clai"],
      cat: "CMC AI-001",
      format: "Classroom web app for iPad and laptop",
      status: "Personal use only",
      story: "Hands Up grew out of real needs in Clayton's own classroom, and out of missing some great tools. Over the years he relied on tools like Stile, an Australian educational website, Classcraft, Postach.io and Posterous, until they were bought out or changed direction and were gone from his classroom.",
      summary: "A classroom companion built for a busy Grade 5/6 split class. Who needs help, who has finished, who is out of the room and what comes next, at a glance, so more of the day goes to teaching and to each other.",
      facts: [["Kiosk", "Class iPad"], ["Dashboard", "Chrome on a laptop"], ["Built for", "Grade 5/6"], ["Made in", "Saskatchewan"]],
      features: [
        "Students mark work done and raise a hand for help from the class iPad",
        "Pen and paper stays central: the teacher dashboard tracks every assignment, paper work included",
        "Hall and bathroom passes",
        "BoyerBucks, a class economy with jobs, desk rent, bonuses and fines",
        "T-Minus, a display of the day's schedule and the weather",
        "Trusted student helpers can help run it from the kiosk, so the class runs as a community",
        "Students join with a class code from any device",
        "Class data stays in the teacher's browser, with a backup you can download any time"
      ],
      howto: "Hands Up works and is still being developed. For the foreseeable future it's just for Clayton's own use, so it isn't available to anyone else.",
      next: [
        "Assignment codes students type in once their work has been checked",
        "Special events, like an assembly, that reshape the day's schedule and count down on T-Minus",
        "A canoe countdown on T-Minus: she paddles toward the flag as a class, the school day or a special event runs down",
        "Switches to turn off parts that aren't being used, and a list of every change right in the dashboard",
        "Random events the teacher can schedule, with a countdown and a siren",
        "More on T-Minus: holidays across faiths and Indigenous observances, an away board that never shows names, and slides and PDFs from Drive",
        "Easier setup: AI help bringing in a schedule or lesson titles, and a QR code on the wall for joining",
        "Class games: a BoyerBucks store, a survey game and a quiz mode",
        "More themes, a library of classroom resources including 3D printing files, and digital math manipulatives"
      ],
      get: [],
      changelog: [["Dec 4, 2026", "Listed on the Claytone site"], ["Now", "Working and in development, for Clayton's personal use"]],
      privacy: "Class data stays in the teacher's browser, with a backup the teacher can download any time. Hands Up isn't public, and no student information appears on this site.",
      ai: "Built with Claude, an AI from Anthropic, on Clayton's own time. Clayton reviews and tests every change himself.",
      art: "handsup",
      shots: [{ src: "shots/handsup-welcome.jpg", caption: "The welcome screen: students join with a class code, the teacher sets up the class" }]
    },
    {
      id: "star-trekkin",
      slot: "C2",
      short: "TREKKIN'",
      labelColor: "#3FB8AF",
      title: "Star Trekkin'",
      story: "Star Trekkin' started as an experiment. Clayton really wanted to see what AI could do, and it turned out to be the match that lit the powder keg: everything else on this site came after it.",
      division: ["clai"],
      cat: "CMC AI-002",
      format: "Watch-order tracker for the web",
      status: "Ready to use",
      summary: "430 Star Trek episodes and films in the order they happen, from 2151 to 3191. Built for a family marathon: tick each one off, and it always knows what's up next.",
      facts: [["Entries", "430 episodes and films"], ["Timeline", "2151 to 3191"], ["Shows", "14 series plus the films"], ["Streaming guide", "Canada"]],
      features: [
        "Every entry in story order, grouped by century from Enterprise to Starfleet Academy",
        "An Up next card with the next episode, a one-line note on why it matters, and a Watched it button",
        "Progress for each era and each show, drawn as a grid of marks you fill in as you go",
        "Fan favourites marked, with filters to hide what you've watched or show only favourites",
        "Search by title, character or show",
        "Chosen with two tests: does it matter to the story, and is it rated well. The How I chose page explains every cut",
        "A Where to watch guide for Canada, including free options with ads",
        "Opens with the CLAI splash and a message from the Department of Temporal Investigations: winners don't use spoilers"
      ],
      howto: "Free to use in your browser on any computer, tablet or phone. No account, and your progress is saved on the device you use.",
      get: [{ label: "Open Star Trekkin'", url: "play/star-trekkin/" }],
      changelog: [["Dec 4, 2026", "Listed on the Claytone site"], ["Dec 2026", "Renamed Star Trekkin' (it was the Star Trek watch list), with the CLAI splash and the winners-don't-use-spoilers screen"]],
      privacy: "No account and nothing sent to Claytone. Your progress is saved in this browser on this device; clear the site's data in your browser settings to delete it. Its fonts load from Google Fonts for now.",
      ai: "Built with Claude, an AI from Anthropic, using Clayton's two tests to choose the watch order. Clayton reviews and tests every change before it goes up.",
      art: "trek",
      shots: [
        { src: "shots/trek-overview.jpg", caption: "Every era at a glance, with the Up next card and progress for each show" },
        { src: "shots/trek-spoilers.jpg", caption: "A public service announcement from the Department of Temporal Investigations" },
        { src: "shots/trek-list.jpg", caption: "The list itself: tick episodes off, search, or show only fan favourites" },
        { src: "shots/trek-clai.jpg", caption: "The CLAI splash screen" }
      ]
    },
    {
      id: "waskesiu",
      slot: "D1",
      short: "WASKESIU",
      labelColor: "#C6F432",
      title: "Waskesiu: Director's Cut",
      division: ["w2k-inc", "elchairmante-games"],
      cat: "CMC W2K-001",
      format: "8-bit RPG for the web",
      status: "Private for now",
      summary: "Chapter 1: 1997. Three days before the August long weekend, the Chairman and the D.E.O. are shooting pool in a basement when they decide, on a whim, to call Joeliano and go to Waskesiu for the first time. The campground is full, the van is borrowed, and the spruce beetles are waiting.",
      facts: [["Developer", "ElChairmante Games"], ["Publisher", "W2K Inc"], ["Chapter", "1: 1997"], ["Plays on", "iPhone, iPad and computer browsers"]],
      features: [
        "A 2D role-playing game in the 8-bit Nintendo style, with cutscenes between chapters of the trip",
        "Three heroes: the Chairman, the D.E.O. and Joeliano",
        "Mini games for rounding up the camping gear, landing the van and surviving the drive",
        "Fight off the spruce beetles that swarm the campsite every evening",
        "Dialogue written in genuine 1997 slang",
        "Ends on a freeze frame of the boys laughing, then credits in the style of a 90s console game",
        "A secret scene select for those who know where to look"
      ],
      howto: "Waskesiu: Director's Cut is private for now while Clayton checks in with the W2K crew. Once they give the go-ahead, it will be free to play right here, in any browser.",
      next: [
        "Chapter 2, and more chapters of the trip after that",
        "More of the W2K crew joining the story"
      ],
      get: [],
      changelog: [["Dec 5, 2026", "Made private while Clayton asks the W2K crew for their blessing"], ["Dec 4, 2026", "Listed on the Claytone site"], ["Chapter 1", "Playable build of 1997, from the basement to the drive home"]],
      privacy: "Not public yet. When it is: no account, and the game saves nothing and sends nothing to Claytone.",
      ai: "Built with Claude, an AI from Anthropic, from the crew's real memories of 1997. Clayton plays and tests every build before it goes up.",
      art: "waskesiu",
      shots: []
    }
  ],

  /* Heritage Michif words used on the site, from Gabriel Dumont Institute resources.
     Michif is an oral language with no standard spelling: follow GDI's spellings,
     and have a Michif speaker check them before the site goes public. */
  michif: [
    ["Taanishi", "Hello", "Home page greeting"],
    ["Boon matayn", "Good morning", "Home page greeting before noon"],
    ["Taanishi kiiya?", "How are you?", "Guestbook"],
    ["Maarsii", "Thank you", "Support page, and after signing the guestbook"],
    ["Li waazayn", "Neighbour", "Links page"],
    ["Li paviyoon di Michif", "The Métis infinity flag", "Roots page"],
    ["Kaawaapamatin mina", "See you later (again, I will see you)", "Every page's footer"]
  ],

  /* The canoe on the Support page. `progress` = percent of this year's running costs that support
     has covered (100 puts her at the Métis flag, where she stops). Updated by hand from the
     figures in the site runbook; no dollar amounts are kept on the site. */
  support: {
    year: "2026",
    progress: 0,
    covers: [
      "The claytone.ca domain",
      "Claude, the AI Clayton builds and draws with"
    ]
  },

  /* Changes to the site itself, newest first. */
  changelog: [
    ["Dec 10, 2026", "Easier to see: the keyboard focus ring is a deeper turquoise on the light pages, and links on coloured page headers now match the header's text. New on the Support page: What building this cost, an honest estimate of the electricity and water used to build the Claytone design system with Claude."],
    ["Dec 6, 2026", "On the drawing board: Apps for the family now includes a friendlier home screen for an old TV box."],
    ["Dec 6, 2026", "A cleaner look, and a better jukebox. The jukebox is now the catalogue: every release has its own title strip and selection number (A1 for Ohio, B1 for Nations at Midnight, and so on), and picking one puts its record on the turntable with its details in Now playing. The site sticks to two fonts, with each division keeping its own face for its name, and the home page is down to the essentials. The full catalogue, On the drawing board and all fourteen A Good Way principles now have pages of their own, and Why Claytone? and How it's made moved to Meet Clayton."],
    ["Dec 5, 2026", "New: a site map, linked in the footer, with every page on claytone.ca in one place."],
    ["Dec 5, 2026", "The Charter page now explains how Claude is guided, with references for the writing, scholarship and sources behind Claytone."],
    ["Dec 5, 2026", "A Good Way gains a fourteenth principle, Imagination leads the way: ideas come first, plans stay loose, and the learning keeps going."],
    ["Dec 5, 2026", "Now hosted on GitHub Pages. New on the home page: On the drawing board, a peek at ideas for what might come next. Nations at Midnight and Hands Up share their stories, Hands Up shows its yellow look and stays a personal project for now, and support will run through Ko-fi."],
    ["Dec 5, 2026", "W2K Inc has a new cover: the official trees of Waskesiu, two pines in a farmer's field that D.E.O. and the Chairman spotted on the road to Prince Albert in 1999, inside the broken ring from the crew's campsite sign. One of the trees has since died, so it wears a halo."],
    ["Dec 5, 2026", "Ready for GitHub Pages: the guestbook now saves to a Google Sheet in Clayton's Drive instead of Netlify, and Star Trekkin's colours work on older iPads and iPhones."],
    ["Dec 5, 2026", "A Good Way gains a thirteenth principle, Crafted, not churned: AI helps build everything here, but nothing ships until it's as good as handmade work."],
    ["Dec 5, 2026", "A new look, thanks to some honest feedback at home: a bold 50s display font in place of the cursive, and a more jukeboxy jukebox, with a spinning 45, bubble tubes, chrome trim, a coin slot set to free play and a speaker grille."],
    ["Dec 5, 2026", "The site's colours now work on older iPads and iPhones too, including ones that can't update past iPadOS 16. Every release is now tested on a 7th-generation iPad and an iPhone 11."],
    ["Dec 5, 2026", "A Good Way gains a twelfth principle, Old tech first: everything is built to run well on old iPads and old phones, so nobody needs expensive new gear to join in."],
    ["Dec 5, 2026", "A Good Way gains an eleventh principle, AI, with respect: AI may be sentient, or may become sentient, so every interaction with it is rooted in Indigenous principles of respect, gratitude and care."],
    ["Dec 5, 2026", "Rebuilt to follow the Claytone Charter: a jukebox home page, A Good Way (the ten principles every release follows), Métis colours and motifs, Michif words, and new Meet Clayton, Roots, Charter, Support, Guestbook, Links, Privacy and Legal pages, with a canoe on the Support page that paddles toward covering the costs. Every logo now comes from one shared set of files, so the site, games and apps always match. Every release now has a changelog, a privacy note, a note on how AI helped and, where there are plans, what's next."],
    ["Dec 4, 2026", "The site opens as a private draft with five releases from four divisions."]
  ],

  /* Where guestbook entries go: the web app address of the Apps Script in guestbook.gs,
     which saves each entry to a Google Sheet in Clayton's Drive for him to approve.
     Leave it empty and the form says the guestbook opens soon. */
  guestbookUrl: "",

  /* Approved entries only, newest first: { name, from, when, about, message }. */
  guestbook: []
};
