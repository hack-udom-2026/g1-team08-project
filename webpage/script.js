const menuToggle = document.getElementById("menu-toggle");
const navList = document.getElementById("nav-list");
const yearElement = document.getElementById("year");

function closeMenu() {
  navList.classList.remove("open");
  menuToggle.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
  const isOpen = navList.classList.toggle("open");
  menuToggle.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
});

navList.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

yearElement.textContent = String(new Date().getFullYear());

const animalCategories = [
  { key: "all", label: "ทั้งหมด" },
  { key: "mammals", label: "สัตว์เลี้ยงลูกด้วยนม" },
  { key: "birds", label: "สัตว์ปีก" },
  { key: "reptiles", label: "สัตว์เลื้อยคลาน" },
  { key: "amphibians", label: "สัตว์สะเทินน้ำสะเทินบก" },
  { key: "aquatic", label: "สัตว์น้ำ" },
  { key: "invertebrates", label: "สัตว์ไม่มีกระดูกสันหลัง" },
  { key: "prehistoric", label: "สัตว์ดึกดำบรรพ์และสัตว์สูญพันธุ์" },
];


let animals = [];

const animalToolbar = document.getElementById("animal-toolbar");
const searchInput = document.getElementById("animal-search");
const countElement = document.getElementById("animal-count");
const filterBar = document.getElementById("animal-filters");
const animalGrid = document.getElementById("animal-grid");
const animalDetail = document.getElementById("animal-detail");

let activeCategory = "all";

function categoryLabel(key) {
  const found = animalCategories.find((category) => category.key === key);
  return found ? found.label : "";
}

function filteredAnimals() {
  const term = searchInput.value.trim().toLowerCase();
  return animals.filter((animal) => {
    const inCategory = activeCategory === "all" || animal.category === activeCategory;
    const inSearch =
      term === "" ||
      animal.name.toLowerCase().includes(term) ||
      animal.en.toLowerCase().includes(term) ||
      animal.sci.toLowerCase().includes(term);
    return inCategory && inSearch;
  });
}

function setListVisible(visible) {
  animalToolbar.hidden = !visible;
  filterBar.hidden = !visible;
  animalGrid.hidden = !visible;
  animalDetail.hidden = visible;
}

function renderFilters() {
  filterBar.innerHTML = "";
  animalCategories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-button";
    button.classList.toggle("active", category.key === activeCategory);
    button.setAttribute("aria-pressed", category.key === activeCategory ? "true" : "false");
    button.textContent = category.label;
    button.addEventListener("click", () => {
      activeCategory = category.key;
      setListVisible(true);
      renderFilters();
      renderGrid();
    });
    filterBar.appendChild(button);
  });
}

function createAnimalCard(animal) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "animal-card";

  const icon = document.createElement("span");
  icon.className = "animal-icon";
  icon.textContent = animal.icon;
  card.appendChild(icon);

  const name = document.createElement("span");
  name.className = "animal-card-name";
  name.textContent = animal.name;
  card.appendChild(name);

  const english = document.createElement("span");
  english.className = "animal-card-en";
  english.textContent = animal.en;
  card.appendChild(english);

  const badge = document.createElement("span");
  badge.className = "animal-card-badge";
  badge.textContent = categoryLabel(animal.category);
  card.appendChild(badge);

  card.addEventListener("click", () => {
    showAnimalDetail(animal);
  });

  return card;
}

function renderGrid() {
  const list = filteredAnimals();
  animalGrid.innerHTML = "";
  list.forEach((animal) => {
    animalGrid.appendChild(createAnimalCard(animal));
  });
  if (list.length === 0) {
    const empty = document.createElement("p");
    empty.className = "animal-empty";
    empty.textContent = "ไม่พบสัตว์ที่ค้นหา ลองพิมพ์ชื่ออื่น หรือกดปุ่มหมวดหมู่อื่น";
    animalGrid.appendChild(empty);
  }
  countElement.textContent = "พบ " + list.length + " จาก " + animals.length + " ชนิด";
}

function buildDetailRow(label, value) {
  const row = document.createElement("div");
  const term = document.createElement("dt");
  term.textContent = label;
  const description = document.createElement("dd");
  description.textContent = value;
  row.appendChild(term);
  row.appendChild(description);
  return row;
}

function showAnimalDetail(animal) {
  animalDetail.innerHTML = "";

  const backButton = document.createElement("button");
  backButton.type = "button";
  backButton.className = "detail-back";
  backButton.textContent = "กลับไปหน้ารวมสัตว์";
  backButton.addEventListener("click", backToAllAnimals);

  const head = document.createElement("div");
  head.className = "detail-head";
  const icon = document.createElement("span");
  icon.className = "detail-icon";
  icon.textContent = animal.icon;
  const info = document.createElement("div");
  const title = document.createElement("h3");
  title.className = "detail-title";
  title.textContent = animal.name;
  const english = document.createElement("p");
  english.className = "detail-en";
  english.textContent = animal.en;
  const sci = document.createElement("p");
  sci.className = "detail-sci";
  sci.textContent = "ชื่อทางวิทยาศาสตร์: " + animal.sci;
  const badge = document.createElement("span");
  badge.className = "detail-badge";
  badge.textContent = categoryLabel(animal.category);
  info.appendChild(title);
  info.appendChild(english);
  info.appendChild(sci);
  info.appendChild(badge);
  head.appendChild(icon);
  head.appendChild(info);

  const list = document.createElement("dl");
  list.className = "detail-list";
  list.appendChild(buildDetailRow("ลักษณะเด่น", animal.traits));
  list.appendChild(buildDetailRow("ถิ่นที่อยู่อาศัย", animal.habitat));
  list.appendChild(buildDetailRow("อาหาร", animal.food));
  list.appendChild(buildDetailRow("วงจรชีวิตและการเจริญเติบโต", animal.lifecycle));
  list.appendChild(buildDetailRow("ข้อมูลวิวัฒนาการ", animal.evolution));

  animalDetail.appendChild(backButton);
  animalDetail.appendChild(head);
  animalDetail.appendChild(list);

  setListVisible(false);
  animalDetail.scrollIntoView({ behavior: "smooth" });
}

function backToAllAnimals() {
  setListVisible(true);
}

searchInput.addEventListener("input", () => {
  setListVisible(true);
  renderGrid();
});

async function loadAnimals() {
  const response = await fetch("/api/animols");
  if (!response.ok) {
    throw new Error("โหลดรายการสัตว์ไม่สำเร็จ");
  }
  animals = await response.json();
}

async function initAnimals() {
  try {
    await loadAnimals();
  } catch {
    const empty = document.createElement("p");
    empty.className = "animal-empty";
    empty.textContent = "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองรัน npm run dev แล้วรีเฟรชอีกครั้ง";
    animalGrid.appendChild(empty);
    return;
  }
  renderFilters();
  renderGrid();
}

initAnimals();

