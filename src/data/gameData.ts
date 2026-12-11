import { MelodyTrack, QuizQuestion, SlideItem } from "../types";

export const SLIDES: SlideItem[] = [
  {
    id: "intro",
    kind: "intro",
    badge: "IDŹ W WIERZE • WIGILIJKA",
    title: "GRA PREZENTOWA",
    highlight: "13–36 LAT • CHAOS & ŚMIECH",
    body: "Nic nie jest pewne do samego końca!",
    mood: "horizon",
  },
  {
    id: "rules",
    kind: "rules",
    badge: "JAK GRAMY?",
    title: "TRZY ZASADY WIECZORU",
    body: "Każdy wybiera, w co się angażuje",
    mood: "bordo",
  },
  {
    id: "qr-join",
    kind: "qr_join",
    badge: "ZESKANUJ TERAZ",
    title: "DOŁĄCZ DO GRY",
    highlight: "PIERWSI ZGARNIAJĄ BONUS!",
    body: "Skanujesz QR → wpisujesz nick → czekasz na Quiz!",
    mood: "green",
  },
  // 1
  {
    id: "step-1",
    orderNumber: 1,
    kind: "komunikat",
    badge: "KOMUNIKAT #1",
    title: "TWEEN FOR THE WIN!",
    highlight: "ROZGRZEWKA PRZED STARTEM",
    body: "Jeśli jesteś w Tweensach — możesz wziąć prezent zanim zaczniemy grę!",
    durationSeconds: 60,
    art: "tweens",
    mood: "bordo",
  },
  // 2
  {
    id: "step-2",
    orderNumber: 2,
    kind: "bingo_rush",
    badge: "MINIGIERKA #1 • 5 MIN",
    title: "BINGO RUSH",
    highlight: "SPRAWDŹ POD KRZESŁEM!",
    body: "Nowa liczba leci co 2–3 sekundy. Masz BINGO? Biegnij na scenę!",
    durationSeconds: 300,
    mood: "green",
  },
  // 3
  {
    id: "step-3",
    orderNumber: 3,
    kind: "komunikat",
    badge: "KOMUNIKAT #2",
    title: "LEGENDARY!",
    highlight: "KALENDARZ ADWENTOWY",
    body: "Jeśli w dzisiejszym kalendarzu adwentowym gry Daily Read wylosowałeś prezent z grupy Legendary, weź dodatkowy prezent!",
    durationSeconds: 30,
    art: "legendary",
    mood: "bordo",
  },
  // 4
  {
    id: "step-4",
    orderNumber: 4,
    kind: "komunikat",
    badge: "KOMUNIKAT #3",
    title: "MŁODSZE RODZEŃSTWO",
    highlight: "CZAS SIĘ PODZIELIĆ",
    body: "Jeśli masz młodsze rodzeństwo, to wiesz, jak się dzielić! Jest ktoś z twojego rodzeństwa na sali? Oddaj mu prezent!",
    durationSeconds: 30,
    art: "siblings",
    mood: "horizon",
  },
  // 5
  {
    id: "step-5",
    orderNumber: 5,
    kind: "jaka_to_melodia",
    badge: "MINIGIERKA #2 • 5 MIN",
    title: "JAKA TO MELODIA?",
    highlight: "SPRINT + DZWONECZEK",
    body: "Kto pierwszy wybiegnie na scenę, zadzwoni i poda odpowiedź — zgarnia prezent! (+BONUS za tytuł i wykonawcę)",
    durationSeconds: 300,
    mood: "green",
  },
  // 6
  {
    id: "step-6",
    orderNumber: 6,
    kind: "komunikat",
    badge: "KOMUNIKAT #4",
    title: "CZERWONY ALARM!",
    highlight: "WYMIANA OBOWIĄZKOWA",
    body: "Jeśli masz na sobie coś czerwonego lub bordowego — zamień się prezentem z kimś, kto nie ma na sobie żadnego z tych kolorów!",
    durationSeconds: 30,
    art: "red_outfit",
    mood: "bordo",
  },
  // 7
  {
    id: "step-7",
    orderNumber: 7,
    kind: "komunikat",
    badge: "KOMUNIKAT #5",
    title: "KAMIEŃ, PAPIER, NOŻYCE!",
    highlight: "POJEDYNEK Z PROWADZĄCYM",
    body: "Jeśli wygrasz z prowadzącym — weź prezent od wybranej przez ciebie osoby!",
    durationSeconds: 30,
    art: "rps",
    mood: "horizon",
  },
  // 8
  {
    id: "step-8",
    orderNumber: 8,
    kind: "quiz_qr",
    badge: "MINIGIERKA #3 • 5 MIN",
    title: "RAPID QUIZ + QR",
    highlight: "TOP 10 = PREZENT • TOP 3 = 2 PREZENTY",
    body: "Ekspresowe pytania na telefonie! Liczy się wiedza i refleks!",
    durationSeconds: 300,
    mood: "green",
  },
  // 9
  {
    id: "step-9",
    orderNumber: 9,
    kind: "komunikat",
    badge: "KOMUNIKAT #6",
    title: "KARA DLA SPÓŹNIALSKICH",
    highlight: "ZAKUPY NA OSTATNIĄ CHWILĘ?",
    body: "Oddaj prezent osobie po twojej LEWEJ stronie, jeśli swój prezent kupiłeś dopiero dzisiaj!",
    durationSeconds: 30,
    art: "latecomer",
    mood: "bordo",
  },
  // 10
  {
    id: "step-10",
    orderNumber: 10,
    kind: "komunikat",
    badge: "KOMUNIKAT #7",
    title: "PECHOWE IMIONA: S, M, P",
    highlight: "POLOWANIE NA PREZENTY",
    body: "Weź prezent komuś, kogo imię zaczyna się na S, M lub P! (Jeśli twoje imię się tak zaczyna — nie możesz wziąć)",
    durationSeconds: 30,
    art: "unlucky_letters",
    mood: "horizon",
  },
  // 11
  {
    id: "step-11",
    orderNumber: 11,
    kind: "rzucanie_kostka",
    badge: "MINIGIERKA #4 • 5 MIN",
    title: "RZUCANIE KOSTKĄ",
    highlight: "DO WYCZERPANIA ZAPASÓW!",
    body: "Rzucacie przy stolikach po kolei! Wyrzucisz liczbę z ekranu → biegniesz po prezent!",
    durationSeconds: 300,
    mood: "green",
  },
  // 12
  {
    id: "step-12",
    orderNumber: 12,
    kind: "komunikat",
    badge: "KOMUNIKAT #8",
    title: "PREZENTOWE ZAMIESZANIE!",
    highlight: "ROTACJA PRZY STOLIKU",
    body: "Wszystkie prezenty przy waszym stoliku przesuwają się o JEDNĄ osobę w PRAWO!",
    durationSeconds: 30,
    art: "table_shift",
    mood: "bordo",
  },
  // 13
  {
    id: "step-13",
    orderNumber: 13,
    kind: "komunikat",
    badge: "KOMUNIKAT #9 • FINAŁ",
    title: "NIKT NIE WRACA Z PUSTYMI RĘKAMI",
    highlight: "OSTATNIA ZASADA WIECZORU",
    body: "Jeśli masz więcej niż 1 prezent — oddaj prezent komuś, kto nie ma żadnego!",
    durationSeconds: 30,
    art: "share_extra",
    mood: "horizon",
  },
  {
    id: "finale",
    kind: "finale",
    badge: "IDŹ W WIERZE",
    title: "WESOŁYCH ŚWIĄT!",
    highlight: "MOŻECIE OTWIERAĆ PREZENTY 🎁",
    body: "Dzięki za wspólną zabawę na Wigilijce!",
    mood: "horizon",
  },
];

