
/* BookConnect — Stage 3: authenticated real Supabase reservations. */
const SUPABASE_URL = "https://hnbyqcohznceoefmzzpl.supabase.co";

const SUPABASE_KEY = "sb_publishable_3uTZGoFy9Stvq711wkTXxg_JytjGLNA";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const translations = {
  bg: {
    catalogLead: "Избери книга и я резервирай онлайн — наличността се обновява от базата данни.",
    catalogAccountLink: "Резервирай с профил →",

    home: "Начало",
    accountTitle: "Профил",
    accountHelp: "Регистрирай се или влез, за да резервираш реални екземпляри от Supabase.",
    accountEmail: "Имейл", accountPassword: "Парола",
    signIn: "Вход", signUp: "Регистрация", signOut: "Изход",
    resendConfirmation: "Изпрати потвърждение отново", forgotPassword: "Забравена парола?", newPasswordLabel:"Нова парола (поне 6 символа)",changePassword:"Запази новата парола",
    signedOut: "Влез, за да резервираш книга.",
    confirmEmail: "Провери имейла си за потвърждение на регистрацията.",
    signedInAs: "Влязъл потребител: ",
    authError: "Грешка при вход или регистрация: ",
    reservationError: "Резервацията не беше извършена: ",
    cancelError: "Неуспешен отказ: ",
    reservationLogin: "За резервация първо влез в профила си.",
    catalog: "Каталог",
    librarianNav: "Библиотекар",
    myBooks: "Моите книги",
    howNav: "Как работи",
    aboutNav: "За библиотеката",
    heroEyebrow: "Училищна дигитална библиотека",
    welcome: "Книги, които свързват.",
    personalNav: "Моята библиотека",
    heroText: "Откривай, резервирай и чети книги от нашата училищна библиотека — навсякъде и по всяко време.",
    searchPlaceholder: "Търси книга по заглавие, автор или тема...",
    search: "Търси",
    browse: "Разгледай каталога",
    browseDesc: "Открий интересни книги",
    reserve: "Резервирай книга",
    reserveDesc: "Запази книга онлайн",
    borrow: "Заеми книга",
    borrowDesc: "Вземи книга от библиотеката",
    stats: "Моите книги",
    statsDesc: "Проследи резервациите си",
    newBooks: "Книги, с които да започнеш",
    filterPlaceholder: "Търси по заглавие или автор...",
    allGenres: "Всички жанрове",
    classic: "Класика",
    children: "Детска литература",
    fantasy: "Фентъзи",
    modern: "Съвременна",
    allBooks: "Всички книги",
    availableOnly: "Само налични",
    noResults: "Няма намерени книги.",
    details: "Виж детайли",
    available: "Налична",
    unavailable: "Няма свободни екземпляри",
    copies: "бр.",
    author: "Автор",
    genre: "Жанр",
    howTitle: "Как работи BookConnect?",
    step1: "1. Намери книга",
    step1Desc: "Потърси по заглавие, автор или тема.",
    step2: "2. Резервирай",
    step2Desc: "Запази избраната книга онлайн.",
    step3: "3. Заеми",
    step3Desc: "Вземи книгата от библиотекаря.",
    step4: "4. Върни",
    step4Desc: "Върни книгата в определения срок.",
    step5: "5. Добави в любими",
    step5Desc: "Запази любимите си книги в личната си библиотека, за да ги намираш лесно по всяко време.",
    myReservations: "Моите резервации",
    demoNote: "Реални резервации в Supabase за влезлия потребител.",
    noReservations: "Все още нямаш резервации.",
    cancel: "Откажи",
    removeHistory: "Изтрий от историята",
    removedHistory: "Записът е изтрит от историята.",
    deleteError: "Изтриването е неуспешно: ",
    cancelledStatus: "Отказана",
    reserved: "Резервирана",
    alreadyReserved: "Вече си резервирал тази книга.",
    reservationSuccess: "Книгата е резервирана успешно в Supabase.",
    reservationCancelled: "Резервацията е отменена.",
    noCopies: "Няма свободни екземпляри за резервация.",
    aboutTitle: "За нашата библиотека",
    aboutText: "BookConnect е уеб система за управление на училищната библиотека. Учениците могат да откриват и резервират книги, а библиотекарят организира заеманията и връщанията.",
    explore: "Разгледай книгите",
    footerDesc: "Училищна библиотека"
  },

  en: {
    catalogLead: "Choose a book and reserve it online — availability updates from the database.",
    catalogAccountLink: "Reserve with an account →",

    home: "Home",
    accountTitle: "Account",
    accountHelp: "Sign up or sign in to reserve real copies in Supabase.",
    accountEmail: "Email", accountPassword: "Password",
    signIn: "Sign in", signUp: "Sign up", signOut: "Sign out",
    resendConfirmation: "Resend confirmation", forgotPassword: "Forgot password?", newPasswordLabel:"New password (at least 6 characters)",changePassword:"Save new password",
    signedOut: "Sign in to reserve a book.",
    confirmEmail: "Check your email to confirm registration.",
    signedInAs: "Signed in as: ",
    authError: "Sign-in or registration error: ",
    reservationError: "Could not reserve: ",
    cancelError: "Could not cancel: ",
    reservationLogin: "Sign in to reserve a book.",
    catalog: "Catalog",
    librarianNav: "Librarian",
    myBooks: "My books",
    howNav: "How it works",
    aboutNav: "About the library",
    heroEyebrow: "School digital library",
    welcome: "Books that bring us together.",
    personalNav: "My library",
    heroText: "Discover, reserve and read books from our school library — wherever you are.",
    searchPlaceholder: "Search by title, author or topic...",
    search: "Search",
    browse: "Browse catalog",
    browseDesc: "Discover interesting books",
    reserve: "Reserve a book",
    reserveDesc: "Reserve a book online",
    borrow: "Borrow a book",
    borrowDesc: "Collect a book from the library",
    stats: "My books",
    statsDesc: "Track your reservations",
    newBooks: "Books to begin with",
    filterPlaceholder: "Search by title or author...",
    allGenres: "All genres",
    classic: "Classic",
    children: "Children's literature",
    fantasy: "Fantasy",
    modern: "Modern",
    allBooks: "All books",
    availableOnly: "Available only",
    noResults: "No books found.",
    details: "View details",
    available: "Available",
    unavailable: "No available copies",
    copies: "copies",
    author: "Author",
    genre: "Genre",
    howTitle: "How does BookConnect work?",
    step1: "1. Find a book",
    step1Desc: "Search by title, author or topic.",
    step2: "2. Reserve",
    step2Desc: "Reserve your chosen book online.",
    step3: "3. Borrow",
    step3Desc: "Collect the book from the librarian.",
    step4: "4. Return",
    step4Desc: "Return the book before its due date.",
    step5: "5. Add to favorites",
    step5Desc: "Save your favorite books in your personal library so you can find them anytime.",
    myReservations: "My reservations",
    demoNote: "Real Supabase reservations for the signed-in user.",
    noReservations: "You have no reservations yet.",
    cancel: "Cancel",
    removeHistory: "Remove from history",
    removedHistory: "Record removed from history.",
    deleteError: "Deletion failed: ",
    cancelledStatus: "Cancelled",
    reserved: "Reserved",
    alreadyReserved: "You have already reserved this book.",
    reservationSuccess: "Book reserved successfully in Supabase.",
    reservationCancelled: "Reservation cancelled.",
    noCopies: "No copies are available for reservation.",
    aboutTitle: "About our library",
    aboutText: "BookConnect is a web application for managing a school library. Students can find and reserve books, while librarians manage loans and returns.",
    explore: "Explore books",
    footerDesc: "School library"
  }
};