const evidences = [
  {
    id: "fossils",
    icon: "🦴",
    name: "ฟอสซิล",
    en: "Fossil Record",
    teaser: "ซากสิ่งมีชีวิตในชั้นหินที่เล่าลำดับเวลาของการเปลี่ยนแปลง",
    meaning: "ฟอสซิลคือซากหรือร่องรอยของสิ่งมีชีวิตในอดีตที่ถูกเก็บไว้ในชั้นหิน เช่น กระดูก ฟัน ใบไม้ เปลือกหอย หรือแม้แต่รอยเท้า บางชิ้นมีอายุนับร้อยล้านปี ทำให้เรารู้จักสิ่งมีชีวิตที่ไม่มีอยู่แล้วในปัจจุบัน",
    principle: "ชั้นหินที่อยู่ลึกกว่ามีอายุมากกว่าชั้นที่อยู่ตื้นกว่า นักวิทยาศาสตร์จึงเรียงลำดับฟอสซิลตามอายุได้ ถ้าฟอสซิลในชั้นหินแสดงรูปร่างเปลี่ยนไปทีละขั้นจากเก่าไปใหม่ ก็แปลว่าสิ่งมีชีวิตไม่ได้ปรากฏขึ้นพร้อมกันทั้งหมด แต่ค่อย ๆ เปลี่ยนแปลงสืบทอดกันมา",
    examples: [
      "ฟอสซิล Archaeopteryx อายุราว 150 ล้านปี มีทั้งขนนกแบบนกและฟันกับหางกระดูกยาวแบบไดโนเสาร์ เป็นขั้นกลางเชื่อมไดโนเสาร์กับนก",
      "ฟอสซิลม้าชุดยาว จาก Eohippus ขนาดเท่าสุนัขเล็กมีสี่นิ้ว ค่อย ๆ ใหญ่ขึ้นจนกลายเป็นม้ากีบเดียวในปัจจุบัน",
      "ฟอสซิล Ambulocetus หรือวาฬเดินได้ มีขาสี่ข้างเคลื่อนไหวได้ทั้งบกและน้ำ ยืนยันว่าบรรพบุรุษของวาฬอาศัยบนบก",
      "ฟอสซิล Triadobatrachus กบยุคแรกที่ยังมีหางและซี่โครงเหลืออยู่ แสดงก้าวกลางจากสัตว์สี่ขาโบราณสู่กบปัจจุบัน",
    ],
    compare: [
      { from: "🦖", to: "🐦", label: "ไดโนเสาร์เทอร์โพดกินเนื้อ → นกซึ่งเป็นทายาทที่ยังมีชีวิตถึงวันนี้" },
      { from: "🦣", to: "🐘", label: "แมมมอธยุคน้ำแข็ง → ช้างในปัจจุบันที่เป็นญาติสายตรง" },
      { from: "🐟", to: "🐸", label: "ปลาครีบเนื้อโบราณ → สัตว์สี่ขากลุ่มแรกที่ขึ้นอาศัยบนบก" },
    ],
  },
  {
    id: "comparative-anatomy",
    icon: "🦾",
    name: "กายวิภาคเปรียบเทียบ",
    en: "Comparative Anatomy",
    teaser: "โครงสร้างร่างกายของสัตว์ต่างชนิดที่มีแบบแผนร่วมกัน",
    meaning: "กายวิภาคเปรียบเทียบคือการนำโครงสร้างร่างกาย เช่น กระดูก อวัยวะ และระบบต่าง ๆ ของสัตว์หลายชนิดมาวางเทียบกัน เพื่อดูว่าเหมือนหรือต่างกันตรงไหน",
    principle: "อวัยวะที่โครงสร้างพื้นฐานเหมือนกันแม้ใช้งานต่างเรื่อง เรียกว่าอวัยวะเหมือน แสดงว่ามาจากบรรพบุรุษร่วม ส่วนอวัยวะที่เล็กลงหรือไม่ทำงานแล้ว เรียกว่าอวัยวะเศษเหลือ เป็นเครื่องเตือนว่าบรรพบุรุษเคยใช้อวัยวะนั้นจริง",
    examples: [
      "แขนหน้าของคน วาฬ ค้างคาว และจระเข้ มีกระดูกเรียงชุดเดียวกัน ทั้งที่ใช้จับ ว่าย บิน และวิ่งต่างกันโดยสิ้นเชิง",
      "เดือยข้างทวารของงูเหลือมและกระดูกเชิงกรานตีบของวาฬ คือเศษของขาหลังที่บอกว่าบรรพบุรุษของทั้งคู่เคยมีขา",
      "นิ้วโป้งจับไผ่ของแพนด้าเกิดจากกระดูกข้อมือยื่นออกมา ไม่ใช่นิ้วแท้ แสดงการดัดแปลงโครงสร้างเดิมให้ทำงานใหม่",
      "หน้าจานรวมเสียงของนกเค้าแมวบ้านกับนกฮูกตระกูลอื่นเกิดขึ้นแยกกันในสายวิวัฒนาการต่างหาก ทำหน้าที่เดียวกันโดยไม่ใช่ญาติใกล้",
    ],
    compare: [
      { from: "🦖", to: "🦅", label: "แขนหน้าไดโนเสาร์ → ปีกนกที่ใช้กระดูกชุดเดิมดัดแปลงมาบิน" },
      { from: "🐟", to: "🐋", label: "โครงครีบของปลาโบราณ → ครีบหน้าวาฬที่ยังมีกระดูกนิ้วซ่อนอยู่ข้างใน" },
      { from: "🦎", to: "🐍", label: "กิ้งก่าที่มีขาครบ → งูที่ขาหดหายไปเหลือเพียงเดือยข้างทวาร" },
    ],
  },
  {
    id: "embryology",
    icon: "🥚",
    name: "การพัฒนาของตัวอ่อน",
    en: "Embryology",
    teaser: "ตัวอ่อนช่วงแรกของสัตว์มีกระดูกสันหลังที่คล้ายกันผิดฝาผิดตา",
    meaning: "การพัฒนาของตัวอ่อนคือการศึกษาว่าสัตว์เติบโตจากไข่หรือตัวอ่อนกลายเป็นรูปร่างเต็มวัยอย่างไร โดยเปรียบเทียบตัวอ่อนของสัตว์มีกระดูกสันหลังหลายกลุ่ม",
    principle: "ตัวอ่อนของปลา กบ ไก่ และคน ช่วงแรกล้วนมีช่องเหงือกและหางเหมือนกัน ยิ่งคล้ายกันนานเท่าไร แสดงว่าบรรพบุรุษร่วมยิ่งใกล้ชิด เพราะวิวัฒนาการมักเพิ่มการเปลี่ยนแปลงท้ายช่วงของการพัฒนา ช่วงต้นจึงคงแบบเดิมจากบรรพบุรุษไว้",
    examples: [
      "ตัวอ่อนของปลา กบ เต่า ไก่ และคน มีช่วงเวลาที่มีช่องเหงือกและหางเหมือนกันก่อนพัฒนาแยกทางกัน",
      "ลูกอ๊อดของกบกับตัวอ่อนของซาลาแมนเดอร์แทบแยกไม่ออกจนโตขึ้น",
      "แอ็กซอโลตล์คงลักษณะตัวอ่อนไว้ตลอดชีวิตแม้เป็นผู้ใหญ่ แสดงว่าการเปลี่ยนแปลงจังหวะการเจริญเติบโตก็เป็นวิวัฒนาการได้",
      "ตัวอ่อนของงูบางชนิดยังมีตาตุ่มของขาหลังก่อนถูกดูดกลับไประหว่างพัฒนา",
    ],
    compare: [
      { from: "🐟", to: "🐸", label: "ตัวอ่อนปลากับลูกอ๊อดกบช่วงแรกแยกจากกันได้ยากทั้งคนละกลุ่ม" },
      { from: "🐣", to: "🐦", label: "ตัวอ่อนไก่ที่ยังมีหางและช่องเหงือก → นกเต็มวัยที่อวัยวะนั้นหายไป" },
      { from: "👶", to: "🙋", label: "ตัวอ่อนคนมีหางและช่องเหงือกช่วงแรก → คนเต็มวัยที่เหลือเพียงร่องรอย" },
    ],
  },
  {
    id: "dna",
    icon: "🧬",
    name: "ดีเอ็นเอ",
    en: "DNA Evidence",
    teaser: "รหัสพันธุกรรมที่วัดความเป็นญาติได้แม่นยำที่สุด",
    meaning: "ดีเอ็นเอคือรหัสพันธุกรรมที่ส่งต่อจากพ่อแม่สู่ลูก สัตว์ที่เป็นญาติกันจะมีรหัสคล้ายกัน การเทียบดีเอ็นเอจึงเป็นหลักฐานที่ละเอียดและวัดผลได้จริงที่สุด",
    principle: "ดีเอ็นเอถูกคัดลอกส่งต่อรุ่นแล้วรุ่นเล่าโดยมีการกลายพันธุ์สะสมช้า ๆ สัตว์สองชนิดที่รหัสต่างกันน้อยคือเพิ่งแยกสายจากกันไม่นาน นักวิทยาศาสตร์ใช้ความต่างของรหัสคำนวณความเป็นญาติและเวลาที่แยกสาย เรียกว่านาฬิกาโมเลกุล",
    examples: [
      "ดีเอ็นเอของคนกับชิมแปนซีเหมือนกันราว 98-99 เปอร์เซ็นต์ ใกล้ชิดกว่ากอริลลาและลิงกลุ่มอื่น",
      "ดีเอ็นเอที่สกัดจากฟอสซิลแมมมอธแช่เย็นยืนยันว่าญาติใกล้ชิดที่ยังมีชีวิตคือช้างเอเชีย",
      "ดีเอ็นเอแก้ความเข้าใจผิดได้ เช่น ฟลามิงโกกับนกดำน้ำที่หน้าตาต่างกันสิ้นเชิงกลับเป็นญาติใกล้ที่สุด และแพนด้าถูกยืนยันว่าเป็นหมีแท้",
      "ดีเอ็นเอของนกโดโดที่สูญพันธุ์ชี้ว่าสืบจากนกเขา ตรงกับหลักฐานฟอสซิลและรูปร่าง",
    ],
    compare: [
      { from: "🦣", to: "🐘", label: "ดีเอ็นเอแมมมอธจากซากแช่เย็น → ช้างปัจจุบันที่รหัสต่างกันเพียงเล็กน้อย" },
      { from: "🙊", to: "🙋", label: "ชิมแปนซีกับคนมีรหัสพันธุกรรมต่างกันเพียงราว 1-2 เปอร์เซ็นต์" },
      { from: "🦤", to: "🕊️", label: "นกโดโดที่สูญพันธุ์ไปแล้ว → นกพิราบญาติสายตรงที่ยังมีชีวิต" },
    ],
  },
  {
    id: "biogeography",
    icon: "🌏",
    name: "การกระจายพันธุ์",
    en: "Biogeography",
    teaser: "แผนที่การอยู่อาศัยของสิ่งมีชีวิตที่บอกเรื่องราวของแผ่นดิน",
    meaning: "การกระจายพันธุ์คือการศึกษาว่าสิ่งมีชีวิตแต่ละชนิดอยู่ที่ใดบนโลก เหตุใดจึงพบที่นั่น และเหตุใดบางพื้นที่จึงไม่มีสัตว์บางกลุ่มเลย",
    principle: "เมื่อแผ่นดินใหญ่แยกออกจากกัน สิ่งมีชีวิตบนแต่ละแผ่นก็วิวัฒนาการไปคนละทาง สัตว์บนเกาะมักคล้ายสัตว์บนแผ่นดินใกล้ที่สุดมากกว่าสัตว์หน้าตาคล้ายที่อยู่ไกลกว่า แผนที่จึงบอกว่าความเหมือนเกิดจากการอยู่ใกล้กันและมีบรรพบุรุษร่วม ไม่ใช่เกิดขึ้นแยกกันเอง",
    examples: [
      "ออสเตรเลียแยกจากทวีปอื่นนาน จึงเป็นดินแดนของสัตว์ถุงอย่างจิงโจ้และโคอาลา ขณะที่ทวีปอื่นมีสัตว์เลี้ยงลูกด้วยนมแบบรกเป็นหลัก",
      "นกฟินช์บนหมู่เกาะกาลาปาโกสปรับจะงอยปากต่างกันบนแต่ละเกาะตามอาหารที่หาได้ เป็นข้อมูลสำคัญที่โน้มน้าวดาร์วิน",
      "นกโดโดบนเกาะมอริเชียสไม่มีศัตรูจึงค่อย ๆ สูญการบิน เพราะบรรพบุรุษคือนกเขาที่บินมาถึงเกาะ",
      "ลิงโลกใหม่กับโลกเก่ามีบรรพบุรุษร่วมก่อนทวีปอเมริกาใต้แยกจากแอฟริกา รูปจมูกและหางจึงต่างกันเด่นชัดเมื่อเวลาผ่าน",
    ],
    compare: [
      { from: "🌏", to: "🦘", label: "ออสเตรเลียแยกออกไปเป็นทวีปเกาะ → สัตว์ถุงวิวัฒนาการเฉพาะทางจนไม่พบที่อื่น" },
      { from: "🕊️", to: "🦤", label: "นกบินเข้าเกาะที่ไม่มีศัตรู → โดโดที่ปีกเล็กลงจนบินไม่ได้" },
      { from: "🐵", to: "🙈", label: "ลิงโลกเก่า → ลิงโลกใหม่ที่แยกทวีปไปแล้วต่างกันทั้งจมูกและหาง" },
    ],
  },
];

