import {
  BookOpen,
  Database,
  FileText,
  Globe,
  History,
  LayoutDashboard,
  Map,
  MessageSquare,
  Radio,
  Share2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
  /** The question this page answers. Shown in the mobile menu only. */
  purpose: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/**
 * Four questions, in the order an operator actually asks them:
 * what is happening → where does the data come from → what is it connected to
 * → what do I do about it. Each one is its own page.
 */
export const NAV: NavGroup[] = [
  {
    label: 'Situasi',
    items: [
      { path: 'ringkasan', label: 'Ringkasan', icon: LayoutDashboard, purpose: 'Apa yang terjadi sekarang?' },
      { path: 'sentimen', label: 'Radar Sentimen', icon: MessageSquare, purpose: 'Bagaimana opini publik & narasi medsos?' },
      { path: 'webserver', label: 'Proteksi Web Gov', icon: Globe, purpose: 'Status server web pemerintah & militer?' },
      { path: 'peta', label: 'Peta Komando', icon: Map, purpose: 'Di wilayah mana?' },
      { path: 'ancaman', label: 'Daftar Ancaman', icon: ShieldAlert, purpose: 'Insiden mana yang paling gawat?' },
    ],
  },
  {
    label: 'Data',
    items: [
      { path: 'sumber', label: 'Sumber Data', icon: Database, purpose: 'Datanya dari alat apa?' },
      { path: 'aliran', label: 'Aliran Real-Time', icon: Radio, purpose: 'Apa yang masuk detik ini?' },
    ],
  },
  {
    label: 'Analisis',
    items: [
      { path: 'korelasi', label: 'Korelasi Graf', icon: Share2, purpose: 'Siapa dalangnya?' },
      { path: 'sitrep', label: 'Laporan SITREP', icon: FileText, purpose: 'Apa isi laporan resminya?' },
    ],
  },
  {
    label: 'Tindakan',
    items: [
      { path: 'komando', label: 'Meja Komando', icon: ShieldCheck, purpose: 'Apa yang harus dieksekusi?' },
      { path: 'riwayat', label: 'Riwayat Tindakan', icon: History, purpose: 'Apa yang sudah dikirim?' },
    ],
  },
];

export const HELP_ITEM: NavItem = {
  path: 'panduan',
  label: 'Panduan Singkat',
  icon: BookOpen,
  purpose: 'Bagaimana cara pakainya?',
};

export const ALL_NAV_ITEMS: NavItem[] = [...NAV.flatMap((g) => g.items), HELP_ITEM];

export const DEFAULT_ROUTE = 'ringkasan';

export const titleFor = (path: string) =>
  ALL_NAV_ITEMS.find((i) => i.path === path)?.label ?? 'Kartika Nexus';