function t(key) {
  return translations[language]?.[key] || key;
}

// Source of truth: public.books joined with genres and copies in Supabase.
const books = [];

let language = "bg";
let selectedBookId = null;
let reservations = []; // {id, book_id, copy_id, status}
let currentUser = null;
let pendingReservation = false;
function remainingCopies(book) {
  // Supabase copy status is authoritative, not localStorage.
  return Math.max(0, book.copies);
}
function hasReservation(bookId) {
  return reservations.some(item => item.book_id === bookId && ["active","borrowed"].includes(item.status));
}
async function loadReservations() {
  if (!currentUser) { reservations = []; renderReservations(); renderBooks(); return; }
  const userId=currentUser.id;
  const query=fields=>db.from("reservations").select(fields)
    .eq("user_id",userId).order("created_at",{ascending:false});
  let {data,error}=await query("id,book_id,copy_id,status,created_at,due_at");
  if(error?.code==="42703")({data,error}=await query("id,book_id,copy_id,status,created_at"));
  if(currentUser?.id!==userId)return;
  if (error) { console.error(error); showNotice(t("reservationError")+error.message); return; }
  reservations = data || [];
  renderReservations(); renderBooks();
}
function updateAccount() {
  const avatar = document.getElementById("profileAvatar");
  if (avatar) {
    if (!avatar.dataset.guestIcon) avatar.dataset.guestIcon = avatar.innerHTML;
    if (currentUser) {
      const name = String(currentUser.user_metadata?.full_name || currentUser.email || "U").trim();
      avatar.textContent = Array.from(name)[0]?.toUpperCase() || "U";
    } else avatar.innerHTML = avatar.dataset.guestIcon;
  }
  document.getElementById("accountForm").hidden = Boolean(currentUser);
  document.getElementById("signOutBtn").hidden = !currentUser;
  document.getElementById("accountStatus").textContent =
    currentUser ? t("signedInAs") + (currentUser.email || currentUser.id) : t("signedOut");
  renderBooks();
}
// LANGUAGE SWITCHING