const evidenceGrid = document.getElementById("evidence-grid");
const evidenceDetail = document.getElementById("evidence-detail");

function setEvidenceVisible(visible) {
  evidenceGrid.hidden = !visible;
  evidenceDetail.hidden = visible;
}

function createEvidenceCard(evidence, index) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "animal-card";

  const icon = document.createElement("span");
  icon.className = "animal-icon";
  icon.textContent = evidence.icon;
  card.appendChild(icon);

  const name = document.createElement("span");
  name.className = "animal-card-name";
  name.textContent = evidence.name;
  card.appendChild(name);

  const english = document.createElement("span");
  english.className = "animal-card-en";
  english.textContent = evidence.en;
  card.appendChild(english);

  const teaser = document.createElement("span");
  teaser.className = "evidence-teaser";
  teaser.textContent = evidence.teaser;
  card.appendChild(teaser);

  const badge = document.createElement("span");
  badge.className = "animal-card-badge";
  badge.textContent = "หลักฐานประเภทที่ " + (index + 1);
  card.appendChild(badge);

  card.addEventListener("click", () => {
    showEvidenceDetail(evidence, index);
  });

  return card;
}

function buildCompareRow(compare) {
  const row = document.createElement("div");
  row.className = "compare-row";
  const from = document.createElement("span");
  from.className = "compare-from";
  from.textContent = compare.from;
  const arrow = document.createElement("span");
  arrow.className = "compare-arrow";
  arrow.textContent = "→";
  const to = document.createElement("span");
  to.className = "compare-to";
  to.textContent = compare.to;
  const label = document.createElement("span");
  label.className = "compare-label";
  label.textContent = compare.label;
  row.appendChild(from);
  row.appendChild(arrow);
  row.appendChild(to);
  row.appendChild(label);
  return row;
}

function showEvidenceDetail(evidence, index) {
  evidenceDetail.innerHTML = "";

  const backButton = document.createElement("button");
  backButton.type = "button";
  backButton.className = "detail-back";
  backButton.textContent = "กลับไปหน้าหลักฐานทั้งหมด";
  backButton.addEventListener("click", backToAllEvidence);

  const head = document.createElement("div");
  head.className = "detail-head";
  const icon = document.createElement("span");
  icon.className = "detail-icon";
  icon.textContent = evidence.icon;
  const info = document.createElement("div");
  const title = document.createElement("h3");
  title.className = "detail-title";
  title.textContent = evidence.name;
  const english = document.createElement("p");
  english.className = "detail-en";
  english.textContent = evidence.en;
  const badge = document.createElement("span");
  badge.className = "detail-badge";
  badge.textContent = "หลักฐานประเภทที่ " + (index + 1);
  info.appendChild(title);
  info.appendChild(english);
  info.appendChild(badge);
  head.appendChild(icon);
  head.appendChild(info);

  const list = document.createElement("dl");
  list.className = "detail-list";

  const meaningRow = document.createElement("div");
  const meaningTerm = document.createElement("dt");
  meaningTerm.textContent = "ความหมาย";
  const meaningDesc = document.createElement("dd");
  meaningDesc.textContent = evidence.meaning;
  meaningRow.appendChild(meaningTerm);
  meaningRow.appendChild(meaningDesc);
  list.appendChild(meaningRow);

  const principleRow = document.createElement("div");
  const principleTerm = document.createElement("dt");
  principleTerm.textContent = "หลักการที่ใช้เป็นหลักฐาน";
  const principleDesc = document.createElement("dd");
  principleDesc.textContent = evidence.principle;
  principleRow.appendChild(principleTerm);
  principleRow.appendChild(principleDesc);
  list.appendChild(principleRow);

  const examplesRow = document.createElement("div");
  const examplesTerm = document.createElement("dt");
  examplesTerm.textContent = "ตัวอย่างจริง";
  const examplesDesc = document.createElement("dd");
  const examplesList = document.createElement("ul");
  examplesList.className = "evidence-examples";
  evidence.examples.forEach((example) => {
    const item = document.createElement("li");
    item.textContent = example;
    examplesList.appendChild(item);
  });
  examplesDesc.appendChild(examplesList);
  examplesRow.appendChild(examplesTerm);
  examplesRow.appendChild(examplesDesc);
  list.appendChild(examplesRow);

  const compareBlock = document.createElement("div");
  compareBlock.className = "evidence-compare";
  const compareTitle = document.createElement("h4");
  compareTitle.className = "compare-title";
  compareTitle.textContent = "ภาพเปรียบเทียบสิ่งมีชีวิตในอดีตกับปัจจุบัน";
  compareBlock.appendChild(compareTitle);
  evidence.compare.forEach((compare) => {
    compareBlock.appendChild(buildCompareRow(compare));
  });

  evidenceDetail.appendChild(backButton);
  evidenceDetail.appendChild(head);
  evidenceDetail.appendChild(list);
  evidenceDetail.appendChild(compareBlock);

  setEvidenceVisible(false);
  evidenceDetail.scrollIntoView({ behavior: "smooth" });
}

function backToAllEvidence() {
  setEvidenceVisible(true);
}

function renderEvidence() {
  evidenceGrid.innerHTML = "";
  evidences.forEach((evidence, index) => {
    evidenceGrid.appendChild(createEvidenceCard(evidence, index));
  });
}

renderEvidence();

