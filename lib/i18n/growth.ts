import type { Side } from "../whatif";
import type { Lang } from "./index";

type Words = { name: string; label: string; axis: string; now: string; y: string; own: string; shared: string; year: string; schools: string; changed: string; result: Record<Side, string>; threshold: string; action: string; table: string; head: string[]; note: string };
export const GROWTH_TEXT: Record<Lang, Words> = {
  ms: {
    name: "Peluasan: berapa sekolah dalam lima tahun?", label: "Laluan ilustrasi. Bukan sasaran atau rancangan yang diluluskan.", axis: "Sekolah pada tahun kelima", now: "Andaian asal {x} sekolah", y: "Kos terkumpul sejak tahun pertama", own: "A. Milik sekolah", shared: "B. Hab dikongsi", year: "Tahun {n}", schools: "{n} sekolah",
    changed: "Bermula dengan enam sekolah perintis, kemudian berkembang kepada {x} sekolah pada tahun kelima.",
    result: { aLower: "Kos lima tahun: hab dikongsi {b}, iaitu {gap} lebih tinggi daripada milik sekolah.", equal: "Kos lima tahun sama: {b}.", bLower: "Kos lima tahun: hab dikongsi {b}, iaitu {gap} lebih rendah daripada milik sekolah. Ini perbezaan ilustrasi, bukan penjimatan." },
    threshold: "RM50,000 hanya untuk perintis. Tahun kelima sahaja memerlukan {year5} di bawah hab dikongsi. Setiap hab perlu melayani lebih daripada 15 sekolah.",
    action: "Jadikan setiap tahun satu pintu keputusan. Luaskan hanya jika bukti pembelajaran, akses pedalaman dan lapan syarat operasi dipenuhi.",
    table: "Laluan pertumbuhan tahun demi tahun", head: ["Tahun", "Sekolah", "Hab", "Kit", "Kos tahun itu (B)", "Terkumpul A", "Terkumpul B"],
    note: "Andaian: 10%, 30%, 60% dan 100% pertumbuhan menjelang tahun 2 hingga 5; 20 sekolah dan tiga kit bagi setiap hab; kos seunit sama seperti model asal. Kos latihan, penilaian dan inflasi tidak termasuk. Model ini mengira satu tahun penuh dengan tiga kit pada tahun pertama; perintis hanya tiga bulan dengan dua kit.",
  },
  en: {
    name: "Growth: how many schools within five years?", label: "An illustrative path. Not an approved target or plan.", axis: "Schools in year five", now: "Original assumption {x} schools", y: "Cumulative cost since year one", own: "A. School-owned", shared: "B. Shared hubs", year: "Year {n}", schools: "{n} schools",
    changed: "Starts with six pilot schools, then grows to {x} schools in year five.",
    result: { aLower: "Five-year cost: shared hubs {b}, which is {gap} more than school-owned.", equal: "The five-year cost is the same: {b}.", bLower: "Five-year cost: shared hubs {b}, which is {gap} less than school-owned. This is an illustrative difference, not a saving." },
    threshold: "RM50,000 covers the pilot only. Year five alone needs {year5} under shared hubs. Each hub must serve more than 15 schools.",
    action: "Make every year a decision gate. Expand only when learning evidence, remote access and the eight operating conditions are in place.",
    table: "Growth path, year by year", head: ["Year", "Schools", "Hubs", "Kits", "Cost that year (B)", "Cumulative A", "Cumulative B"],
    note: "Assumptions: 10%, 30%, 60% and 100% of the growth by years 2 to 5; 20 schools and three kits for each hub; unit costs as in the original model. Training, evaluation and inflation are not included. This model counts a full first year with three kits; the pilot is only three months with two.",
  },
};