function setLanguage(lang) {
  language = lang === "en" ? "en" : "bg";
  lang = language;
  try { localStorage.setItem("bookconnect.language", lang); } catch (_) { /* Storage may be disabled. */ }
  document.documentElement.lang = lang;
  const currentLanguage = document.getElementById("currentLanguage");
  if (currentLanguage) currentLanguage.textContent = lang.toUpperCase();
  window.bookConnectTheme?.updateButton?.();

  document.querySelectorAll("[data-i18n]").forEach(element => {
    element.textContent = t(element.dataset.i18n);
  });

  document.querySelectorAll("[data-placeholder]").forEach(element => {
    element.placeholder = t(element.dataset.placeholder);
  });

  document.getElementById("bgBtn")
    .classList.toggle("active", lang === "bg");

  document.getElementById("enBtn")
    .classList.toggle("active", lang === "en");

  renderBooks();
  renderReservations();
  updateAccount();
  if(authFeedbackKey)showAuthFeedback(authFeedbackKey,authFeedbackDetail);

  if (selectedBookId !== null) {
    openBook(selectedBookId);
  }
}


async function loadBooksFromSupabase() {
  document.getElementById("noResults").textContent = language === "bg" ? "Зареждане на книгите..." : "Loading books...";
  document.getElementById("noResults").style.display = "block";
  const { data, error } = await db
    .from("books")
    .select(`
      *,
      genres(code),
      copies(status)
    `)
    .order("id");

  if (error) {
    console.error("Supabase error:", error);
    document.getElementById("noResults").textContent = language === "bg" ? "Неуспешно зареждане от базата данни." : "Database loading failed.";
    document.getElementById("noResults").style.display = "block";
    showNotice(language === "bg" ? "Грешка при зареждането на книгите от базата." : "Could not load books from the database.");
    return;
  }

  books.length = 0;
  document.getElementById("noResults").textContent = t("noResults");

  data.forEach(item => {
    books.push({
      id: item.id,
      title: {
        bg: item.title_bg,
        en: item.title_en
      },
      author: {
        bg: item.author_bg,
        en: item.author_en
      },
      genre: item.genres?.code || "classic",
      copies: (item.copies || []).filter(
        copy => copy.status === "available"
      ).length,
      cover: item.cover_url,
      description: {
        bg: item.description_bg,
        en: item.description_en
      }
    });
  });

  renderBooks();
  renderReservations();
}