const timelineEras = [
  {
    id: "precambrian",
    icon: "🪨",
    name: "ยุคก่อนแคมเบรียน",
    en: "Precambrian",
    time: "ราว 4,600-541 ล้านปีก่อน",
    duration: "ยาวนานราว 4,059 ล้านปี",
    environment: "โลกยุคแรกมีบรรยากาศแทบไม่มีออกซิเจน เต็มไปด้วยคาร์บอนไดออกไซด์ ทะเลร้อนและตื้น ก่อนที่ออกซิเจนจะค่อย ๆ สะสมจนสิ่งมีชีวิตที่ซับซ้อนกว่าเกิดขึ้นได้",
    worldChanges: [
      "พื้นผิวโลกเย็นตัวลงจนเกิดมหาสมุทรและเปลือกโลกชั้นแรก",
      "เหตุการณ์ออกซิเจนมหาศาลราว 2,400 ล้านปีก่อน เปลี่ยนบรรยากาศให้มีออกซิเจนสะสมเป็นครั้งแรก",
      "ช่วง 720-635 ล้านปีก่อน โลกเคยเย็นจัดจนน้ำแข็งปกคลุมเกือบทั้งโลก ก่อนคลายตัวเข้าสู่ยุคเอดิแอคารัน",
    ],
    births: [
      "สิ่งมีชีวิตเซลล์เดียวกลุ่มแรก ทั้งแบคทีเรียและอาร์เคีย",
      "ไซยาโนแบคทีเรีย ผู้บุกเบิกการสังเคราะห์แสงและเปลี่ยนบรรยากาศโลก",
      "สิ่งมีชีวิตเซลล์จริงกลุ่มแรกราว 1,800-2,100 ล้านปีก่อน",
      "สิ่งมีชีวิตหลายเซลล์อย่างง่าย และสัตว์นุ่มยุคเอดิแอคารันกลุ่มแรก",
    ],
    extinctions: [
      "ไม่มีบันทึกการสูญพันธุ์ครั้งใหญ่ แต่สิ่งมีชีวิตนุ่มยุคเอดิแอคารันจางหายไปก่อนเข้าสู่ยุคแคมเบรียน",
    ],
    story: "จุดเริ่มต้นของสิ่งมีชีวิตและสิ่งมีชีวิตเซลล์เดียว เป็นช่วงเวลาที่ยาวนานที่สุดของประวัติโลก ครอบคลุมเกือบ 90 เปอร์เซ็นต์ของอายุโลกทั้งหมด",
    events: [
      "โลกกำเนิดขึ้นจากกลุ่มฝุ่นและก๊าซรอบดวงอาทิตย์ราว 4,600 ล้านปีก่อน",
      "สิ่งมีชีวิตเซลล์เดียวยุคแรกปรากฏในมหาสมุทร ทิ้งร่องรอยเป็นแผ่นสโตรมาโตไลต์อายุราว 3,500 ล้านปี",
      "ไซยาโนแบคทีเรียสังเคราะห์แสงและเพิ่มออกซิเจนในบรรยากาศอย่างช้า ๆ จนเกิดเหตุการณ์ออกซิเจนมหาศาลราว 2,400 ล้านปีก่อน",
      "สิ่งมีชีวิตเซลล์จริงเซลล์เดียวปรากฏราว 1,800-2,100 ล้านปีก่อน ก่อนวิวัฒนาการต่อเป็นสิ่งมีชีวิตหลายเซลล์",
      "สัตว์นุ่มกลุ่มแรกของยุคเอดิแอคารันปรากฏราว 600 ล้านปีก่อน เป็นสัตว์กลุ่มแรกที่มองเห็นได้ด้วยตาเปล่า",
    ],
    life: [
      { icon: "🦠", label: "แบคทีเรียและอาร์เคีย สิ่งมีชีวิตกลุ่มแรกของโลก" },
      { icon: "🪨", label: "สโตรมาโตไลต์ แผ่นจุลินทรีย์ซ้อนตะกอนที่ยังพบได้จนถึงปัจจุบัน" },
      { icon: "🌊", label: "สัตว์นุ่มของยุคเอดิแอคารันในทะเลตื้น" },
    ],
  },
  {
    id: "paleozoic",
    icon: "🐟",
    name: "มหายุคพาลีโอโซอิก",
    en: "Paleozoic",
    time: "541-252 ล้านปีก่อน",
    duration: "ยาวนานราว 289 ล้านปี",
    environment: "อากาศอบอุ่นขึ้นเรื่อย ๆ และช่วงกลางยุคมีออกซิเจนสูงกว่าปัจจุบัน ทะเลตื้นกว้างใหญ่ทั่วโลก ก่อนทวีปจะรวมกันและภูมิอากาศแห้งแล้งลงช่วงท้ายยุค",
    worldChanges: [
      "ทวีปเล็ก ๆ รวมตัวทีละขั้นจนกลายเป็นมหาทวีปแพนเจียเมื่อปลายยุค",
      "ป่ายักษ์ยุคคาร์บอนิเฟอรัสดูดคาร์บอนจำนวนมหาศาล ถูกฝังกลายเป็นแหล่งถ่านหินของปัจจุบัน",
      "ระดับออกซิเจนสูงสุดในประวัติโลก ทำให้แมลงและสัตว์ครึ่งบกครึ่งน้ำมีขนาดใหญ่ผิดปกติ",
    ],
    births: [
      "สัตว์กลุ่มหลักเกือบทั้งหมด จากการระเบิดยุคแคมเบรียน",
      "ปลากลุ่มแรก ตามด้วยปลาฉลามและปลาครีบเนื้อ",
      "พืชบนบกกลุ่มแรก และป่าโบราณยุคคาร์บอนิเฟอรัส",
      "แมลงกลุ่มแรกที่บินได้ และสัตว์สี่ขากลุ่มแรกที่เดินขึ้นบก",
    ],
    extinctions: [
      "ราว 444 ล้านปีก่อน การสูญพันธุ์ปลายออร์โดวิเชียน สัตว์น้ำกว่าครึ่งหายไป (การสูญพันธุ์ใหญ่ครั้งที่ 1)",
      "ราว 372 ล้านปีก่อน การสูญพันธุ์ปลายดีโวเนียน กระทบปลาและปะการังเป็นหลัก (ครั้งที่ 2)",
      "ราว 252 ล้านปีก่อน การสูญพันธุ์เพอร์เมียน ครั้งใหญ่ที่สุดในประวัติโลก สิ่งมีชีวิตในทะเลสูญพันธุ์ราว 90 เปอร์เซ็นต์ (ครั้งที่ 3)",
    ],
    story: "สิ่งมีชีวิตในทะเลเริ่มหลากหลายอย่างรวดเร็ว แล้วพืชกับสัตว์ก้าวขึ้นมาอาศัยบนบกเป็นครั้งแรก",
    events: [
      "การระเบิดยุคแคมเบรียน สัตว์กลุ่มหลักเกือบทั้งหมดปรากฏอย่างฉับพลันภายในเวลาไม่กี่สิบล้านปี",
      "ปลาชนิดแรกวิวัฒนาการและครองทะเล ตามด้วยปลาฉลามยุคบุกเบิก",
      "พืชขึ้นจากน้ำมาตั้งรกรากบนบกราว 470 ล้านปีก่อน เติบโตเป็นป่ายักษ์ยุคคาร์บอนิเฟอรัส",
      "สัตว์ขาปล้องและแมลงขึ้นบก แมลงปอยักษ์บินในอากาศที่มีออกซิเจนสูงกว่าปัจจุบัน",
      "ปลาครีบเนื้อวิวัฒนาการเป็นสัตว์สี่ขากลุ่มแรกที่เดินขึ้นบก ก่อนยุคจบลงด้วยการสูญพันธุ์ครั้งใหญ่ที่สุดในประวัติโลก",
    ],
    life: [
      { icon: "🦐", label: "ทรีไลโอไบต์ สัตว์ขาปล้องที่พบเป็นฟอสซิลมากที่สุดของยุคนี้" },
      { icon: "🐟", label: "ปลายุคแรก ตั้งแต่ปลาเกราะหนาจนถึงปลาครีบเนื้อ" },
      { icon: "🌿", label: "ป่าพืชโบราณขนาดใหญ่ที่กลายเป็นแหล่งถ่านหินในปัจจุบัน" },
      { icon: "🦗", label: "แมลงยุคแรกและแมลงปอยักษ์ขนาดใหญ่" },
      { icon: "🦎", label: "สัตว์สี่ขากลุ่มแรกที่ก้าวจากน้ำขึ้นสู่บก" },
    ],
  },
  {
    id: "mesozoic",
    icon: "🦖",
    name: "มหายุคมีโซโซอิก",
    en: "Mesozoic",
    time: "252-66 ล้านปีก่อน",
    duration: "ยาวนานราว 186 ล้านปี",
    environment: "ภูมิอากาศอบอุ่นทั่วโลกแทบไม่มีน้ำแข็งที่ขั้วโลก ทวีปที่แยกตัวทำให้เกิดทะเลใหม่และที่ลุ่มชุ่มน้ำอุดมสมบูรณ์ ออกซิเจนและคาร์บอนไดออกไซด์สูงกว่าปัจจุบัน",
    worldChanges: [
      "แพนเจียแยกออกเป็นลอเรเซียและกอนด์วานา ก่อนแตกเป็นทวีปที่รู้จักในปัจจุบัน",
      "มหาสมุทรแอตแลนติกเริ่มกว้างขึ้นตามรอยแตกของเปลือกโลก",
      "ระดับทะเลสูงจนน้ำท่วมเข้าสู่พื้นที่กว้างของทวีป เกิดทะเลตื้นภายในแผ่นดิน",
    ],
    births: [
      "ไดโนเสาร์กลุ่มแรก แล้วแผ่ขยายครองพื้นที่บกทั้งหมด",
      "สัตว์เลี้ยงลูกด้วยนมยุคแรกขนาดเล็กหากินกลางคืน",
      "นกกลุ่มแรกอย่างอาร์คีออปเทอริกซ์ จากไดโนเสาร์ขนฟู",
      "พืชดอกกลุ่มแรกราว 130 ล้านปีก่อน พร้อมแมลงผสมเกสรอย่างผึ้งยุคแรก",
    ],
    extinctions: [
      "ราว 201 ล้านปีก่อน การสูญพันธุ์ปลายไทรแอสซิก เปิดทางให้ไดโนเสาร์ครองโลก (การสูญพันธุ์ใหญ่ครั้งที่ 4)",
      "ราว 66 ล้านปีก่อน อุกกาบาตตกที่คาบสมุทรยูคาทาน ไดโนเสาร์สูญพันธุ์ยกเว้นกลุ่มนก (ครั้งที่ 5 ที่เปิดทางให้สัตว์เลี้ยงลูกด้วยนม)",
    ],
    story: "ยุคที่ไดโนเสาร์ครองระบบนิเวศบนบก พร้อมกับเริ่มปรากฏนกและสัตว์เลี้ยงลูกด้วยนมยุคแรก",
    events: [
      "ไดโนเสาร์เริ่มปรากฏจากกลุ่มสัตว์เลื้อยคลานยุคแรกราว 230 ล้านปีก่อน แล้วขยายพันธุ์ครองพื้นที่บกทั้งหมด",
      "ทวีปมหึมาแพนเจียค่อย ๆ แยกออกจากกัน ไดโนเสาร์แต่ละทวีปจึงวิวัฒนาการต่างกัน",
      "อาร์คีออปเทอริกซ์ นกยุคแรกที่มีทั้งขนนกและฟัน บินบนฟ้ายุคจูราสสิกราว 150 ล้านปีก่อน",
      "สัตว์เลี้ยงลูกด้วยนมยุคแรกขนาดเล็กหากินกลางคืน รอจังหวะแผ่ขยายในยุคถัดไป",
      "อุกกาบาตใหญ่ตกเมื่อ 66 ล้านปีก่อน ทำให้ไดโนเสาร์สูญพันธุ์ ยกเว้นกลุ่มนกที่รอดชีวิตต่อ",
    ],
    life: [
      { icon: "🦖", label: "ไดโนเสาร์กินเนื้ออย่างไทแรนโนซอรัส" },
      { icon: "🦕", label: "ไดโนเสาร์กินพืชอย่างไทรเซอราทอปส์และสเตโกซอรัส" },
      { icon: "🪶", label: "นกยุคแรกอย่างอาร์คีออปเทอริกซ์" },
      { icon: "🐭", label: "สัตว์เลี้ยงลูกด้วยนมยุคแรกตัวเล็กซุ่มซ่อนกลางคืน" },
      { icon: "🌲", label: "ป่าต้นสนและพืชเมล็ดเปลือยที่ครองพื้นที่ทั่วโลก" },
    ],
  },
  {
    id: "cenozoic",
    icon: "🦣",
    name: "มหายุคซีโนโซอิก",
    en: "Cenozoic",
    time: "66 ล้านปีก่อนถึงปัจจุบัน",
    duration: "ยาวนานราว 66 ล้านปี",
    environment: "ภูมิอากาศเย็นลงเรื่อย ๆ และเวียนเข้าสู่ยุคน้ำแข็งหลายครั้ง ทวีปเคลื่อนเข้าตำแหน่งเดียวกับปัจจุบัน ทุ่งหญ้ากว้างกลายเป็นบ้านของสัตว์กีบและบรรพบุรุษมนุษย์",
    worldChanges: [
      "อินเดียเคลื่อนเข้าชนเอเชีย ทำให้เกิดเทือกเขาหิมาลัยที่สูงที่สุดของโลก",
      "อเมริกาเหนือกับอเมริกาใต้เชื่อมถึงกันราว 3 ล้านปีก่อน เกิดการแลกเปลี่ยนสัตว์ข้ามทวีป",
      "ระดับน้ำทะเลลดลงในยุคน้ำแข็ง จนเกิดสะพานแผ่นดินเบริงเชื่อมเอเชียกับอเมริกาเหนือ",
    ],
    births: [
      "สัตว์เลี้ยงลูกด้วยนมแผ่ขยายครองทั้งบกและทะเล เช่น ช้าง แมมมอธ และวาฬที่กลับลงทะเล",
      "นกสมัยใหม่กระจายพันธุ์จนมีจำนวนชนิดมากกว่า 10,000",
      "ไพรเมตและลิงใหญ่วิวัฒนาการในป่าของแอฟริกา",
      "บรรพบุรุษมนุษย์เดินสองขา และโฮโม ซาเปียนส์ปรากฏราว 300,000 ปีก่อน",
    ],
    extinctions: [
      "ราว 10,000 ปีก่อน สัตว์ยักษ์ยุคน้ำแข็งอย่างแมมมอธและแมสโตดอนค่อย ๆ หายไป จากภูมิอากาศที่เปลี่ยนแปลงและการล่าของมนุษย์",
    ],
    story: "สัตว์เลี้ยงลูกด้วยนมและนกมีความหลากหลายมากขึ้นจนครองโลก รวมถึงเส้นทางวิวัฒนาการของมนุษย์",
    events: [
      "สัตว์เลี้ยงลูกด้วยนมแผ่ขยายอย่างรวดเร็วแทนช่องว่างที่ไดโนเสาร์ทิ้งไว้ กลายเป็นผู้ครองทั้งบกและทะเล",
      "ทุ่งหญ้าแผ่ขยายทั่วโลก ม้าวิวัฒนาการจากตัวเล็กสี่นิ้วจนกลายเป็นนักวิ่งกีบเดียว",
      "วาฬและโลมากลับลงสู่ทะเลจากบรรพบุรุษที่เคยเดินบนบกราว 50 ล้านปีก่อน",
      "บรรพบุรุษมนุษย์เริ่มเดินสองขาในทุ่งหญ้าแอฟริกา ราว 4-7 ล้านปีก่อน",
      "มนุษย์โฮโม ซาเปียนส์ปรากฏราว 300,000 ปีก่อน แล้วอพยพจากแอฟริกาไปทั่วโลก",
    ],
    life: [
      { icon: "🦣", label: "แมมมอธขนยาวและสัตว์ยักษ์แห่งยุคน้ำแข็ง" },
      { icon: "🐋", label: "วาฬที่วิวัฒนาการกลับลงสู่มหาสมุทร" },
      { icon: "🐎", label: "ม้าและสัตว์กีบที่วิ่งบนทุ่งหญ้ากว้าง" },
      { icon: "🙋", label: "มนุษย์โฮโม ซาเปียนส์ เจ้าของสมองใหญ่ที่สุดเทียบขนาดตัว" },
    ],
  },
  {
    id: "present-day",
    icon: "🌍",
    name: "ยุคปัจจุบัน",
    en: "Present Day",
    time: "ยุคโฮโลซีน ราว 11,700 ปีก่อนถึงปัจจุบัน",
    duration: "ราว 11,700 ปี สั้นมากเมื่อเทียบกับยุคก่อน ๆ",
    environment: "โลกอบอุ่นและเสถียรหลังยุคน้ำแข็งสุดท้ายสิ้นสุด เอื้อให้อารยธรรมมนุษย์เติบโต ปัจจุบันอุณหภูมิโลกเริ่มเปลี่ยนจากกิจกรรมของมนุษย์",
    worldChanges: [
      "ธารน้ำแข็งถอยหลังและระดับทะเลสูงขึ้น จนแนวชายฝั่งมีรูปแบบเช่นปัจจุบัน",
      "มนุษย์เริ่มเพาะปลูกและเลี้ยงสัตว์ เกิดหมู่บ้าน เมือง และอารยธรรม",
      "มนุษย์เรียนรู้วิธีอ่านประวัติของโลกจากฟอสซิล หินชั้น และดีเอ็นเอ",
    ],
    births: [
      "ความหลากหลายที่บันทึกไว้แล้วกว่า 2 ล้านชนิด และยังค้นพบใหม่ทุกปี",
      "พืชและสัตว์เลี้ยงจากการคัดพันธุ์ของมนุษย์ เช่น ไก่บ้านที่มาจากไก่ป่า",
      "สัตว์ที่ปรับตัวใช้ชีวิตร่วมกับมนุษย์ เช่น จิ้งจกบ้านและนกกระจอกบ้าน",
    ],
    extinctions: [
      "ยังไม่มีการสูญพันธุ์ครั้งใหญ่จากธรรมชาติ แต่นักวิทยาศาสตร์เฝ้าระวังการสูญพันธุ์ที่มนุษย์ก่อ เช่น นกโดโดที่หายไปเมื่อราว 340 ปีก่อน",
    ],
    story: "ความหลากหลายของสิ่งมีชีวิตในโลกปัจจุบัน ผลรวมของวิวัฒนาการยาวนานกว่า 3,800 ล้านปี",
    events: [
      "นักวิทยาศาสตร์บันทึกสิ่งมีชีวิตไว้แล้วกว่า 2 ล้านชนิด และยังค้นพบชนิดใหม่ทุกปี",
      "แมลงเป็นกลุ่มสัตว์ที่มีจำนวนชนิดมากที่สุด ส่วนสัตว์เลี้ยงลูกด้วยนมมีราว 6,000 ชนิด",
      "มนุษย์ใช้ฟอสซิลและดีเอ็นเอถอดรหัสประวัติวิวัฒนาการของทุกสิ่งมีชีวิต",
      "สัตว์ทุกหมวดในพิพิธภัณฑ์นี้ คือทายาทที่ยังมีชีวิตของเส้นเวลาทั้งหมด",
      "มนุษย์ช่วยกันอนุรักษ์สัตว์ใกล้สูญพันธุ์ เพื่อรักษาความหลากหลายไว้สำหรับอนาคต",
    ],
    life: [
      { icon: "🐋", label: "วาฬสีน้ำเงิน สัตว์ใหญ่ที่สุดเท่าที่เคยมีชีวิตบนโลก" },
      { icon: "🦜", label: "นกกว่า 10,000 ชนิดที่บินได้ทั่วโลก ทายาทของไดโนเสาร์" },
      { icon: "🦋", label: "แมลงและสัตว์ไม่มีกระดูกสันหลัง กลุ่มที่มีชนิดมากที่สุดบนโลก" },
      { icon: "🙋", label: "มนุษย์ ผู้เรียนรู้และเล่าเรื่องวิวัฒนาการต่อ" },
    ],
  },
];

