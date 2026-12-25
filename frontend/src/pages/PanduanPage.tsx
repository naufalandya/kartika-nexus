import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardBody, CardHead } from '../components/ui/Card';
import { navigate } from '../lib/router';

const STEPS = [
  {
    n: '01',
    title: 'Masalahnya: dua ruang yang tidak saling bicara',
    body: 'Tim jaringan memantau server, tim penerangan memantau medsos. Dalam 23 menit hoaks sudah viral sebelum militer merespons.',
    image: '/images/slide1_photo.jpg',
  },
  {
    n: '02',
    title: 'Data masuk dari alat fisik di lapangan',
    body: 'Router markas, panel trafo SCADA, modem satelit perbatasan, dan radar medsos mengirim log ke satu tempat.',
    image: '/images/slide2_photo.jpg',
    link: { path: 'sumber', label: 'Lihat Sumber Data' },
  },
  {
    n: '03',
    title: 'Korelasi membuktikan satu dalang',
    body: 'Pemadaman di markas dan ledakan tagar hoaks terpaut 12 detik — bukti keduanya digerakkan pengendali yang sama.',
    image: '/images/slide3_photo.jpg',
    link: { path: 'korelasi', label: 'Buka Korelasi Graf' },
  },
  {
    n: '04',
    title: 'Eksekusi serentak di satu meja',
    body: 'Blokir IP di router, isolasi alat yang diserang, dan terbitkan klarifikasi resmi — semua tercatat di berita acara.',
    image: '/images/slide4_photo.jpg',
    link: { path: 'komando', label: 'Buka Meja Komando' },
  },
];

const FAQ = [
  {
    q: 'Kenapa ada label “Mode contoh”?',
    a: 'Label itu muncul ketika backend di port 8088 tidak merespons. Angka yang tampil adalah data contoh, bukan telemetri nyata.',
  },
  {
    q: 'Apa bedanya Daftar Ancaman dan Aliran Real-Time?',
    a: 'Daftar Ancaman menyaring insiden penting dari seluruh wilayah. Aliran Real-Time menampilkan semua paket mentah dari satu alat.',
  },
  {
    q: 'Di mana tombol untuk memblokir serangan?',
    a: 'Di Meja Komando, tab “Aksi otomatis”. Untuk memutus satu alat, gunakan tab “Isolasi alat”.',
  },
];

export function PanduanPage() {
  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        eyebrow="Bantuan"
        title="Panduan Singkat"
        lead="Empat langkah untuk memahami sistem ini, satu kartu per langkah."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {STEPS.map((s) => (
          <Card key={s.n} className="overflow-hidden flex flex-col">
            <img
              src={s.image}
              alt=""
              loading="lazy"
              width={960}
              height={540}
              className="w-full aspect-[16/9] object-cover border-b border-line bg-canvas"
            />
            <CardBody className="flex-1 flex flex-col">
              <span className="eyebrow">Langkah {s.n}</span>
              <h2 className="mt-1.5">{s.title}</h2>
              <p className="text-base text-ink-soft mt-2 flex-1">{s.body}</p>
              {s.link && (
                <button
                  type="button"
                  onClick={() => navigate(s.link!.path)}
                  className="btn btn-sm btn-quiet mt-4 self-start"
                >
                  {s.link.label}
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
              )}
            </CardBody>
          </Card>
        ))}
      </div>

      <Card>
        <CardHead title="Pertanyaan yang sering muncul" />
        <CardBody>
          <dl className="divide-y divide-line">
            {FAQ.map((f) => (
              <div key={f.q} className="py-4 first:pt-0 last:pb-0">
                <dt className="text-base font-semibold">{f.q}</dt>
                <dd className="text-base text-ink-soft mt-1">{f.a}</dd>
              </div>
            ))}
          </dl>
        </CardBody>
      </Card>
    </div>
  );
}