// Generate a legible cover for missing or unavailable external images.
function fallbackCover(book) {
  const palette = ["#1c3b61", "#80502e", "#365d4d", "#713b55", "#624a8c", "#945c31"];
  const shade = palette[Math.abs(Number(book.id) || 0) % palette.length];
  const title = String(book.title?.bg || book.title?.en || "Book");
  const words = title.trim().split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > 17 && line) {
      lines.push(line);
      line = word;
    } else {
      line = (line + " " + word).trim();
    }
  }
  if (line) lines.push(line);
  const escapeXml = value => String(value).replace(/[&<>"']/g, char =>
    ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[char]));
  const maxLines = lines;
  const fontSize = Math.min(27, 250 / Math.max(1, ...maxLines.map(value => value.length)) * 1.55, 230 / Math.max(1, maxLines.length));
  const lineHeight = fontSize * 1.4;
  const text = maxLines.map((value, i) =>
    '<text x="150" y="' + (210 - (maxLines.length - 1) * lineHeight / 2 + i * lineHeight) +
    '" font-size="' + fontSize + '" font-family="Arial,sans-serif" font-weight="bold" text-anchor="middle" fill="#ffffff">' +
    escapeXml(value) + '</text>').join("");
  const motifs = [
    '<path d="M45 140L110 65L165 140L210 90L255 140Z" fill="#ffffff" opacity=".35"/><circle cx="215" cy="65" r="23" fill="#f4d49a"/>',
    '<path d="M150 45L164 80L202 83L173 107L182 145L150 124L118 145L127 107L98 83L136 80Z" fill="#f4d49a"/>',
    '<path d="M150 145V55M150 100Q70 100 75 50Q145 45 150 100M150 120Q230 120 225 70Q155 65 150 120" stroke="#f4d49a" stroke-width="5" fill="none"/>',
    '<circle cx="150" cy="95" r="48" fill="none" stroke="#f4d49a" stroke-width="3"/><path d="M150 48L165 95L150 142L135 95Z" fill="#f4d49a"/>'
  ];
  const hash = Array.from(title).reduce((n,c)=>(n+c.codePointAt(0))%4,0);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420">' +
    '<rect width="300" height="420" rx="12" fill="' + shade + '"/>' +
    '<rect x="22" y="22" width="256" height="376" rx="5" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="2"/>' +
    motifs[hash] + text + '<text x="150" y="364" font-family="Arial,sans-serif" font-size="14" letter-spacing="2" text-anchor="middle" fill="#f0e6d7">BOOKCONNECT</text></svg>';
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function setCover(image, book) {
  const fallback = fallbackCover(book);
  const known = [
    [/^the hobbit$/i, "9780547928227"],
    [/^the little prince$/i, "9780156012195"],
    [/^harry potter and the philosopher.s stone$/i, "9780747532699"],
    [/^harry potter and the sorcerer.s stone$/i, "9780590353427"]
  ];
  const match = known.find(([pattern]) => pattern.test(String(book.title?.en || "").trim()));
  let source = null;
  try {
    const url = new URL(book.cover || "", location.href);
    if (book.cover && url.protocol === "https:" && !/placeholder|placehold\.co|dummyimage|picsum/i.test(url.hostname)) source = url.href;
  } catch {}
  if (!source && match) source = "https://covers.openlibrary.org/b/isbn/" + match[1] + "-L.jpg?default=false";
  image.onerror = () => { image.onerror = null; image.src = fallback; };
  const title = String(book.title?.bg || "").trim().toLocaleLowerCase("bg-BG");
  const artwork = {
  "1984": "BookConnect-new-covers-part1/1984.jpg",
  "под игото": "Под игото_ Залез над България-1.png",
  "бай ганьо": "Бай Ганьо на гарата-6.png",
  "малкият принц": "Малкият принц под звездите.png",
  "хари потър и философският камък": "Магическа нощ над Хогуортс.png",
  "хобит": "Златният дом на хобита-7.png",
  "граф монте кристо": "BookConnect-new-covers-part1/graf-monte-kristo.jpg",
  "алхимикът": "BookConnect-new-covers-part2/alchemist.jpg",
  "цветя за алджърнън": "BookConnect-new-covers-part2/flowers-for-algernon.jpg",
  "пипи дългото чорапче": "BookConnect-new-covers-part2/pippi-longstocking.jpg",
  "ян бибиян": "BookConnect-new-covers-part2/yan-bibiyan.jpg",
  "алиса в страната на чудесата": "BookConnect-new-covers-part3/alice.jpg",
  "престъпление и наказание": "BookConnect-new-covers-part3/crime-and-punishment.jpg",
  "дон кихот": "BookConnect-new-covers-part3/don-quixote.jpg",
  "андрешко": "BookConnect-new-covers-part4/andreshko.jpg",
  "чичовци": "BookConnect-new-covers-part4/chichovtsi.jpg",
  "магьосникът от землемория": "BookConnect-new-covers-part4/earthsea.jpg",
  "гераците": "BookConnect-new-covers-part4/geratsite.jpg",
  "гордост и предразсъдъци": "BookConnect-new-covers-part4/pride-and-prejudice.jpg",
  "фермата на животните": "BookConnect-new-covers-part5/fermata-na-zhivotnite.jpg",
  "крадецът на книги": "BookConnect-new-covers-part5/kradetsat-na-knigi.jpg",
  "мери попинз": "BookConnect-new-covers-part5/meri-popinz.jpg",
  "повелителят на мухите": "BookConnect-new-covers-part5/povelitelyat-na-muhite.jpg",
  "железният светилник": "BookConnect-new-covers-part5/zhelezniyat-svetilnik.jpg",
  "ерагон": "BookConnect-new-covers-part6/eragon.jpg",
  "мечо пух": "BookConnect-new-covers-part6/mecho-puh.jpg",
  "моби дик": "BookConnect-new-covers-part6/mobi-dik.jpg",
  "немили-недраги": "BookConnect-new-covers-part6/nemili-nedragi.jpg",
  "приказки": "BookConnect-new-covers-part6/prikazki.jpg",
  "да убиеш присмехулник": "BookConnect-new-covers-part6/to-kill-a-mockingbird.jpg",
  "тютюн": "BookConnect-new-covers-part6/tyutyun.jpg",
  "емил от льонеберя": "BookConnect-new-covers-part7/emil.jpg",
  "игра на тронове": "BookConnect-new-covers-part7/game-of-thrones.jpg",
  "лъвът, вещицата и дрешникът": "BookConnect-new-covers-part7/narnia.jpg",
  "приключенията на том сойер": "BookConnect-new-covers-part7/tom-sawyer.jpg",
  "задругата на пръстена": "Задругата на пръстена под планините.png",
  "немили – недраги": "BookConnect-new-covers-part6/nemili-nedragi.jpg"
};
  if (Object.hasOwn(artwork,title)) {
    image.onerror = () => { image.onerror = () => { image.onerror=null; image.src=fallback; }; image.src=source||fallback; };
    image.src=artwork[title];
  } else image.src = source || fallback;
}