export const BONUS_KOMUNIKATY: SlideItem[] = [
  {
    id: "bonus-screen-time",
    kind: "komunikat",
    badge: "KOMUNIKAT BONUSOWY",
    title: "DETOKS TELEFONOWY!",
    highlight: "POKAŻ CZAS EKRANOWY",
    body: "Jeśli twój średni dzienny czas ekranowy w telefonie wynosi w tym tygodniu ponad 5 godzin — oddaj prezent wybranej osobie!",
    durationSeconds: 30,
    art: "screen_time",
    mood: "bordo",
  },
  {
    id: "bonus-staring",
    kind: "komunikat",
    badge: "KOMUNIKAT BONUSOWY",
    title: "KONKURS NA NIEMRUGANIE!",
    highlight: "POJEDYNEK 1 NA 1",
    body: "Wybierz osobę, z którą zagrasz w konkurs na niemruganie — jeśli wygrasz, weź od niej prezent!",
    durationSeconds: 30,
    art: "staring_contest",
    mood: "horizon",
  },
];

const base = {
  options: ["", "", "", ""] as [string, string, string, string],
  correctIndex: 0 as const,
  category: "Wigilijka" as const,
  timeSeconds: 25,
};
const JUNIORS_J_MASK = `${import.meta.env.BASE_URL}event/juniors-j.svg`;
const PILCH_FACE_CENTER = { x: 0.559, y: 0.2309 };

