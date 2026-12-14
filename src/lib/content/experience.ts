import { en } from "../i18n/en.ts";
import { id } from "../i18n/id.ts";
import type { Locale, Localized } from "../i18n/paths.ts";

export interface Organization {
  key: string;
  name: string;
  aliases?: string[];
  website?: string;
}

interface Experience {
  id: string;
  role: string;
  organization: Organization;
  start: string;
  end?: string;
  summary: Localized;
  highlights?: Localized[];
  tools?: string[];
}

export const experiences: Experience[] = [
  {
    id: "fullstack",
    role: "Fullstack Developer",
    organization: {
      key: "company_1",
      name: "Senja Solutions",
      aliases: ["Senja"],
      website: "https://senja.co.uk/",
    },
    start: "2025-12",
    summary: {
      en: "I build features and maintain existing code across the frontend and backend of several products.",
      id: "Saya mengembangkan fitur dan merawat kode di sisi frontend maupun backend untuk beberapa produk.",
    },
    highlights: [
      {
        en: "Built an AI shopping assistant that helps customers find products, compare options, and check their orders.",
        id: "Membuat asisten belanja berbasis AI yang membantu pelanggan mencari dan membandingkan produk serta mengecek pesanan.",
      },
      {
        en: "Developed account management APIs with OAuth, built a password reset flow, and set up transactional emails.",
        id: "Mengembangkan API pengelolaan akun dengan OAuth, membuat alur reset password, dan menyiapkan email transaksional.",
      },
      {
        en: "Refactored legacy code, set up multilingual content in Strapi, and customized Shopify storefronts.",
        id: "Melakukan refactoring pada kode lama, mengatur konten multibahasa di Strapi, dan menyesuaikan tampilan toko di Shopify.",
      },
    ],
    tools: ["Strapi", "Shopify Liquid", "SCSS Modules", "Vercel", "Swagger"],
  },
  {
    id: "programmer-intern",
    role: "Programmer Intern",
    organization: {
      key: "company_2",
      name: "PT Nuansa Cerah Informasi",
      aliases: ["Nuansa Cerah Informasi", "NCI"],
      website: "https://nuansa.com/",
    },
    start: "2024-07",
    end: "2024-11",
    summary: {
      en: "I built backend services for an employee performance management app using microservices, including authentication and access control.",
      id: "Saya mengembangkan backend aplikasi penilaian kinerja karyawan dengan arsitektur microservices, termasuk autentikasi dan pengaturan hak akses.",
    },
  },
  {
    id: "software-engineer-intern",
    role: "Software Engineer Intern",
    organization: {
      key: "company_3",
      name: "PT Len Industri (Persero)",
      aliases: ["PT Len Industri", "Len Industri", "PT Len"],
      website: "https://www.len.co.id/",
    },
    start: "2024-02",
    end: "2024-06",
    summary: {
      en: "I wrote unit tests, automated builds and deployments with Jenkins, and worked with the team to keep our technical documentation up to date in Confluence.",
      id: "Saya menulis unit test, mengotomatiskan proses build dan deployment dengan Jenkins, serta memperbarui dokumentasi teknis di Confluence bersama tim.",
    },
    tools: ["Jenkins", "Confluence"],
  },
  {
    id: "lab-assistant",
    role: "Laboratory Assistant",
    organization: {
      key: "institution_1",
      name: "Universitas Jenderal Achmad Yani",
      aliases: ["Unjani"],
      website: "https://www.unjani.ac.id/",
    },
    start: "2022-10",
    end: "2025-02",
    summary: {
      en: "I helped students work through exercises in Programming Algorithms and Object-Oriented Programming (OOP) labs. I also helped lecturers review lab reports.",
      id: "Saya mendampingi mahasiswa saat praktikum Algoritma Pemrograman dan Pemrograman Berorientasi Objek (OOP), serta membantu dosen menilai laporan praktikum.",
    },
  },
];

export function formatPeriod({ start, end }: Experience, lang: Locale) {
  const format = new Intl.DateTimeFormat(lang, { month: "short", year: "numeric", timeZone: "UTC" });
  const month = (value: string) => format.format(new Date(value + "-01T00:00:00Z"));
  return month(start) + " – " + (end ? month(end) : { en, id }[lang].home.present);
}