// BOOK CATALOG

function normalizeSearch(value) {
  return String(value ?? "").normalize("NFC").toLocaleLowerCase("bg-BG").trim().replace(/\s+/g," ");
}

function rankCatalog(items, query) {
  const q = normalizeSearch(query);
  if (!q) return items;
  const terms = q.split(" ");
  return items.map((book, index) => {
    const titles = [book.title.bg, book.title.en].map(normalizeSearch);
    const authors = [book.author.bg, book.author.en].map(normalizeSearch);
    const genres = [translations.bg[book.genre], translations.en[book.genre]].map(normalizeSearch);
    let score = titles.includes(q) ? 100 : 0;
    for (const term of terms) {
      if (titles.some(v => v.startsWith(term))) score += 50;
      else if (titles.some(v => v.includes(term))) score += 30;
      else if (authors.some(v => v.includes(term))) score += 20;
      else if (genres.some(v => v.includes(term))) score += 10;
      else return {book, index, score: -1};
    }
    return {book, index, score};
  }).filter(item => item.score >= 0)
    .sort((a,b) => b.score-a.score || Number(remainingCopies(b.book)>0)-Number(remainingCopies(a.book)>0) || a.index-b.index)
    .map(item => item.book);
}

function renderBooks() {
  const query = document.getElementById("catalogSearch").value;
  const genre = document.getElementById("genreFilter").value;
  const availability = document.getElementById("availabilityFilter").value;
  const filtered = rankCatalog(books.filter(book =>
    (genre === "all" || book.genre === genre) &&
    (availability === "all" || remainingCopies(book) > 0)
  ), query);

  if (!query.trim() && genre === "all" && availability === "all") {
    const featured = ["под игото","бай ганьо","малкият принц","хари потър и философският камък","хобит"];
    const position = book => { const i = featured.indexOf(String(book.title?.bg || "").trim().toLocaleLowerCase("bg-BG")); return i < 0 ? featured.length : i; };
    filtered.sort((a,b) => position(a)-position(b));
  }
  const grid = document.getElementById("bookGrid");
  grid.innerHTML = "";

  filtered.forEach(book => {
    const card = document.createElement("article");
    card.className = "book-card";

    const image = document.createElement("img");
    image.className = "book-cover";
    setCover(image, book);
    image.alt = book.title[language];
    image.loading = "lazy";

    const title = document.createElement("h3");
    title.textContent = book.title[language];

    const author = document.createElement("div");
    author.className = "author";
    author.textContent = book.author[language];

    const genreTag = document.createElement("div");
    const genreInner = document.createElement("span");
    genreInner.className = "tag";
    genreInner.textContent = t(book.genre);
    genreTag.appendChild(genreInner);

    const count = document.createElement("div");
    const remaining = remainingCopies(book);

    count.className = remaining > 0 ? "available" : "unavailable";

    count.textContent = remaining > 0
      ? "● " + t("available") + " (" + remaining + " " + t("copies") + ")"
      : "● " + t("unavailable");

    const button = document.createElement("button");
    button.className = "btn";
    button.textContent = t("details");

    button.addEventListener("click", () => openBook(book.id));

    card.append(image, title, author, genreTag, count, button);
    if (typeof favoriteButton === "function") card.append(favoriteButton(book));
    grid.appendChild(card);
  });

  document.getElementById("noResults").style.display =
    filtered.length ? "none" : "block";
  if (typeof renderPersonalLibrary === "function") { renderPersonalLibrary(); updateSearchSuggestions(); }
}