export const DEFAULT_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    ...base,
    id: "geo-santa",
    kind: "geo",
    question: "Gdzie znajduje się ta świąteczna wioska?",
    imageUrl: `${import.meta.env.BASE_URL}santa-village.jpg`,
    imageLabel: "Rozpoznaj miejsce ze zdjęcia",
    imageCredit: "Fot. Floppyjb / Wikimedia Commons · CC BY-SA 4.0",
    imageSource:
      "https://commons.wikimedia.org/wiki/File:Santa_Claus_Village.jpg",
    target: { lat: 66.54364, lng: 25.84762 },
    answerLabel: "Wioska Świętego Mikołaja, Rovaniemi, Finlandia",
    tolerance: 2000,
    sourceUrl:
      "https://santaclausvillage.info/info-and-tips/getting-here-and-moving-around/",
  },
  {
    ...base,
    id: "order-bible",
    kind: "order",
    question: "Ułóż projekty biblijne od najwcześniejszego do najpóźniejszego.",
    items: [
      "33 AD",
      "Kazanie na Górze",
      "Operacja: Gibraltar",
      "Kim jesteś, Panie?",
      "Służ Bogu – z całego swojego serca",
      "Ladder to Heaven",
    ],
    target: [0, 1, 2, 3, 4, 5],
    timeSeconds: 35,
  },
  {
    ...base,
    id: "number-songs",
    kind: "number",
    question:
      "Na oko: ile pieśni lub kolęd zaśpiewano dziś do tej pory na scenie? Liczą się tylko aranżacje z chórkiem lub solistami.",
    min: 0,
    max: 20,
    step: 1,
    target: 5,
    tolerance: 10,
    answerLabel: "5 pieśni i kolęd",
  },
  {
    ...base,
    id: "color-juniors",
    kind: "color",
    question: "Jaki kolor ma litera J w logo Juniors?",
    imageUrl: JUNIORS_J_MASK,
    logoBackdrop: `${import.meta.env.BASE_URL}event/juniors-rest.png`,
    target: "#ee603c",
    answerLabel: "Koralowy pomarańcz",
  },
  {
    ...base,
    id: "spot-group",
    kind: "spot",
    question: "Znajdź Pawła Pilcha. Zaznacz środek jego twarzy.",
    imageUrl: `${import.meta.env.BASE_URL}event/group.webp`,
    target: PILCH_FACE_CENTER,
    tolerance: 0.095,
    answerLabel: "Paweł Pilch",
    timeSeconds: 30,
  },
];

const REPLACED_QUESTIONS: Record<string, string> = {
  "order-evening": "order-bible",
  "number-gifts": "number-songs",
  "color-logo": "color-juniors",
  "spot-star": "spot-group",
};
export function eventQuestions(questions: QuizQuestion[]): QuizQuestion[] {
  return questions
    .filter((q) => q.kind !== "zoom")
    .map((q) => {
      const replacement = DEFAULT_QUIZ_QUESTIONS.find(
        (next) => next.id === REPLACED_QUESTIONS[q.id],
      );
      if (replacement) return replacement;
      if (
        q.id === "color-juniors" &&
        q.imageUrl?.endsWith("/event/juniors-j.png")
      ) {
        return { ...q, imageUrl: JUNIORS_J_MASK };
      }
      if (q.id === "spot-group" && q.imageUrl?.endsWith("/event/group.webp")) {
        const previous = q.target as { x: number; y: number } | undefined;
        if (previous?.x === 0.5657 && previous.y === 0.2305) {
          return { ...q, target: PILCH_FACE_CENTER };
        }
      }
      return q;
    });
}

export const DEFAULT_MELODY_TRACKS: MelodyTrack[] = [
  {
    id: "m1",
    title: "Last Christmas",
    artist: "Wham!",
    hint: "Klasyk lat 80., bez którego nie ma grudnia",
    startMode: "Od początku",
    startSeconds: 0,
  },
  {
    id: "m2",
    title: "All I Want for Christmas Is You",
    artist: "Mariah Carey",
    hint: "Wysokie dźwięki i dzwoneczki od pierwszych sekund",
    startMode: "Od środka",
    startSeconds: 52,
  },
  {
    id: "m3",
    title: "Santa Tell Me",
    artist: "Ariana Grande",
    hint: "Młodzieżowy świąteczny hit pop",
    startMode: "Od początku",
    startSeconds: 0,
  },
  {
    id: "m4",
    title: "Cicha noc",
    artist: "Kolęda tradycyjna",
    hint: "Najbardziej znana kolęda na świecie",
    startMode: "Od środka",
    startSeconds: 30,
  },
  {
    id: "m5",
    title: "Rockin’ Around the Christmas Tree",
    artist: "Brenda Lee",
    hint: "Scena z „Kevina samego w domu”!",
    startMode: "Od początku",
    startSeconds: 0,
  },
];

export const PLAYER_AVATARS = [
  "🎄",
  "🎁",
  "⭐",
  "🦌",
  "🍪",
  "🔥",
  "❄️",
  "🔔",
  "🧦",
  "⛄",
];