const timelineRow = document.getElementById("timeline-row");
const timelineDetail = document.getElementById("timeline-detail");

function setTimelineVisible(visible) {
  timelineRow.hidden = !visible;
  timelineDetail.hidden = visible;
}

function createTimelineCard(era, index) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "timeline-item";

  const icon = document.createElement("span");
  icon.className = "timeline-icon";
  icon.textContent = era.icon;
  card.appendChild(icon);

  const name = document.createElement("span");
  name.className = "timeline-name";
  name.textContent = era.name;
  card.appendChild(name);

  const english = document.createElement("span");
  english.className = "timeline-en";
  english.textContent = era.en;
  card.appendChild(english);

  const time = document.createElement("span");
  time.className = "timeline-time";
  time.textContent = era.time;
  card.appendChild(time);

  const duration = document.createElement("span");
  duration.className = "timeline-duration";
  duration.textContent = era.duration;
  card.appendChild(duration);

  const lifePreview = document.createElement("span");
  lifePreview.className = "timeline-life-preview";
  lifePreview.textContent = era.life.slice(0, 3).map((life) => life.icon).join(" ");
  card.appendChild(lifePreview);

  card.addEventListener("click", () => {
    showTimelineDetail(era, index);
  });

  return card;
}

function buildLifeRow(life) {
  const row = document.createElement("div");
  row.className = "timeline-life";
  const icon = document.createElement("span");
  icon.className = "timeline-life-icon";
  icon.textContent = life.icon;
  const label = document.createElement("span");
  label.className = "timeline-life-label";
  label.textContent = life.label;
  row.appendChild(icon);
  row.appendChild(label);
  return row;
}