// BOOK DETAILS MODAL

function openBook(id) {
  const book = books.find(book => book.id === id);
  if (!book) return;

  if (typeof personalLibrary !== "undefined" && selectedBookId !== id) personalLibrary.visit(book);
  selectedBookId = id;

  document.getElementById("modalTitle").textContent =
    book.title[language];

  setCover(document.getElementById("modalCover"), book);

  document.getElementById("modalCover").alt =
    book.title[language];

  document.getElementById("modalAuthor").textContent =
    t("author") + ": " + book.author[language];

  document.getElementById("modalGenre").textContent =
    t("genre") + ": " + t(book.genre);

  document.getElementById("modalDescription").textContent =
    book.description[language];

  const remaining = remainingCopies(book);

  document.getElementById("modalAvailable").textContent =
    remaining > 0
      ? t("available") + ": " + remaining + " " + t("copies")
      : t("unavailable");

  const button = document.getElementById("reserveBtn");
  const alreadyReserved = hasReservation(id);

  button.textContent = alreadyReserved ? t("reserved") : t("reserve");
  button.disabled = pendingReservation || alreadyReserved || remaining === 0;
  button.style.opacity = button.disabled ? ".5" : "1";

  if (typeof renderPersonalDetails === "function") { renderPersonalDetails(book); renderPersonalLibrary(); }
  document.getElementById("bookModal").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  document.getElementById("bookModal").classList.remove("open");
  document.body.style.overflow = "";
  selectedBookId = null;
}

function closeOnBackdrop(event) {
  if (event.target.id === "bookModal") {
    closeModal();
  }
}

// STAGE 3: REAL TRANSACTIONAL RESERVATIONS
async function reserveSelected() {
  if (selectedBookId === null || pendingReservation) return;
  if (!currentUser) {
    closeModal();
    document.getElementById("account").scrollIntoView({behavior:"smooth"});
    showNotice(t("reservationLogin"));
    return;
  }
  const bookId=selectedBookId;
  if (hasReservation(bookId)) { showNotice(t("alreadyReserved")); return; }
  pendingReservation=true;
  document.getElementById("reserveBtn").disabled=true;
  try {
    const {error}=await db.rpc("reserve_book",{p_book_id:bookId});
    if (error) throw error;
    closeModal();
    document.getElementById("myBooks").style.display="block";
    await Promise.all([loadBooksFromSupabase(),loadReservations()]);
    showNotice(t("reservationSuccess"));
  } catch (error) {
    console.error(error);
    showNotice(t("reservationError")+error.message);
  } finally { pendingReservation=false; if(selectedBookId!==null)openBook(selectedBookId); }
}
async function deleteCancelledReservation(reservationId) {
  if (!currentUser) return;
  const {data,error}=await db.from("reservations").delete()
    .eq("id",reservationId).eq("status","cancelled").select("id");
  if (error || !data?.length) {
    showNotice(t("deleteError")+(error?.message||"Permission denied"));
    return;
  }
  await loadReservations();
  showNotice(t("removedHistory"));
}
async function cancelReservation(reservationId) {
  if (!currentUser) return;
  const {error}=await db.rpc("cancel_my_reservation",{p_reservation_id:reservationId});
  if(error) {console.error(error);showNotice(t("cancelError")+error.message);return;}
  await Promise.all([loadBooksFromSupabase(),loadReservations()]);
  showNotice(t("reservationCancelled"));
}
function renderReservations() {
  const container=document.getElementById("reservationList");
  container.replaceChildren();
  if (!reservations.length) {
    const p=document.createElement("p");p.className="empty";p.textContent=t("noReservations");
    container.appendChild(p);return;
  }
  for (const reservation of reservations) {
    const book=books.find(item=>item.id===reservation.book_id);
    const row=document.createElement("div");row.className="my-item";
    const info=document.createElement("div");
    const title=document.createElement("strong");
    title.textContent=book ? book.title[language] : "#"+reservation.book_id;
    const status=document.createElement("p");
    const active=reservation.status==="active";
    const state=reservation.status;
    const loanLabels=language==="en"?{borrowed:"On loan",returned:"Returned",due:"Due",overdue:"Overdue"}:{borrowed:"Заета",returned:"Върната",due:"Срок",overdue:"Просрочена"};
    const overdue=state==="borrowed"&&reservation.due_at&&new Date(reservation.due_at).getTime()<Date.now();
    status.textContent=(active?t("reserved"):state==="cancelled"?t("cancelledStatus"):loanLabels[state]||state)+" · #"+reservation.id;
    if(state==="borrowed"&&reservation.due_at)status.textContent+=" · "+loanLabels.due+": "+new Date(reservation.due_at).toLocaleString(language==="en"?"en-GB":"bg-BG")+(overdue?" · "+loanLabels.overdue:"");
    info.append(title,status);row.append(info);
    if(active||state==="cancelled"){
      const button=document.createElement("button");
      button.className="btn btn-outline";
      button.textContent=t(active?"cancel":"removeHistory");
      button.addEventListener("click",()=>active?cancelReservation(reservation.id):deleteCancelledReservation(reservation.id));
      row.append(button);
    }
    container.append(row);
  }
}
function showMyBooks() {
  document.getElementById("myBooks").style.display="block";
  renderReservations();
}

