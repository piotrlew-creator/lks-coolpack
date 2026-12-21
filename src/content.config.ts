/*
  Kolekcje treści strony.
  Każdy zawodnik, członek sztabu i sponsor to osobny plik .md
  w folderze src/content/... — dodanie lub usunięcie pliku
  automatycznie zmienia siatkę składu, stronę sztabu i sponsorów.
*/
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { LIGI, POZIOMY_SPONSORA, POZYCJE } from "./lib/consts";


const zawodnicy = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/zawodnicy" }),
  schema: ({ image }) =>
    z.object({
      imie: z.string(),
      nazwisko: z.string(),
      numer: z.number().int().min(0).max(99),
      pozycje: z.array(z.enum(POZYCJE)).min(1), // jedna lub dwie, np. ["Rozgrywający", "Rzucający"]
      wzrost: z.number().int().optional(), // w cm, np. 201
      dataUrodzenia: z.coerce.date().optional(), // RRRR-MM-DD
      narodowosc: z.string().optional(), // kod kraju: PL, US, LT… (nazwa pokaże się w obu językach)
      kapitan: z.boolean().default(false),
      zdjecie: image().optional(), // zdjęcie na stronę zawodnika, pion 4:5 (np. 1600×2000)
      kafel: image().optional(), // zdjęcie na kafel w składzie, pion 3:4 (np. 900×1200)
      // Opis zawodnika w obu językach (akapity rozdzielone pustą linią)
      opis: z.string().default(""),
      opisEn: z.string().default(""),
      // Kariera w Polsce (od najnowszego sezonu). liga: EKS = ekstraklasa, 1L, 2L, 3L
      kariera: z
        .array(z.object({ sezon: z.string(), klub: z.string(), liga: z.enum(LIGI) }))
        .default([]),
    }),
});

const sztab = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/sztab" }),
  schema: ({ image }) =>
    z.object({
      imie: z.string(),
      nazwisko: z.string(),
      funkcja: z.string(), // np. "Trener główny"
      funkcjaEn: z.string().default(""), // np. "Head coach"
      opis: z.string().default(""),
      opisEn: z.string().default(""),
      kolejnosc: z.number().int().default(50), // mniejsza liczba = wyżej
      zdjecie: image().optional(),
    }),
});


const sponsorzy = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/sponsorzy" }),
  schema: ({ image }) =>
    z.object({
      nazwa: z.string(),
      poziom: z.enum(POZIOMY_SPONSORA),
      link: z.url().optional(),
      logo: image().optional(), // kolorowe logo (jasne tło)
      logoMono: image().optional(), // białe logo do stopki i ciemnego motywu
      kolejnosc: z.number().int().default(50),
    }),
});

/*
  Aktualności — własne wpisy Klubu. Jeden plik = jeden wpis w obu językach.
  Nazwa pliku = adres wpisu, np. 2026-11-18-kotwica.md → /aktualnosci/2026-11-18-kotwica/
*/
const aktualnosci = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/aktualnosci" }),
  schema: ({ image }) =>
    z.object({
      tytul: z.string(),
      tytulEn: z.string().default(""),
      data: z.coerce.date(), // data publikacji, RRRR-MM-DD
      lead: z.string(), // 1–2 zdania na listę wpisów
      leadEn: z.string().default(""),
      tresc: z.string().default(""), // akapity rozdzielone pustą linią
      trescEn: z.string().default(""),
      zdjecie: image().optional(),
      // Który fragment zdjęcia ma być zawsze widoczny w kafelku (kafelek przycina zdjęcie do 16:9),
      // np. "50% 10%" = środek w poziomie, blisko góry (głowa osoby na zdjęciu portretowym)
      kadr: z.string().default("50% 50%"),
      // Opcjonalnie: do kiedy wpis widać na listach (czas polski, "RRRR-MM-DDTGG:MM").
      // Potem znika ze strony startowej i z Aktualności; sam wpis zostaje pod swoim adresem.
      wygasa: z.string().optional(),
      // Opcjonalnie: wywiad (pytania i odpowiedzi) — wpis dostaje wtedy układ wywiadu
      wywiad: z
        .object({
          rozmowca: z.string(),
          inicjaly: z.string(),
          rola: z.string().default(""),
          rolaEn: z.string().default(""),
          zawodnik: z.string().optional(), // slug zawodnika → link do jego profilu
          autor: z.string().default(""),
          autorEn: z.string().default(""),
          cytat: z.string().optional(), // wyróżniony cytat w środku wywiadu
          cytatEn: z.string().optional(),
          cytatPo: z.number().default(99), // po którym pytaniu pokazać cytat
          // pEn/oEn = tłumaczenie na stronę angielską (bez nich strona EN pokazuje wywiad po polsku)
          pytania: z.array(z.object({ p: z.string(), o: z.string(), pEn: z.string().optional(), oEn: z.string().optional() })),
          zakonczenie: z.string().optional(),
          zakonczenieEn: z.string().optional(),
          kiedy: z.string().optional(), // notka, kiedy przeprowadzono wywiad
          kiedyEn: z.string().optional(),
        })
        .optional(),
      // Opcjonalnie: ogłoszenie z plakatem (np. trening naborowy) — plakat obok tytułu,
      // ramka z najważniejszymi informacjami i przyciski pod treścią
      ogloszenie: z
        .object({
          info: z.array(
            z.object({
              co: z.string(), // np. "Kiedy"
              coEn: z.string().default(""),
              tekst: z.string(),
              tekstEn: z.string().default(""),
              link: z.string().optional(), // mapa, telefon…
              dopisek: z.string().default(""), // np. ulica i numer pod nazwą hali
              dopisekEn: z.string().default(""),
            }),
          ),
          przyciski: z.array(z.object({ tekst: z.string(), tekstEn: z.string().default(""), adres: z.string() })).default([]),
        })
        .optional(),
      // Opcjonalnie: karta meczu we wpisie
      mecz: z
        .object({
          data: z.string(), // "2026-11-19T18:00" (czas polski)
          rywal: z.string(),
          dom: z.boolean(), // true = u siebie
          miejsce: z.string().default(""),
        })
        .optional(),
    }),
});

export const collections = { zawodnicy, sztab, sponsorzy, aktualnosci };