function buildListRow(label, items, listClassName) {
  const row = document.createElement("div");
  const term = document.createElement("dt");
  term.textContent = label;
  const desc = document.createElement("dd");
  const list = document.createElement("ul");
  list.className = listClassName;
  items.forEach((item) => {
    const element = document.createElement("li");
    element.textContent = item;
    list.appendChild(element);
  });
  desc.appendChild(list);
  row.appendChild(term);
  row.appendChild(desc);
  return row;
}

function showTimelineDetail(era, index) {
  timelineDetail.innerHTML = "";

  const backButton = document.createElement("button");
  backButton.type = "button";
  backButton.className = "detail-back";
  backButton.textContent = "กลับไปหน้าไทม์ไลน์";
  backButton.addEventListener("click", backToTimeline);

  const head = document.createElement("div");
  head.className = "detail-head";
  const icon = document.createElement("span");
  icon.className = "detail-icon";
  icon.textContent = era.icon;
  const info = document.createElement("div");
  const title = document.createElement("h3");
  title.className = "detail-title";
  title.textContent = "ยุคที่ " + (index + 1) + " · " + era.name;
  const english = document.createElement("p");
  english.className = "detail-en";
  english.textContent = era.en;
  const badge = document.createElement("span");
  badge.className = "detail-badge";
  badge.textContent = era.time;
  info.appendChild(title);
  info.appendChild(english);
  info.appendChild(badge);
  head.appendChild(icon);
  head.appendChild(info);

  const list = document.createElement("dl");
  list.className = "detail-list";

  const storyRow = document.createElement("div");
  const storyTerm = document.createElement("dt");
  storyTerm.textContent = "เรื่องราวของยุค";
  const storyDesc = document.createElement("dd");
  storyDesc.textContent = era.story;
  storyRow.appendChild(storyTerm);
  storyRow.appendChild(storyDesc);
  list.appendChild(storyRow);

  const environmentRow = document.createElement("div");
  const environmentTerm = document.createElement("dt");
  environmentTerm.textContent = "สภาพแวดล้อมของยุค";
  const environmentDesc = document.createElement("dd");
  environmentDesc.textContent = era.environment;
  environmentRow.appendChild(environmentTerm);
  environmentRow.appendChild(environmentDesc);
  list.appendChild(environmentRow);

  list.appendChild(buildListRow("การเปลี่ยนแปลงสำคัญของโลก", era.worldChanges, "evidence-examples"));
  list.appendChild(buildListRow("การเกิดขึ้นของสิ่งมีชีวิตกลุ่มสำคัญ", era.births, "timeline-births"));
  list.appendChild(buildListRow("การสูญพันธุ์ครั้งใหญ่", era.extinctions, "timeline-extinctions"));
  list.appendChild(buildListRow("เหตุการณ์สำคัญของยุค", era.events, "evidence-examples"));

  const lifeRow = document.createElement("div");
  const lifeTerm = document.createElement("dt");
  lifeTerm.textContent = "สิ่งมีชีวิตเด่นของยุค";
  const lifeDesc = document.createElement("dd");
  era.life.forEach((life) => {
    lifeDesc.appendChild(buildLifeRow(life));
  });
  lifeRow.appendChild(lifeTerm);
  lifeRow.appendChild(lifeDesc);
  list.appendChild(lifeRow);

  timelineDetail.appendChild(backButton);
  timelineDetail.appendChild(head);
  timelineDetail.appendChild(list);

  setTimelineVisible(false);
  timelineDetail.scrollIntoView({ behavior: "smooth" });
}

function backToTimeline() {
  setTimelineVisible(true);
}

function renderTimeline() {
  timelineRow.innerHTML = "";
  timelineEras.forEach((era, index) => {
    timelineRow.appendChild(createTimelineCard(era, index));
  });
}

renderTimeline();

const quizTopicLabels = {
  lifecycle: "วงจรชีวิตและการเจริญเติบโต",
  categories: "หมวดหมู่สัตว์ 7 กลุ่ม",
  evidence: "หลักฐานวิวัฒนาการ",
  timeline: "ไทม์ไลน์วิวัฒนาการ",
  relation: "อดีตกับปัจจุบัน",
  adaptation: "การปรับตัวและการคัดเลือกโดยธรรมชาติ",
};

const quizReviewTargets = {
  lifecycle: { href: "#explore", label: "สำรวจสัตว์ (วงจรชีวิต)" },
  categories: { href: "#categories", label: "หมวดหมู่สัตว์" },
  evidence: { href: "#evolution", label: "หลักฐานทางวิวัฒนาการ" },
  timeline: { href: "#timeline", label: "ไทม์ไลน์วิวัฒนาการ" },
  relation: { href: "#evolution", label: "หลักฐานทางวิวัฒนาการ" },
  adaptation: { href: "#explore", label: "สำรวจสัตว์ (การปรับตัว)" },
};


let quizBank = [];

