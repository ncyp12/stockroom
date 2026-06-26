import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

// Local Malaysia items — never show stock alerts
const LOCAL_IDS = new Set(['it46', 'it48', 'it50', 'it52', 'it54', 'it56', 'it58'])

async function main() {
  // ── Users ────────────────────────────────────────────────────────────
  await prisma.user.deleteMany()
  await prisma.user.createMany({
    data: [
      { id: 'u1', email: 'admin@stockroom.app',  name: 'Admin',   password: await bcrypt.hash('Admin123!', 10), role: 'admin' },
      { id: 'u2', email: 'staff1@stockroom.app', name: 'Staff 1', password: await bcrypt.hash('Staff123!', 10), role: 'staff' },
      { id: 'u3', email: 'staff2@stockroom.app', name: 'Staff 2', password: await bcrypt.hash('Staff123!', 10), role: 'staff' },
    ],
  })

  // ── Items ─────────────────────────────────────────────────────────────
  await prisma.allocation.deleteMany()
  await prisma.item.deleteMany()

  const items = [
    { id: 'it6',  name: 'Round Discussion Table (750mm)',              group: 'Round Discussion Table',          stock: 32,  defect: 0,  cost: 175,    sell: 680,  incoming: [] },
    { id: 'it7',  name: 'Round Discussion Table (1000mm)',             group: 'Round Discussion Table',          stock: 21,  defect: 0,  cost: 175,    sell: 680,  incoming: [] },
    { id: 'it9',  name: 'Coffee Table',                                group: 'Coffee Table',                    stock: 65,  defect: 0,  cost: 255,    sell: 800,  incoming: [] },
    { id: 'it12', name: 'Common Chair',                                group: 'Common Chair',                    stock: 76,  defect: 0,  cost: 175,    sell: 530,  incoming: [{ qty: 100, eta: 'Ordered 8/5/26 eta: 18/6/26 (china shipment) 3/7/26 (reach office)' }] },
    { id: 'it13', name: 'Common Chair (Msia fabric)',                  group: 'Common Chair',                    stock: 1,   defect: 0,  cost: 175,    sell: 530,  incoming: [] },
    { id: 'it14', name: 'Common Chair (Pvc)',                          group: 'Common Chair',                    stock: 16,  defect: 0,  cost: 175,    sell: 530,  incoming: [] },
    { id: 'it16', name: 'Dinning Chair - china',                       group: 'Dinning Chair - china',           stock: 26,  defect: 1,  cost: 200,    sell: 630,  incoming: [{ qty: 100, eta: 'Ordered 8/5/26 eta: 18/6/26 (china shipment) 3/7/26 (reach office)' }] },
    { id: 'it17', name: 'Dinning Chair - china (Msia fabric)',         group: 'Dinning Chair - china',           stock: 6,   defect: 0,  cost: 200,    sell: 630,  incoming: [] },
    { id: 'it18', name: 'Dinning Chair - china (Total fabric)',        group: 'Dinning Chair - china',           stock: 32,  defect: 0,  cost: 200,    sell: 630,  incoming: [] },
    { id: 'it19', name: 'Dinning Chair - china (Pvc)',                 group: 'Dinning Chair - china',           stock: 8,   defect: 0,  cost: 200,    sell: 630,  incoming: [] },
    { id: 'it21', name: 'Service Visitor Chair',                       group: 'Service Visitor Chair',           stock: 67,  defect: 0,  cost: 430,    sell: 900,  incoming: [] },
    { id: 'it22', name: 'Service Visitor Chair (Msia - keylosophy)',   group: 'Service Visitor Chair',           stock: 0,   defect: 0,  cost: 430,    sell: 900,  incoming: [] },
    { id: 'it23', name: 'Service Visitor Chair (pvc)',                 group: 'Service Visitor Chair',           stock: 3,   defect: 0,  cost: 430,    sell: 900,  incoming: [] },
    // Lounge chairs — with proper naming
    { id: 'it25', name: 'Lounge Chair - Fabric (Total)',               group: 'Lounge Chair',                    stock: 26,  defect: 0,  cost: 410,    sell: 980,  incoming: [] },
    { id: 'it26', name: 'Lounge Chair - Fabric (Xia Zong)',            group: 'Lounge Chair',                    stock: 8,   defect: 0,  cost: 410,    sell: 980,  incoming: [] },
    { id: 'it27', name: 'Lounge Chair - Fabric (Taobao)',              group: 'Lounge Chair',                    stock: 18,  defect: 0,  cost: 410,    sell: 980,  incoming: [] },
    { id: 'it28', name: 'Lounge Chair - PU',                           group: 'Lounge Chair',                    stock: 2,   defect: 0,  cost: 410,    sell: 980,  incoming: [] },
    // Bar stools
    { id: 'it30', name: 'Bar Stool',                                   group: 'Bar Stool',                       stock: 159, defect: 11, cost: 190,    sell: 560,  incoming: [{ qty: 20, eta: 'Ordered 8/5/26 eta: 18/6/26 (china shipment) 3/7/26 (reach office)' }] },
    { id: 'it31', name: 'Bar Stool (pvc)',                             group: 'Bar Stool',                       stock: 6,   defect: 0,  cost: 190,    sell: 560,  incoming: [] },
    { id: 'it33', name: 'Staff Chair',                                 group: 'Staff Chair',                     stock: 0,   defect: 0,  cost: 133,    sell: 410,  incoming: [{ qty: 50, eta: 'Ordered 22/4/26 eta: 31/5/26' }] },
    { id: 'it35', name: 'Double Seater Sofa',                          group: 'Double Seater Sofa',              stock: 0,   defect: 0,  cost: 1186,   sell: 2100, incoming: [] },
    { id: 'it36', name: 'Double Seater Sofa (PU Sofa)',                group: 'Double Seater Sofa',              stock: 0,   defect: 0,  cost: 1186,   sell: 2100, incoming: [] },
    { id: 'it38', name: 'Digital standee',                             group: 'Digital standee',                 stock: 1,   defect: 0,  cost: 1006.5, sell: 2200, incoming: [] },
    { id: 'it40', name: 'Steel standee',                               group: 'Steel standee',                   stock: 7,   defect: 0,  cost: 140,    sell: 780,  incoming: [] },
    { id: 'it42', name: 'Low cabinet',                                 group: 'Low cabinet',                     stock: 0,   defect: 0,  cost: 364,    sell: 625,  incoming: [] },
    // Local Malaysia items (isLocal: true — no stock alert highlighting)
    { id: 'it46', name: 'CRE table',                                   group: 'CRE table',                       stock: 2,   defect: 0,  cost: 0, sell: 0, incoming: [] },
    { id: 'it48', name: 'Standing display (type 1)',                   group: 'Standing display (type 1)',       stock: 0,   defect: 0,  cost: 0, sell: 0, incoming: [] },
    { id: 'it50', name: 'High island display (type 4)',                group: 'High island display (type 4)',    stock: 0,   defect: 0,  cost: 0, sell: 0, incoming: [] },
    { id: 'it52', name: 'Mobile pedestal',                             group: 'Mobile pedestal',                 stock: 0,   defect: 0,  cost: 0, sell: 0, incoming: [] },
    { id: 'it54', name: 'L shape manager table (hatton)',              group: 'L shape manager table (hatton)',  stock: 0,   defect: 0,  cost: 0, sell: 0, incoming: [] },
    { id: 'it56', name: 'High back chair - manager chair',             group: 'High back chair - manager chair', stock: 0,   defect: 0,  cost: 0, sell: 0, incoming: [] },
    { id: 'it58', name: 'Banquet table',                               group: 'Banquet table',                   stock: 0,   defect: 0,  cost: 0, sell: 0, incoming: [] },
  ]

  for (const item of items) {
    await prisma.item.create({
      data: {
        id: item.id,
        name: item.name,
        group: item.group,
        stock: item.stock,
        defect: item.defect,
        cost: item.cost,
        sell: item.sell,
        incoming: JSON.stringify(item.incoming),
        isLocal: LOCAL_IDS.has(item.id),
      },
    })
  }

  // ── Projects ──────────────────────────────────────────────────────────
  await prisma.project.deleteMany()

  const projects: {
    id: string; name: string; address: string
    confirm: string; fulfill: string
    allocations: Record<string, number>
  }[] = [
    // Confirmed — pending fulfillment
    { id: 'pj-dunia-motors',         name: 'DUNIA MOTORS SDN BHD',                       address: 'No, 41, 40, 39, Jalan Lipis Jaya 3, Pusat Perniagaan Lipis Jaya, Kuala Lipis, Pahang.',        confirm: 'confirmed', fulfill: 'pending', allocations: {} },
    { id: 'pj-eon-4s-taiping',       name: 'EON 4S Taiping - Edaran Otomobil Nasional',   address: 'No 2, Persiaran Kerjaya, Taman Perindustrian Glenmarie, Seksyen U1, 40150 Shah Alam Selangor', confirm: 'confirmed', fulfill: 'pending', allocations: { it6: 5, it7: 1, it9: 2, it12: 9, it16: 8, it21: 5, it25: 4, it30: 9, it33: 8, it35: 2 } },
    { id: 'pj-eon-batu-pahat',       name: 'EON Batu Pahat',                              address: 'No 2, Persiaran Kerjaya, Seksyen U1M, Shah Alam',                                              confirm: 'confirmed', fulfill: 'pending', allocations: { it6: 3, it12: 10, it21: 6, it30: 8, it33: 2 } },
    { id: 'pj-fook-loi-kk',          name: 'Fook Loi - KK (Jln Lintas)',                  address: 'Jln Cenderakasih, Off Jln Lintas, Inanam, KK, Sabah',                                          confirm: 'confirmed', fulfill: 'pending', allocations: { it6: 8, it7: 1, it9: 2, it16: 32, it21: 6, it25: 4, it30: 12, it33: 8, it35: 2 } },
    { id: 'pj-juara-mulia',          name: 'JUARA MULIA SDN BHD',                         address: 'Lot PTD 148144, Jalan Pantai,80150 Johor Bahru,Jhr',                                           confirm: 'confirmed', fulfill: 'pending', allocations: {} },
    { id: 'pj-lhm-one-stop',         name: 'LHM ONE STOP CAR SERVICE CENTER (M) S/B',     address: 'No 130-b, Kampg Baru Nilai, 71800 Nilai, Negeri Seremban',                                     confirm: 'confirmed', fulfill: 'pending', allocations: { it6: 8, it7: 1, it9: 3, it12: 12, it16: 20, it21: 12, it25: 6, it30: 8, it35: 3, it40: 6 } },
    { id: 'pj-smi-auto-jengka',      name: 'SMI Auto Jengka',                             address: 'Lot 11570 Jln Temerloh Mentakab, Pahang',                                                      confirm: 'confirmed', fulfill: 'pending', allocations: { it6: 1, it9: 2, it12: 4, it21: 3, it25: 4, it30: 3, it33: 3, it35: 2, it42: 2 } },
    { id: 'pj-supernau-motors',      name: 'SUPERNAU MOTORS TRADING SDN BHD',             address: 'Sub-Lot 1 - 3, Kemena Land District, Jalan Tun Hussein Onn, Bintulu, Sarawak',                 confirm: 'confirmed', fulfill: 'pending', allocations: { it6: 2, it9: 1, it12: 8, it21: 3, it25: 2, it30: 4, it35: 1 } },
    { id: 'pj-superior-regal-pj',    name: 'Superior Regal (PJ)',                          address: 'No 5, Jln Teknologi 3/3A, Tmn Sains Selangor 1, PJ',                                          confirm: 'confirmed', fulfill: 'pending', allocations: { it6: 2, it7: 1, it9: 1, it12: 8, it25: 2, it30: 6, it35: 1, it48: 1, it50: 1 } },
    { id: 'pj-ys-bera-pahang',       name: 'YS AUTOWORLD - BERA PAHANG',                  address: '25, 27 & 29, Jalan Sentral Triang 10, Sentral Triang, 28300 Triang, Bera, Pahang',             confirm: 'confirmed', fulfill: 'pending', allocations: { it16: 1 } },
    // Confirmed — sent out
    { id: 'pj-ag-auto-kempas',       name: 'AG Auto - B&P Kempas',                        address: '',                                                                                              confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-ag-auto-skudai',       name: 'AG Auto - Skudai',                             address: 'PTB 18207, Jln Skudai Kiri Batu 4 1/2, 80200 JB, Johor',                                      confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-aapico-2025',          name: 'Aapico 2025 (SIV/25069 - 16/12/25)',           address: 'Chan Sow Lin Branch, No 188, Jln Sg Besi',                                                     confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-aapico-2026',          name: 'Aapico 2026 (SIV26020 - 6/2/26)',              address: 'Lot 4523(D), Batu 4 1/2, Jln Cheras',                                                         confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-aapico-2026-2nd',      name: 'Aapico 2026 - 2nd order',                     address: 'No 188, Jln Sungai Besi',                                                                      confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-didi-motors',          name: 'Didi Motors',                                  address: 'KS-12 (Grd Floor), PT 409C,D,E, Jln Chew Hoot, Bidor, Perak',                                 confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-dimensi-car-city',     name: 'Dimensi Car City S/B',                         address: '',                                                                                              confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-eon-juru',             name: 'EON Juru',                                     address: 'Proton Eon Juru, Highway auto city, 1687, Jln Perusahaan bkt tengah, penang',                  confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-hzn-senawang',         name: 'HZN Resoruces - Senawang',                     address: '',                                                                                              confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-indah-sari-4s',        name: 'Indah Sari 4S',                                address: '',                                                                                              confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-lee-motors-alor-setar',name: 'LEE MOTORS (ALOR SETAR) SDN BHD',              address: 'Lot 1760, Commercial Square Kolej Height Utara, 06000 Jitra, Kedah',                           confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-magnagress-12-2-26',   name: 'Magnagress S/B 12.2.26',                       address: 'C1-C3, TF value-Mart Batu Caves. Lot 10243, Jln Batu caves',                                  confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-managress-add-12-5-26',name: 'Managress S/B Add Order 12.5.26',              address: 'C1-C3, TF value-Mart Batu Caves. Lot 10243, Jln Batu caves',                                  confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-mayang-holdings',      name: 'Mayang Holdings S/B',                          address: 'Lot 19978, Jln Kempas Lama, Johor',                                                            confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-melinau-bau',          name: 'Melinau Bau (1st floor) - 15682',              address: '',                                                                                              confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-ngu-sarawak-kapit',    name: 'NGU MOTOR - Sarawak kapit',                    address: 'Lot 867, 868, 869, Blk 12, Menuan Land District, Kapit, Sarawak',                              confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-pantai-bahru',         name: 'Pantai Bahru',                                 address: '271, Jln Kapar, Bt 2, 41400 Klang',                                                            confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-puncak-merak',         name: 'Puncak Merak - Semenyih',                      address: 'Lot 8048, Jln Bangi 2, 43500 Semenyih',                                                        confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-regal-motors',         name: 'Regal Motors Holdings S/B',                    address: '',                                                                                              confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-ys-kemaman-add',       name: 'YS AUTOWORLD - KEMAMAN Add Order',             address: 'Lot 12897, Kg Kubang Kurus, 24000 Mukim Chukai Kemaman, Terengganu',                           confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    { id: 'pj-ys-kemaman',           name: 'YS Autoworld Kemaman',                         address: 'Lot 12897, Kg Kubang Kurus, 24000 Mukim Chukai Kemaman, Terengganu',                           confirm: 'confirmed', fulfill: 'sent_out', allocations: {} },
    // Pending (U/C)
    { id: 'pj-es-team',              name: 'ES Team',                                      address: '',                                                                                              confirm: 'pending', fulfill: 'pending', allocations: {} },
    { id: 'pj-fleet-parade',         name: 'FLEET PARADE S/B',                             address: 'No 3, Jln Bersatu 10, Taman Bersatu, 48000 Rawang, Selangor',                                  confirm: 'pending', fulfill: 'pending', allocations: { it6: 4, it7: 1, it9: 2, it12: 16, it21: 4, it25: 4, it30: 6, it33: 6, it35: 2, it42: 4 } },
    { id: 'pj-fook-loi-keningau',    name: 'Fook Loi - Keningau (Sabah)',                  address: '',                                                                                              confirm: 'pending', fulfill: 'pending', allocations: { it6: 6, it7: 1, it9: 4, it12: 24, it21: 4, it25: 8, it30: 11, it33: 6, it35: 2, it38: 1, it40: 8, it42: 4, it48: 1, it50: 1 } },
    { id: 'pj-harapan-menang',       name: 'HARAPAN MENANG',                               address: '',                                                                                              confirm: 'pending', fulfill: 'pending', allocations: { it6: 6, it7: 3, it9: 1, it14: 16, it19: 8, it23: 3, it28: 2, it31: 6, it33: 6, it36: 1 } },
    { id: 'pj-jawira-sdn-bhd',       name: 'JAWIRA SDN BHD',                               address: '',                                                                                              confirm: 'pending', fulfill: 'pending', allocations: { it21: 3, it33: 3 } },
    { id: 'pj-jm-otomobil-kb',       name: 'JM otomobil @ Kota Bharu, kelantan',           address: '',                                                                                              confirm: 'pending', fulfill: 'pending', allocations: {} },
    { id: 'pj-klinik-kereta-ns',     name: 'Klinik Kereta - Negeri Sembilan',              address: '',                                                                                              confirm: 'pending', fulfill: 'pending', allocations: { it6: 1, it7: 1, it9: 2, it12: 4, it21: 5, it25: 4, it30: 8, it33: 14, it35: 2, it38: 1, it40: 4, it42: 6, it46: 3, it48: 1, it50: 1, it52: 1, it54: 1, it56: 1, it58: 6 } },
    { id: 'pj-kulis-auto-johor',     name: 'Kulis Auto - Johor',                           address: '',                                                                                              confirm: 'pending', fulfill: 'pending', allocations: { it6: 2, it7: 2, it9: 2, it12: 8, it21: 3, it25: 4, it30: 4, it33: 7, it35: 2, it40: 3, it42: 3 } },
    { id: 'pj-ngu-sibu-jaya',        name: 'NGU MOTOR - SIBU JAYA',                        address: '',                                                                                              confirm: 'pending', fulfill: 'pending', allocations: { it7: 1, it9: 2, it21: 3, it25: 4, it30: 5, it33: 5, it35: 2 } },
    { id: 'pj-rohamas-autoservices', name: 'ROHAMAS AUTOSERVICES S/B',                     address: 'Lot 38, Kampung Tok Embun, Mukim Mentakab, 28000 Temerloh, Pahang',                            confirm: 'pending', fulfill: 'pending', allocations: { it6: 5, it7: 1, it9: 2, it12: 12, it16: 8, it21: 6, it25: 4, it30: 5, it33: 8, it35: 2, it48: 1, it50: 1 } },
    { id: 'pj-ssy-reno-serian',      name: 'SSY Reno - Serian',                            address: '',                                                                                              confirm: 'pending', fulfill: 'pending', allocations: { it6: 3, it9: 2, it12: 9, it21: 11, it30: 17, it33: 11, it35: 3 } },
    { id: 'pj-salient-progress',     name: 'Salient Progress - Sg Buloh',                  address: '',                                                                                              confirm: 'pending', fulfill: 'pending', allocations: { it6: 2, it9: 1, it12: 8, it21: 3, it25: 2, it33: 3, it35: 1 } },
    { id: 'pj-street-car',           name: 'Street Car S/B',                               address: '',                                                                                              confirm: 'pending', fulfill: 'pending', allocations: {} },
  ]

  for (const p of projects) {
    await prisma.project.create({
      data: {
        id: p.id,
        name: p.name,
        address: p.address,
        confirm: p.confirm,
        fulfill: p.fulfill,
        allocations: {
          create: Object.entries(p.allocations).map(([itemId, qty]) => ({ itemId, qty })),
        },
      },
    })
  }

  console.log(`✓ Seeded ${items.length} items, ${projects.length} projects, 3 users`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
