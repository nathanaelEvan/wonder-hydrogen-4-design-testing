import {
  INITIAL_ITEMS,
  INITIAL_LOOKS,
  INITIAL_PLANNER,
  INITIAL_DONATIONS,
  PARTNERS,
} from './data.js';

const STORAGE_KEY = 'lemari-muter-v1';

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function createDefaultState() {
  return {
    onboarded: false,
    userName: 'Raka Aditya',
    userInitials: 'RA',
    todayDayIndex: 0, // Senin = index 0
    items: deepClone(INITIAL_ITEMS),
    looks: deepClone(INITIAL_LOOKS),
    planner: deepClone(INITIAL_PLANNER),
    donations: deepClone(INITIAL_DONATIONS),
    wornTodayLookId: null,
    baseSavedKg: 3.7, // plus donations weight = 8.6 kg total
    baseSavedMoneyRp: 1200000,
    extraLooksCreated: 18,
    extraItemsReleased: 0,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.items)) {
      return createDefaultState();
    }
    return { ...createDefaultState(), ...parsed };
  } catch {
    return createDefaultState();
  }
}

let state = loadState();
const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted/incognito browsers
  }
}

function notify() {
  persist();
  for (const fn of listeners) fn(state);
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getItemById(id) {
  return state.items.find((it) => it.id === id) || null;
}

export function getLookById(id) {
  return state.looks.find((lk) => lk.id === id) || null;
}

export function getRarelyUsedItems() {
  return state.items.filter((it) => it.monthsUnused >= 5);
}

export function getTotalKgSaved() {
  const fromDonations = state.donations.reduce((sum, d) => sum + (Number(d.weightKg) || 0), 0);
  return Number((state.baseSavedKg + fromDonations).toFixed(1));
}

export function getTotalReleasedCount() {
  return state.donations.reduce((sum, d) => sum + (Number(d.itemCount) || 0), 0) + state.extraItemsReleased;
}

export function getTotalLooksCount() {
  return state.extraLooksCreated + state.looks.length;
}

export function getEstimatedSavedMoney() {
  return state.baseSavedMoneyRp + Math.max(0, state.looks.length - INITIAL_LOOKS.length) * 150000;
}

export function completeOnboarding() {
  state = { ...state, onboarded: true };
  notify();
}

export function reopenOnboarding() {
  state = { ...state, onboarded: false };
  notify();
}

export function wearLookToday(lookId) {
  const prevState = deepClone(state);
  const look = getLookById(lookId);
  if (!look) return null;
  const itemIds = new Set(Object.values(look.slots).filter(Boolean));
  state = {
    ...state,
    wornTodayLookId: lookId,
    items: state.items.map((it) =>
      itemIds.has(it.id)
        ? { ...it, wearCount: it.wearCount + 1, lastWorn: 'Hari ini', lastWornShort: 'Hari ini', monthsUnused: 0 }
        : it
    ),
    looks: state.looks.map((lk) =>
      lk.id === lookId ? { ...lk, wearCount: (lk.wearCount || 0) + 1 } : lk
    ),
  };
  notify();
  return () => {
    state = prevState;
    notify();
  };
}

export function addWardrobeItem({ name, category, color, suitableFor, photo, material = 'Katun' }) {
  const id = 'item-' + Date.now().toString(36);
  const newItem = {
    id,
    name: name.trim() || 'Baju baru',
    category: category || 'Atasan',
    color: color || 'Biru',
    suitableFor: Array.isArray(suitableFor) && suitableFor.length ? suitableFor : ['Panas'],
    material,
    photo: photo || './assets/images/kemeja-chambray.jpg',
    wearCount: 0,
    lastWorn: 'Baru ditambahkan',
    lastWornShort: 'Baru',
    monthsUnused: 0,
  };
  state = {
    ...state,
    items: [newItem, ...state.items],
  };
  notify();
  return newItem;
}

export function updateWardrobeItem(id, patch) {
  state = {
    ...state,
    items: state.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
  };
  notify();
}

export function logSingleItemWear(id) {
  const prevState = deepClone(state);
  state = {
    ...state,
    items: state.items.map((it) =>
      it.id === id
        ? { ...it, wearCount: it.wearCount + 1, lastWorn: 'Hari ini', lastWornShort: 'Hari ini', monthsUnused: 0 }
        : it
    ),
  };
  notify();
  return () => {
    state = prevState;
    notify();
  };
}

export function deleteWardrobeItem(id) {
  const prevState = deepClone(state);
  state = {
    ...state,
    items: state.items.filter((it) => it.id !== id),
    looks: state.looks.map((lk) => {
      const nextSlots = { ...lk.slots };
      for (const k of Object.keys(nextSlots)) {
        if (nextSlots[k] === id) nextSlots[k] = null;
      }
      return { ...lk, slots: nextSlots };
    }),
  };
  notify();
  return () => {
    state = prevState;
    notify();
  };
}

export function saveLook({ name, slots }) {
  const id = 'look-' + Date.now().toString(36);
  const newLook = {
    id,
    name: (name || '').trim() || `Look #${state.looks.length + 1}`,
    slots: { ...slots },
    wearCount: 0,
  };
  state = {
    ...state,
    looks: [newLook, ...state.looks],
  };
  notify();
  return newLook;
}

export function assignLookToDay(dayIndex, lookId, eventText) {
  state = {
    ...state,
    planner: state.planner.map((day, idx) =>
      idx === dayIndex
        ? { ...day, lookId, event: eventText !== undefined ? eventText : day.event }
        : day
    ),
  };
  notify();
}

export function movePlannerDay(fromIndex, toIndex) {
  if (fromIndex === toIndex) return;
  const fromDay = state.planner[fromIndex];
  const toDay = state.planner[toIndex];
  if (!fromDay || !toDay) return;
  state = {
    ...state,
    planner: state.planner.map((day, idx) => {
      if (idx === toIndex) return { ...day, lookId: fromDay.lookId };
      if (idx === fromIndex) return { ...day, lookId: toDay.lookId };
      return day;
    }),
  };
  notify();
}

export function removePlannerDay(dayIndex) {
  const prevState = deepClone(state);
  state = {
    ...state,
    planner: state.planner.map((day, idx) => (idx === dayIndex ? { ...day, lookId: null } : day)),
  };
  notify();
  return () => {
    state = prevState;
    notify();
  };
}

export function autoFillPlanner() {
  if (!state.looks.length) return false;
  const usedLookIds = new Set(state.planner.map((d) => d.lookId).filter(Boolean));
  const pool = [...state.looks];
  let poolIdx = 0;

  state = {
    ...state,
    planner: state.planner.map((day) => {
      if (day.lookId) return day;
      // Pick an unused look first if available
      const unused = pool.find((lk) => !usedLookIds.has(lk.id));
      const picked = unused || pool[poolIdx % pool.length];
      poolIdx += 1;
      if (picked) usedLookIds.add(picked.id);
      return { ...day, lookId: picked ? picked.id : null };
    }),
  };
  notify();
  return true;
}

export function clearPlannerWeek() {
  const prevState = deepClone(state);
  state = {
    ...state,
    planner: state.planner.map((day) => ({ ...day, lookId: null })),
  };
  notify();
  return () => {
    state = prevState;
    notify();
  };
}

export function createDonation({ itemIds, mode, partnerId, method, day, timeSlot, address }) {
  const selectedItems = state.items.filter((it) => itemIds.includes(it.id));
  const partnerList = PARTNERS[mode] || PARTNERS.donasi;
  const partner = partnerList.find((p) => p.id === partnerId) || partnerList[0];
  const count = selectedItems.length;
  const weightKg = Number((count * 0.45).toFixed(1));
  const id = 'don-' + Date.now().toString(36);
  const isDropOff = method === 'Antar ke drop-off';

  const newDonation = {
    id,
    mode,
    partnerName: partner.name,
    itemNames: selectedItems.map((it) => it.name),
    itemCount: count,
    weightKg,
    dateLabel: day.replace(/^[A-Za-z]+,\s*/, ''),
    method,
    address: isDropOff ? `Titik drop-off ${partner.name}` : address,
    stageIndex: 0,
    stages: [
      {
        title: 'Dijemput',
        desc: isDropOff
          ? `Kamu menjadwalkan antar ${count} baju (${day})`
          : `Kurir menjemput ${count} baju (${day}, ${timeSlot})`,
        time: 'Hari ini',
      },
      {
        title: 'Disortir',
        desc:
          mode === 'daur_ulang'
            ? 'Tim mitra memilah serat kain untuk diolah ulang'
            : 'Tim mitra sedang memeriksa kelayakan pakai',
        time: 'Menunggu',
      },
      {
        title: 'Sampai di tujuan',
        desc: 'Estimasi 2–3 hari kerja',
        time: 'Menunggu',
      },
      {
        title: 'Dipakai penerima',
        desc:
          mode === 'daur_ulang'
            ? 'Kabar hasil olahan muncul setelah selesai'
            : 'Pesan personal muncul saat baju dipakai',
        time: 'Menunggu',
      },
    ],
    recipient: null,
  };

  const removedSet = new Set(itemIds);
  state = {
    ...state,
    items: state.items.filter((it) => !removedSet.has(it.id)),
    looks: state.looks.map((lk) => {
      const nextSlots = { ...lk.slots };
      for (const k of Object.keys(nextSlots)) {
        if (removedSet.has(nextSlots[k])) nextSlots[k] = null;
      }
      return { ...lk, slots: nextSlots };
    }),
    donations: [newDonation, ...state.donations],
  };
  notify();
  return newDonation;
}

export function advanceDonationStage(donationId) {
  state = {
    ...state,
    donations: state.donations.map((don) => {
      if (don.id !== donationId || don.stageIndex >= 3) return don;
      const nextIdx = don.stageIndex + 1;
      const timeLabels = ['Hari ini, 10:15', 'Hari ini, 14:30', 'Besok, 11:20', 'Sab, 12 Des'];
      const nextStages = don.stages.map((st, idx) => {
        if (idx > nextIdx) return st;
        if (idx === 3) {
          return {
            ...st,
            desc:
              don.mode === 'daur_ulang'
                ? 'Serat kainmu selesai dipintal jadi benang tenun baru'
                : 'Rani mengirim pesan terima kasih untukmu',
            time: timeLabels[idx],
          };
        }
        return { ...st, time: timeLabels[idx] };
      });
      const nextRecipient =
        nextIdx === 3
          ? don.mode === 'daur_ulang'
            ? {
                photo: './assets/images/gagal-deteksi.jpg',
                quote: `${don.itemCount} tekstil dari lemarimu sudah masuk batch olah ulang minggu ini. Makasih sudah menjaga kain tidak berakhir di TPA!`,
                sender: `Tim ${don.partnerName}`,
              }
            : {
                photo: './assets/images/penerima-rani.jpg',
                quote: `${don.itemNames[0] || 'Bajunya'} pas banget buat kegiatan kampus minggu ini. Makasih ya sudah jaga bajunya tetap rapi!`,
                sender: 'Rani · Mahasiswi di Bandung',
              }
          : don.recipient;
      return {
        ...don,
        stageIndex: nextIdx,
        stages: nextStages,
        recipient: nextRecipient,
      };
    }),
  };
  notify();
}

export function resetToDemoData() {
  state = { ...createDefaultState(), onboarded: true };
  notify();
}

export function resetToEmptyWardrobe() {
  state = {
    ...createDefaultState(),
    onboarded: true,
    items: [],
    looks: [],
    planner: INITIAL_PLANNER.map((d) => ({ ...d, lookId: null })),
    donations: [],
    baseSavedKg: 0,
    baseSavedMoneyRp: 0,
    extraLooksCreated: 0,
    extraItemsReleased: 0,
  };
  notify();
}