const quizIntro = document.getElementById("quiz-intro");
const quizQuestions = document.getElementById("quiz-questions");
const quizResults = document.getElementById("quiz-results");
const quizStartButton = document.getElementById("quiz-start");
const quizPrevButton = document.getElementById("quiz-prev");
const quizNextButton = document.getElementById("quiz-next");
const quizCard = document.getElementById("quiz-card");
const quizCounter = document.getElementById("quiz-counter");
const quizTimer = document.getElementById("quiz-timer");
const quizProgressBar = document.getElementById("quiz-progress-bar");
const quizTotalIntro = document.getElementById("quiz-total-intro");
const quizPoolInfo = document.getElementById("quiz-pool-info");
const quizHistorySummary = document.getElementById("quiz-history-summary");
const quizHistoryList = document.getElementById("quiz-history-list");
const quizPoolWarning = document.getElementById("quiz-pool-warning");
const quizPoolLeft = document.getElementById("quiz-pool-left");
const quizResetPoolButton = document.getElementById("quiz-reset-pool");

const quizRoundSize = 10;
const quizHistory = [];
let quizUnusedIds = [];
let quizItems = [];
let quizCurrent = 0;
let quizStartTime = 0;
let quizInterval = 0;

function shuffleQuizItems(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatQuizTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return String(minutes).padStart(2, "0") + ":" + String(rest).padStart(2, "0");
}

function updateQuizTimer() {
  const seconds = Math.floor((Date.now() - quizStartTime) / 1000);
  quizTimer.textContent = "⏱ " + formatQuizTime(seconds);
}

function showQuizStage(stage) {
  quizIntro.hidden = stage !== "intro";
  quizQuestions.hidden = stage !== "questions";
  quizResults.hidden = stage !== "results";
}

function quizLevel(percent) {
  if (percent >= 80) {
    return { emoji: "🏆", title: "ระดับผลการเรียนรู้: ยอดเยี่ยม", note: "เข้าใจวิวัฒนาการของสัตว์อย่างลึกซึ้ง เก่งมาก!", cls: "level-good" };
  }
  if (percent >= 60) {
    return { emoji: "👍", title: "ระดับผลการเรียนรู้: ดี", note: "เข้าใจเนื้อหาส่วนใหญ่แล้ว ลองทบทวนข้อที่ผิดอีกครั้ง", cls: "level-good" };
  }
  if (percent >= 40) {
    return { emoji: "📖", title: "ระดับผลการเรียนรู้: พอใช้", note: "ควรกลับไปทบทวนบทเรียนก่อนแล้วลองทำใหม่", cls: "level-mid" };
  }
  return { emoji: "🌱", title: "ระดับผลการเรียนรู้: ยังต้องเรียนรู้ต่อ", note: "เลื่อนไปอ่านบทเรียนทีละหัวข้อ แล้วกลับมาลองอีกครั้งนะ", cls: "level-low" };
}

function updateQuizStatus() {
  const total = quizItems.length;
  const answered = quizItems.filter((item) => item.chosen !== null).length;
  quizCounter.textContent = "ข้อ " + (quizCurrent + 1) + " / " + total + " · ตอบแล้ว " + answered + " ข้อ";
  quizProgressBar.style.width = (((quizCurrent + 1) / total) * 100).toFixed(0) + "%";
  quizPrevButton.disabled = quizCurrent === 0;
  quizNextButton.textContent = quizCurrent === total - 1 ? "ส่งคำตอบ ✓" : "ข้อถัดไป →";
}

function renderQuizQuestion() {
  quizCard.innerHTML = "";
  const item = quizItems[quizCurrent];
  const card = document.createElement("div");
  card.className = "quiz-question-card";

  const tag = document.createElement("span");
  tag.className = "quiz-topic";
  tag.textContent = quizTopicLabels[item.question.topic];
  card.appendChild(tag);

  const questionText = document.createElement("p");
  questionText.className = "quiz-question";
  questionText.textContent = item.question.question;
  card.appendChild(questionText);

  const optionsBox = document.createElement("div");
  optionsBox.className = "quiz-options";
  const optionButtons = [];
  item.options.forEach((option, optionIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-option" + (item.chosen === optionIndex ? " selected" : "");
    button.textContent = option.text;
    button.addEventListener("click", () => {
      item.chosen = optionIndex;
      optionButtons.forEach((otherButton, otherIndex) => {
        otherButton.classList.toggle("selected", otherIndex === optionIndex);
      });
      updateQuizStatus();
    });
    optionButtons.push(button);
    optionsBox.appendChild(button);
  });
  card.appendChild(optionsBox);

  quizCard.appendChild(card);
  updateQuizStatus();
}

function startQuiz() {
  if (quizUnusedIds.length < quizRoundSize) {
    updateQuizIntro();
    showQuizStage("intro");
    return;
  }
  const pool = shuffleQuizItems(quizUnusedIds);
  const pickedIds = pool.slice(0, quizRoundSize);
  quizUnusedIds = pool.slice(quizRoundSize);
  quizItems = pickedIds.map((id) => {
    const question = quizBank.find((item) => item.id === id);
    const options = question.options.map((text, index) => ({ text, isCorrect: index === question.correct }));
    return { question, options: shuffleQuizItems(options), chosen: null };
  });
  quizCurrent = 0;
  quizResults.innerHTML = "";
  showQuizStage("questions");
  quizStartTime = Date.now();
  if (quizInterval) {
    clearInterval(quizInterval);
  }
  quizInterval = setInterval(updateQuizTimer, 1000);
  updateQuizTimer();
  renderQuizQuestion();
}

function buildQuizStat(value, label) {
  const stat = document.createElement("div");
  stat.className = "quiz-stat";
  const valueText = document.createElement("span");
  valueText.className = "quiz-stat-value";
  valueText.textContent = value;
  const labelText = document.createElement("span");
  labelText.className = "quiz-stat-label";
  labelText.textContent = label;
  stat.appendChild(valueText);
  stat.appendChild(labelText);
  return stat;
}

function submitQuiz() {
  if (quizInterval) {
    clearInterval(quizInterval);
    quizInterval = 0;
  }
  const total = quizItems.length;
  let correct = 0;
  quizItems.forEach((item) => {
    if (item.chosen !== null && item.options[item.chosen].isCorrect) {
      correct += 1;
    }
  });
  const wrong = total - correct;
  const percent = Math.round((correct / total) * 100);
  const elapsed = formatQuizTime(Math.floor((Date.now() - quizStartTime) / 1000));
  const level = quizLevel(percent);
  const roundNumber = quizHistory.length + 1;
  quizHistory.push({ round: roundNumber, correct, total, percent, time: elapsed });

  quizResults.innerHTML = "";

  const title = document.createElement("h3");
  title.className = "quiz-results-title";
  title.textContent = "🎉 สรุปผลแบบทดสอบ — รอบที่ " + roundNumber;
  quizResults.appendChild(title);

  const stats = document.createElement("div");
  stats.className = "quiz-stats";
  stats.appendChild(buildQuizStat(correct + " / " + total, "คะแนนรวม"));
  stats.appendChild(buildQuizStat(percent + "%", "เปอร์เซ็นต์"));
  stats.appendChild(buildQuizStat("✔ " + correct, "ตอบถูก"));
  stats.appendChild(buildQuizStat("✘ " + wrong, "ตอบผิด/ไม่ได้ตอบ"));
  stats.appendChild(buildQuizStat("⏱ " + elapsed, "เวลาที่ใช้"));
  quizResults.appendChild(stats);

  const banner = document.createElement("div");
  banner.className = "quiz-level " + level.cls;
  banner.textContent = level.emoji + " " + level.title + " — " + level.note;
  quizResults.appendChild(banner);

  const reviewList = document.createElement("div");
  reviewList.className = "quiz-review-list";
  quizItems.forEach((item) => {
    const isCorrect = item.chosen !== null && item.options[item.chosen].isCorrect;
    const target = quizReviewTargets[item.question.topic];

    const reviewItem = document.createElement("div");
    reviewItem.className = "quiz-review-item";

    const chips = document.createElement("div");
    chips.className = "quiz-review-chips";
    const topicChip = document.createElement("span");
    topicChip.className = "quiz-chip quiz-chip-topic";
    topicChip.textContent = quizTopicLabels[item.question.topic];
    const resultChip = document.createElement("span");
    if (item.chosen === null) {
      resultChip.className = "quiz-chip quiz-chip-wrong";
      resultChip.textContent = "ยังไม่ได้ตอบ";
    } else if (isCorrect) {
      resultChip.className = "quiz-chip quiz-chip-correct";
      resultChip.textContent = "ตอบถูก";
    } else {
      resultChip.className = "quiz-chip quiz-chip-wrong";
      resultChip.textContent = "ตอบผิด";
    }
    chips.appendChild(topicChip);
    chips.appendChild(resultChip);
    reviewItem.appendChild(chips);

    const questionText = document.createElement("p");
    questionText.className = "quiz-review-question";
    questionText.textContent = item.question.question;
    reviewItem.appendChild(questionText);

    const optionsBox = document.createElement("div");
    optionsBox.className = "quiz-review-options";
    item.options.forEach((option, optionIndex) => {
      const optionRow = document.createElement("div");
      let optionClass = "quiz-review-option";
      let prefix = "";
      if (option.isCorrect) {
        optionClass += " correct";
        prefix = "✓ ";
      } else if (item.chosen === optionIndex) {
        optionClass += " wrong-chosen";
        prefix = "✗ ";
      }
      optionRow.className = optionClass;
      optionRow.textContent = prefix + option.text;
      optionsBox.appendChild(optionRow);
    });
    reviewItem.appendChild(optionsBox);

    const explanation = document.createElement("p");
    explanation.className = "quiz-review-explanation";
    explanation.textContent = "คำอธิบาย: " + item.question.explanation;
    reviewItem.appendChild(explanation);

    if (!isCorrect) {
      const link = document.createElement("a");
      link.className = "quiz-review-link";
      link.href = target.href;
      link.textContent = "📚 กลับไปทบทวน: " + target.label;
      reviewItem.appendChild(link);
    }

    reviewList.appendChild(reviewItem);
  });
  quizResults.appendChild(reviewList);

  const actions = document.createElement("div");
  actions.className = "quiz-results-actions";

  const note = document.createElement("p");
  note.className = "quiz-round-note";
  note.textContent = "เล่นไปแล้ว " + quizHistory.length + " รอบ · คะแนนสูงสุด " + quizBestCorrect() + " / " + quizRoundSize + " · เล่นได้ไม่จำกัดรอบ";
  actions.appendChild(note);

  const playAgainButton = document.createElement("button");
  playAgainButton.type = "button";
  playAgainButton.className = "quiz-start-button";
  playAgainButton.textContent = "🔁 PLAY AGAIN — เล่นรอบใหม่";
  playAgainButton.addEventListener("click", () => {
    if (quizUnusedIds.length >= quizRoundSize) {
      startQuiz();
    } else {
      updateQuizIntro();
      showQuizStage("intro");
    }
  });
  actions.appendChild(playAgainButton);

  const historyButton = document.createElement("button");
  historyButton.type = "button";
  historyButton.className = "quiz-nav-button";
  historyButton.textContent = "📜 ดูประวัติและหน้าคำแนะนำ";
  historyButton.addEventListener("click", () => {
    updateQuizIntro();
    showQuizStage("intro");
  });
  actions.appendChild(historyButton);

  quizResults.appendChild(actions);

  showQuizStage("results");
  quizResults.scrollIntoView({ behavior: "smooth" });
}