// NOTIFICATIONS

let noticeTimeout;

function showNotice(message) {
  const element = document.getElementById("notice");

  element.textContent = message;
  element.style.display = "block";

  clearTimeout(noticeTimeout);

  noticeTimeout = setTimeout(() => {
    element.style.display = "none";
  }, 3500);
}

// EVENTS

document.getElementById("catalogSearch")
  .addEventListener("input", renderBooks);

document.getElementById("genreFilter")
  .addEventListener("change", renderBooks);

document.getElementById("availabilityFilter")
  .addEventListener("change", renderBooks);



document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeModal();
  }
});

// ACCOUNT AUTHENTICATION — public registration creates normal users only.
// Email confirmation is controlled by Supabase Auth, not by the browser.
const authMessages={
  bg:{
    signedUp:"Регистрацията е успешна. Вече си влязъл в профила си.",
    verify:"Регистрацията е приета. Провери имейла си (включително Спам) и натисни линка за потвърждение, преди да влезеш.",
    incorrect:"Невалиден имейл или парола. Ако имаш нов профил, първо потвърди имейла си.",
    unconfirmed:"Имейлът все още не е потвърден. Отвори писмото за регистрация или използвай „Изпрати потвърждение отново“.",
    rate:"Твърде много опити. Опитай отново малко по-късно.",
    generic:"Възникна грешка при удостоверяването: ",
    resent:"Ако адресът има непотвърдена регистрация, ще получиш ново писмо. Провери и папката Спам.",
    reset:"Ако има профил с този адрес, ще получиш инструкции за смяна на паролата.",
    emailRequired:"Въведи валиден имейл адрес.",
    passwordRequired:"Въведи парола от поне 6 символа.",
    loginOK:"Входът е успешен.",
    passwordChanged:"Паролата е променена. Вече можеш да използваш новата парола."
  },
  en:{
    signedUp:"Registration succeeded. You are now signed in.",
    verify:"Registration received. Check your email (including spam) and follow the confirmation link before signing in.",
    incorrect:"Invalid email or password. If this account is new, confirm your email first.",
    unconfirmed:"Email not confirmed. Open your signup email or use Resend confirmation.",
    rate:"Too many attempts. Please try again later.",
    generic:"Authentication error: ",
    resent:"If there is an unconfirmed registration for this address, a confirmation email will be sent. Check spam too.",
    reset:"If this address has an account, password reset instructions will be sent.",
    emailRequired:"Enter a valid email address.",
    passwordRequired:"Enter a password of at least 6 characters.",
    loginOK:"Signed in successfully.",
    passwordChanged:"Password updated. You can now sign in with your new password."
  }
};
let authFeedbackKey=null,authFeedbackDetail="";
function showAuthFeedback(key,detail=""){
  authFeedbackKey=key;authFeedbackDetail=detail;
  const box=document.getElementById("authHelpStatus");
  if(box)box.textContent=(authMessages[language]?.[key]||authMessages.bg[key]||"")+detail;
}
function authErrorFeedback(error){
  const code=String(error?.code||"").toLowerCase();
  const message=String(error?.message||"");
  if(code==="email_not_confirmed"||/email not confirmed/i.test(message))return showAuthFeedback("unconfirmed");
  if(code==="invalid_credentials"||/invalid login credentials/i.test(message))return showAuthFeedback("incorrect");
  if(code.includes("rate_limit")||/rate limit|too many requests/i.test(message))return showAuthFeedback("rate");
  showAuthFeedback("generic",message);
}
const accountForm=document.getElementById("accountForm");
const accountEmail=document.getElementById("accountEmail");
const accountPassword=document.getElementById("accountPassword");
const loginButton=document.getElementById("signInBtn");
const signupButton=document.getElementById("signUpBtn");
const resendButton=document.getElementById("resendConfirmationBtn");
const resetButton=document.getElementById("resetPasswordBtn");
let authBusy=false;
async function withAuthBusy(fn){
  if(authBusy)return;
  authBusy=true;
  for(const button of [loginButton,signupButton,resendButton,resetButton])if(button)button.disabled=true;
  try{await fn();}catch(error){authErrorFeedback(error);}
  finally{
    authBusy=false;
    for(const button of [loginButton,signupButton,resendButton,resetButton])if(button)button.disabled=false;
  }
}
function enteredEmail(){
  const email=accountEmail.value.trim().toLowerCase();
  if(!email||!accountEmail.checkValidity()){showAuthFeedback("emailRequired");return null;}
  return email;
}
accountForm.addEventListener("submit",async event=>{
  event.preventDefault();
  if(!accountForm.reportValidity())return;
  await withAuthBusy(async()=>{
    const email=enteredEmail();if(!email)return;
    const {data,error}=await db.auth.signInWithPassword({email,password:accountPassword.value});
    accountPassword.value="";
    if(error){authErrorFeedback(error);return;}
    currentUser=data.user;updateAccount();
    showAuthFeedback("loginOK");
  });
});
signupButton.addEventListener("click",async()=>{
  if(!accountForm.reportValidity())return;
  await withAuthBusy(async()=>{
    const email=enteredEmail();if(!email)return;
    const {data,error}=await db.auth.signUp({
      email,password:accountPassword.value,
      options:{emailRedirectTo:window.location.origin+window.location.pathname}
    });
    accountPassword.value="";
    if(error){authErrorFeedback(error);return;}
    showAuthFeedback(data.session?"signedUp":"verify");
  });
});
resendButton?.addEventListener("click",async()=>{
  const email=enteredEmail();if(!email)return;
  await withAuthBusy(async()=>{
    const {error}=await db.auth.resend({
      type:"signup",email,
      options:{emailRedirectTo:window.location.origin+window.location.pathname}
    });
    if(error){authErrorFeedback(error);return;}
    showAuthFeedback("resent");
  });
});
resetButton?.addEventListener("click",async()=>{
  const email=enteredEmail();if(!email)return;
  await withAuthBusy(async()=>{
    const {error}=await db.auth.resetPasswordForEmail(email,{
      redirectTo:window.location.origin+window.location.pathname
    });
    if(error){authErrorFeedback(error);return;}
    showAuthFeedback("reset");
  });
});
document.getElementById("newPasswordForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const form=document.getElementById("newPasswordForm");
  if(!form.reportValidity())return;
  const password=document.getElementById("newPasswordValue").value;
  const {error}=await db.auth.updateUser({password});
  document.getElementById("newPasswordValue").value="";
  if(error){authErrorFeedback(error);return;}
  form.hidden=true;
  showAuthFeedback("passwordChanged");
});
document.getElementById("signOutBtn").addEventListener("click",async ()=>{
  const {error}=await db.auth.signOut();
  if(error)authErrorFeedback(error);
  else showAuthFeedback(null);
});
db.auth.onAuthStateChange((event,session)=>{
  if(event==="PASSWORD_RECOVERY"){
    document.getElementById("newPasswordForm").hidden=false;
    document.getElementById("account").scrollIntoView({block:"start"});
  }
  currentUser=session?.user||null;
  updateAccount();
  // Defer database calls outside the auth callback.
  setTimeout(()=>{loadReservations();loadBooksFromSupabase();personalLibrary.syncFavorites();},0);
});
let savedLanguage = "bg";
try { savedLanguage = localStorage.getItem("bookconnect.language") === "en" ? "en" : "bg"; } catch (_) { /* Use default. */ }
setLanguage(savedLanguage);
loadBooksFromSupabase();
db.auth.getUser().then(({data,error})=>{
  currentUser=error?null:data.user;
  updateAccount();
  loadReservations();
  personalLibrary.syncFavorites();
});