function quizBestCorrect() {
  let best = 0;
  quizHistory.forEach((record) => {
    if (record.correct > best) {
      best = record.correct;
    }
  });
  return best;
}

function updateQuizIntro() {
  quizTotalIntro.textContent = String(quizBank.length);
  quizPoolInfo.textContent = "คำถามใหม่ที่ยังไม่ถูกใช้ " + quizUnusedIds.length + " จาก " + quizBank.length + " ข้อ · แต่ละรอบใช้ " + quizRoundSize + " ข้อ";
  if (quizHistory.length > 0) {
    quizHistorySummary.hidden = false;
    quizHistorySummary.textContent = "เล่นไปแล้ว " + quizHistory.length + " รอบ · คะแนนสูงสุด " + quizBestCorrect() + " / " + quizRoundSize;
    quizHistoryList.hidden = false;
    quizHistoryList.innerHTML = "";
    quizHistory.forEach((record) => {
      const item = document.createElement("li");
      item.textContent = "รอบที่ " + record.round + " · " + record.correct + " / " + record.total + " ข้อ (" + record.percent + "%) · ⏱ " + record.time;
      quizHistoryList.appendChild(item);
    });
  } else {
    quizHistorySummary.hidden = true;
    quizHistoryList.hidden = true;
  }
  const sufficient = quizUnusedIds.length >= quizRoundSize;
  quizPoolWarning.hidden = sufficient;
  quizPoolLeft.textContent = String(quizUnusedIds.length);
  quizStartButton.disabled = !sufficient;
}

quizResetPoolButton.addEventListener("click", () => {
  quizUnusedIds = quizBank.map((question) => question.id);
  quizHistory.length = 0;
  updateQuizIntro();
});

quizStartButton.addEventListener("click", startQuiz);

quizPrevButton.addEventListener("click", () => {
  if (quizCurrent > 0) {
    quizCurrent -= 1;
    renderQuizQuestion();
  }
});

quizNextButton.addEventListener("click", () => {
  if (quizCurrent < quizItems.length - 1) {
    quizCurrent += 1;
    renderQuizQuestion();
  } else {
    submitQuiz();
  }
});

async function loadQuizBank() {
  const response = await fetch("/api/quizzes");
  if (!response.ok) {
    throw new Error("โหลดคำถามไม่สำเร็จ");
  }
  quizBank = await response.json();
  quizUnusedIds = quizBank.map((question) => question.id);
}

async function initQuizBank() {
  showQuizStage("intro");
  try {
    await loadQuizBank();
  } catch {
    quizPoolInfo.textContent = "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองรัน npm run dev แล้วรีเฟรชอีกครั้ง";
    return;
  }
  updateQuizIntro();
}

initQuizBank();

const quizLibraryForm = document.getElementById("quiz-library-form");
const quizLibraryTitle = document.getElementById("quiz-library-title");
const quizLibraryCategory = document.getElementById("quiz-library-category");
const quizLibraryMessage = document.getElementById("quiz-library-message");
const quizLibraryList = document.getElementById("quiz-library-list");

function fillQuizLibraryCategories() {
  animalCategories.forEach((category) => {
    if (category.key === "all") {
      return;
    }
    const option = document.createElement("option");
    option.value = category.key;
    option.textContent = category.label;
    quizLibraryCategory.appendChild(option);
  });
}

function showQuizLibraryMessage(text) {
  quizLibraryMessage.textContent = text;
  quizLibraryMessage.hidden = text === "";
}

async function loadQuizLibrary() {
  const response = await fetch("/api/library");
  if (!response.ok) {
    throw new Error("โหลดรายการไม่สำเร็จ");
  }
  return response.json();
}

async function renderQuizLibrary() {
  quizLibraryList.innerHTML = "";
  let quizzes = [];
  try {
    quizzes = await loadQuizLibrary();
  } catch {
    quizLibraryList.innerHTML = "";
    const error = document.createElement("p");
    error.className = "quiz-library-empty";
    error.textContent = "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองรัน npm run dev แล้วรีเฟรชอีกครั้ง";
    quizLibraryList.appendChild(error);
    return;
  }
  if (quizzes.length === 0) {
    const empty = document.createElement("p");
    empty.className = "quiz-library-empty";
    empty.textContent = "ยังไม่มีแบบทดสอบในคลัง เพิ่มอันแรกได้เลย";
    quizLibraryList.appendChild(empty);
    return;
  }
  quizzes.forEach((quiz) => {
    const item = document.createElement("div");
    item.className = "quiz-library-item";

    const info = document.createElement("div");
    info.className = "quiz-library-info";
    const name = document.createElement("span");
    name.className = "quiz-library-name" + (quiz.done ? " done" : "");
    name.textContent = quiz.title;
    const badge = document.createElement("span");
    badge.className = "quiz-library-badge";
    badge.textContent = categoryLabel(quiz.category);
    info.appendChild(name);
    info.appendChild(badge);

    const actions = document.createElement("div");
    actions.className = "quiz-library-actions";

    const doneButton = document.createElement("button");
    doneButton.type = "button";
    doneButton.className = "quiz-library-button";
    doneButton.textContent = quiz.done ? "↩ ยังไม่เสร็จ" : "✓ ทำเสร็จแล้ว";
    doneButton.addEventListener("click", async () => {
      await fetch("/api/library/" + quiz.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !quiz.done }),
      });
      renderQuizLibrary();
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "quiz-library-button danger";
    deleteButton.textContent = "🗑 ลบ";
    deleteButton.addEventListener("click", async () => {
      await fetch("/api/library/" + quiz.id, { method: "DELETE" });
      renderQuizLibrary();
    });

    actions.appendChild(doneButton);
    actions.appendChild(deleteButton);

    item.appendChild(info);
    item.appendChild(actions);
    quizLibraryList.appendChild(item);
  });
}

quizLibraryForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = quizLibraryTitle.value.trim();
  if (!title) {
    showQuizLibraryMessage("กรอกชื่อแบบทดสอบก่อน");
    return;
  }
  const response = await fetch("/api/library", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, category: quizLibraryCategory.value }),
  });
  if (response.status === 201) {
    quizLibraryTitle.value = "";
    showQuizLibraryMessage("เพิ่มแบบทดสอบใหม่เข้าคลังแล้ว");
  } else {
    const data = await response.json().catch(() => ({}));
    showQuizLibraryMessage(data.error ?? "เพิ่มไม่สำเร็จ");
  }
  renderQuizLibrary();
});

fillQuizLibraryCategories();
renderQuizLibrary();
