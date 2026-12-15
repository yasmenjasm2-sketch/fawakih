/**
============================================================================
YALLA FRUIT - NEXUS FIRST ALGORITHM ENGINE (AI1)
SMART PROBABILISTIC — 14-LAYER ADAPTIVE LEARNING ENGINE
[REPEAT-AWARE + SMALL-FRUIT-ROTATION + BIG-DIVERSITY + ADAPTIVE-WEIGHTS]
LIVE FIREBASE AUTO-SYNC (LAST 18 FRUITS FEEDER)
ABSENCE OVERDUE BOOST (4 TO 7 ROUNDS GAPS BOOSTER)
============================================================================
🆕 التعديل الأخير في هذه النسخة (عشوائية خفيفة):
   - 🎲 LIGHT_JITTER_RANGE: 0.08 → 0.15  (تنوع أكبر قليلاً في الاحتمالات)
   - 🎲 selectFreshSmallFruits: أُضيف tie-breaker عشوائي خفيف (±0.7)
     حتى لا تتكرر نفس الفواكه الحرة في كل جولة عند تساوي الأولوية.
   - 🎯 خانة التكرار الثابتة: أول خانة صغيرة (position 1) مخصصة دائماً
     لتكرار آخر فاكهة صغيرة ظهرت في الجولة السابقة. لا تتحرك أبداً.
   - 🆕 خانتان حرتان: تختار الخوارزمية فواكه جديدة (fresh picks).
   - 📊 تتبع دقة التكرار: نسجّل هل تكررت الفاكهة فعلاً أم لا.
   - 🏷️ علامات على التوقع: isRepeatSlot + repeatSource.
============================================================================
*/

// ============================================================
// ⚙️ 1. الإعدادات (الأصلية + إعدادات التعزيز والتكرار)
// ============================================================
const INVERT_PREDICTION_MODE = true;
const LIGHT_JITTER_RANGE = 0.15;   // 🎲 رُفع من 0.08 → 0.15 (عشوائية خفيفة)
const MAX_WEIGHT_CAP = 45;
const MIN_WEIGHT_FLOOR = 1;

const RECENCY_FLOOR = 0.35;
const COVERAGE_FLOOR = 0.40;

const ENSEMBLE_WEIGHTS = {
    frequency: 0.07,
    recency: 0.10,
    markov1: 0.09,
    markov2: 0.05,
    coverage: 0.07,
    gap: 0.12,
    cooccurrence: 0.04,
    volatility: 0.04,
    streak: 0.04,
    bayesian: 0.05,
    repeatTendency: 0.18,
    loopCycle: 0.08,
    momentumHourly: 0.07
};

// إعدادات الميزات الذكية الثلاث (إضافية فوق النظام)
const ENHANCEMENT_CONFIG = {
    adaptiveLayerBlend: 0.25,
    momentumWeight: 0.12,
    bigDiversityPenalty: 0.65,
    bigOverdueBoost: 1.35
};

const MEMORY_WINDOW = 7;
const MAX_GAPS_PER_FRUIT = 20;
const REPEAT_LOOKBACK = 10;

// ============================================================
// 🌐 1.5. إعدادات قاعدة بيانات Firebase المباشرة (آخر 18 فاكهة)
// ============================================================
const FIREBASE_LIVE_CONFIG = {
    apiKey: "AIzaSyBac6Dx92GIcfzpIKy-OGyxlu2yMasxCZ0",
    databaseURL: "https://fawakihai2-a1e64-default-rtdb.firebaseio.com",
    projectId: "fawakihai2-a1e64",
    storageBucket: "fawakihai2-a1e64.firebasestorage.app",
    messagingSenderId: "251198802274",
    appId: "1:251198802274:android:60377fd6b3919f5997c43b"
};
const FIREBASE_LIVE_FEED_URL = `${FIREBASE_LIVE_CONFIG.databaseURL}/fawakih_live.json`;
const FIREBASE_SYNC_INTERVAL_MS = 1000;
const FIREBASE_SEEN_ROUNDS_STORAGE_KEY = "fawakih_ai1_seen_round_keys_v1";
const LIVE_FRUIT_LIMIT = 18;

const LIVE_FRUIT_CODE_MAP = {
    Orange: { id: 1, nameAr: 'برتقال', emoji: '🍊' },
    Lemon: { id: 2, nameAr: 'ليمون', emoji: '🍋' },
    Grapes: { id: 3, nameAr: 'عنب', emoji: '🍇' },
    Cherry: { id: 4, nameAr: 'كرز', emoji: '🍒' },
    Apple: { id: 5, nameAr: 'تفاح', emoji: '🍎' },
    Watermelon: { id: 6, nameAr: 'بطيخ', emoji: '🍉' },
    Mango: { id: 7, nameAr: 'مانجو', emoji: '🥭' },
    Strawberry: { id: 8, nameAr: 'فراولة', emoji: '🍓' }
};

let liveLastTenFruits = [];
let liveSeenRoundKeys = new Set();
let liveSyncTimerHandle = null;
let isLiveSyncRequestActive = false;

try {
    const savedKeys = JSON.parse(localStorage.getItem(FIREBASE_SEEN_ROUNDS_STORAGE_KEY) || "[]");
    if (Array.isArray(savedKeys)) {
        savedKeys.slice(-80).forEach(k => liveSeenRoundKeys.add(String(k)));
    }
} catch (e) {}

// ============================================================
// 🗂️ 2. قاموس الفواكه
// ============================================================
const fruitNameToIdMap = {
    'برتقال': 1, 'ليمون': 2, 'عنب': 3, 'كرز': 4,
    'تفاح': 5, 'بطيخ': 6, 'مانجو': 7, 'فراولة': 8,
    'orange': 1, 'lemon': 2, 'grape': 3, 'grapes': 3, 'cherry': 4,
    'apple': 5, 'watermelon': 6, 'mango': 7, 'strawberry': 8,
    'برتق': 1, 'لمون': 2, 'عنبة': 3, 'كرزة': 4,
    'تفاحة': 5, 'بطيخة': 6, 'مانجة': 7, 'فراوله': 8
};

const FRUIT_NAMES_AR = {
    1: 'برتقال', 2: 'ليمون', 3: 'عنب', 4: 'كرز',
    5: 'تفاح', 6: 'بطيخ', 7: 'مانجو', 8: 'فراولة'
};

const SMALL_FRUIT_IDS = [1, 2, 3, 5];
const BIG_FRUIT_IDS = [4, 6, 7, 8];

// ============================================================
// 🧠 3. حالة الذاكرة الموسّعة
// ============================================================
let ai1History = [];
let ai1Occurrences = {};
let learningBoost = {};
let totalTrained = 0;
let trainedFruitsLog = [];

let fullHistory = [];
let fullOccurrences = {};
let roundCounter = 0;

let markov1Matrix = {};
let markov2Matrix = {};
let cooccurrenceMatrix = {};
let gapHistory = {};
let lastAppearanceRound = {};
let streakHistory = {};
let hourDistribution = {};

let repeatOutcomes = {};
let roundSnapshots = [];

// متتبّع توقع الفواكه الصغيرة
let smallPredictionTracker = {};
let currentPredictionRound = 0;

// ذاكرة الميزات الثلاث الجديدة
let bigPredictionTracker = {};
let lastBigPairSignature = "";
let layerAccuracyScores = {};
let lastLayerSnapshot = null;

// 🆕 حالة تتبع خانة التكرار الثابتة
let lastForcedRepeatSmallId = null;
let repeatPredictionHistory = []; // { round, predictedId, wasCorrect, fruitName }

// ============================================================
// 🛠️ 4. أدوات مساعدة
// ============================================================
function shuffleArray(array) {
    let newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

function strongShuffle(array, passes = 3) {
    let result = [...array];
    for (let p = 0; p < passes; p++) result = shuffleArray(result);
    return result;
}

function nextInt(max) { return Math.floor(Math.random() * max); }

function normalizeSelection(sel) {
    if (!sel || !Array.isArray(sel)) return [];
    return sel.map(x => Number(x)).filter(x => !isNaN(x));
}

function clamp(v, min, max) {
    if (v < min) return min;
    if (v > max) return max;
    return v;
}

function safeDivide(a, b, fallback = 0) {
    return (b === 0 || !isFinite(b)) ? fallback : a / b;
}

function mean(arr) {
    if (!arr || arr.length === 0) return 0;
    let s = 0;
    for (let v of arr) s += v;
    return s / arr.length;
}

function stdDev(arr) {
    if (!arr || arr.length < 2) return 0;
    let m = mean(arr);
    let s = 0;
    for (let v of arr) s += (v - m) * (v - m);
    return Math.sqrt(s / arr.length);
}

function ensureObj(obj, key) {
    if (!obj[key]) obj[key] = {};
    return obj[key];
}

function ensureArr(obj, key) {
    if (!obj[key]) obj[key] = [];
    return obj[key];
}

function ensureNum(obj, key, def = 0) {
    if (obj[key] === undefined) obj[key] = def;
    return obj[key];
}

// ============================================================
// 📚 5. دوال التحديث (التعلم الشامل)
// ============================================================
function updateAIMemory(winningIds) {
    if (!winningIds || winningIds.length === 0) return;

    let roundIds = winningIds.map(Number).filter(x => !isNaN(x));
    evaluateLayerPerformance(roundIds);
    roundSnapshots.push({ round: roundCounter, ids: [...roundIds] });
    if (roundSnapshots.length > 20) roundSnapshots.shift();
    updateRepeatOutcomes(roundIds);

    for (let rawId of winningIds) {
        let id = Number(rawId);
        if (isNaN(id)) continue;

        ai1History.push(id);
        ai1Occurrences[id] = (ai1Occurrences[id] || 0) + 1;

        if (ai1History.length > MEMORY_WINDOW) {
            let forgotten = ai1History.shift();
            if (ai1Occurrences[forgotten] > 1) ai1Occurrences[forgotten]--;
            else delete ai1Occurrences[forgotten];
        }

        fullHistory.push(id);
        fullOccurrences[id] = (fullOccurrences[id] || 0) + 1;

        if (lastAppearanceRound[id] !== undefined) {
            let gap = roundCounter - lastAppearanceRound[id];
            let gaps = ensureArr(gapHistory, id);
            gaps.push(gap);
            if (gaps.length > MAX_GAPS_PER_FRUIT) gaps.shift();
        }
        lastAppearanceRound[id] = roundCounter;

        let streakList = ensureArr(streakHistory, id);
        if (streakList.length === 0 || streakList[streakList.length - 1].closed) {
            streakList.push({ length: 1, closed: false });
        } else {
            streakList[streakList.length - 1].length++;
        }

        let hour = new Date().getHours();
        let hourDist = ensureObj(hourDistribution, hour);
        hourDist[id] = (hourDist[id] || 0) + 1;
    }

    updateMarkovMatrices(winningIds);
    updateCooccurrence(winningIds);
    roundCounter++;
}

function updateRepeatOutcomes(currentRoundIds) {
    if (roundSnapshots.length < 2) return;

    let prevSnapshot = roundSnapshots[roundSnapshots.length - 2];
    let currSnapshot = roundSnapshots[roundSnapshots.length - 1];
    let currSet = new Set(currSnapshot.ids);

    for (let id of prevSnapshot.ids) {
        let repeated = currSet.has(id);
        let rec = ensureObj(repeatOutcomes, id);
        if (!rec.nextRepeats) rec.nextRepeats = 0;
        if (!rec.nextTotal) rec.nextTotal = 0;
        rec.nextTotal++;
        if (repeated) rec.nextRepeats++;
    }

    for (let id of currSnapshot.ids) {
        let rec = ensureObj(repeatOutcomes, id);
        if (rec.appearances === undefined) rec.appearances = 0;
        rec.appearances++;
    }
}

function updateMarkovMatrices(winningIds) {
    let ids = winningIds.map(Number).filter(x => !isNaN(x));
    if (ids.length === 0) return;

    let size = fullHistory.length;
    let start = Math.max(0, size - 5);

    for (let i = Math.max(1, start); i < size; i++) {
        let from = fullHistory[i - 1];
        let to = fullHistory[i];
        let row = ensureObj(markov1Matrix, from);
        row[to] = (row[to] || 0) + 1;

        if (i >= 2) {
            let from2 = fullHistory[i - 2] + '_' + fullHistory[i - 1];
            let row2 = ensureObj(markov2Matrix, from2);
            row2[to] = (row2[to] || 0) + 1;
        }
    }
}

function updateCooccurrence(winningIds) {
    let ids = winningIds.map(Number).filter(x => !isNaN(x));
    for (let a of ids) {
        for (let b of ids) {
            if (a === b) continue;
            let rowA = ensureObj(cooccurrenceMatrix, a);
            rowA[b] = (rowA[b] || 0) + 1;
        }
    }
}

// ============================================================
// 🎓 6. واجهة التدريب
// ============================================================
function trainAlgorithm(fruitName) {
    if (!fruitName || typeof fruitName !== 'string') return false;

    const cleanName = fruitName.trim().toLowerCase().replace(/\s+/g, '');
    if (cleanName === '') return false;

    let foundId = null;
    for (const key in fruitNameToIdMap) {
        if (key.toLowerCase() === cleanName) {
            foundId = fruitNameToIdMap[key];
            break;
        }
    }
    if (!foundId) return false;

    updateAIMemory([foundId]);
    learningBoost[foundId] = (learningBoost[foundId] || 0) + 1;
    totalTrained++;

    trainedFruitsLog.push({
        name: FRUIT_NAMES_AR[foundId] || fruitName.trim(),
        id: foundId,
        boost: learningBoost[foundId],
        round: roundCounter,
        time: new Date().toLocaleTimeString()
    });

    return {
        success: true,
        id: foundId,
        nameAr: FRUIT_NAMES_AR[foundId] || fruitName.trim(),
        boost: learningBoost[foundId],
        totalTrained: totalTrained,
        round: roundCounter
    };
}

// ============================================================
// 📡 6.5. قاعدة بيانات Firebase المباشرة
// ============================================================
function resolveLiveFruitMetadata(rawFruitKey) {
    if (!rawFruitKey) return null;
    const rawStr = String(rawFruitKey).trim();
    if (LIVE_FRUIT_CODE_MAP[rawStr]) {
        return LIVE_FRUIT_CODE_MAP[rawStr];
    }
    const lower = rawStr.toLowerCase();
    for (const k in LIVE_FRUIT_CODE_MAP) {
        if (k.toLowerCase() === lower || LIVE_FRUIT_CODE_MAP[k].nameAr === rawStr) {
            return LIVE_FRUIT_CODE_MAP[k];
        }
    }
    const mappedId = fruitNameToIdMap[lower];
    if (mappedId && FRUIT_NAMES_AR[mappedId]) {
        const foundEntry = Object.values(LIVE_FRUIT_CODE_MAP).find(x => x.id === mappedId);
        return foundEntry || { id: mappedId, nameAr: FRUIT_NAMES_AR[mappedId], emoji: '🍒' };
    }
    return null;
}

function parseFirebaseLiveLastTen(data) {
    if (!data) return [];
    let items = [];

    if (data.history !== undefined && data.history !== null) {
        const raw = data.history;
        if (Array.isArray(raw)) {
            items = raw
                .map((item, idx) => item ? Object.assign({ _idx: idx }, item) : null)
                .filter(Boolean);
        } else if (typeof raw === 'object') {
            const keys = Object.keys(raw);
            const allDigits = keys.every(k => /^\d+$/.test(k));
            const sortedKeys = allDigits ? keys.sort((a, b) => Number(a) - Number(b)) : keys;
            items = sortedKeys
                .map((k, idx) => raw[k] ? Object.assign({ _key: k, _idx: idx }, raw[k]) : null)
                .filter(Boolean);
        }
    }

    items.sort((a, b) => {
        const idA = Number(a.id);
        const idB = Number(b.id);
        const validA = !Number.isNaN(idA) && a.id !== undefined && a.id !== null && a.id !== '';
        const validB = !Number.isNaN(idB) && b.id !== undefined && b.id !== null && b.id !== '';
        if (validA && validB && idA !== idB) return idA - idB;
        const tA = Number(a.timestamp || a.time || 0);
        const tB = Number(b.timestamp || b.time || 0);
        if (tA && tB && tA !== tB) return tA - tB;
        return (a._idx || 0) - (b._idx || 0);
    });

    if (data.fruit) {
        const rootId = data.id ?? data.roundId ?? data.round;
        const lastItem = items[items.length - 1];
        const rootIdNum = Number(rootId);
        const lastIdNum = lastItem ? Number(lastItem.id) : NaN;
        if (!lastItem || (!Number.isNaN(rootIdNum) && !Number.isNaN(lastIdNum) && rootIdNum > lastIdNum)) {
            items.push({ id: rootId, fruit: data.fruit, time: data.time || data.timestamp || Date.now(), _idx: items.length });
        }
    }

    return items.slice(-LIVE_FRUIT_LIMIT).map((entry, orderIndex) => {
        const meta = resolveLiveFruitMetadata(entry.fruit);
        const uniqueKey = entry.id !== undefined && entry.id !== null && String(entry.id).trim() !== ''
            ? `id:${String(entry.id).trim()}`
            : (entry._key !== undefined ? `key:${entry._key}_${entry.fruit}` : `raw:${entry.fruit}_${orderIndex}`);
        return {
            uniqueKey: uniqueKey,
            roundId: entry.id ?? '—',
            rawFruit: entry.fruit,
            id: meta ? meta.id : null,
            nameAr: meta ? meta.nameAr : String(entry.fruit || 'غير معروف'),
            emoji: meta ? meta.emoji : '❔',
            time: entry.time || entry.timestamp || null
        };
    });
}

function saveSeenRoundsToStorage() {
    try {
        const arr = Array.from(liveSeenRoundKeys).slice(-80);
        localStorage.setItem(FIREBASE_SEEN_ROUNDS_STORAGE_KEY, JSON.stringify(arr));
    } catch (e) {}
}

function updateInterfaceWithLiveFeed(lastTenAscending, newlyTrainedItems) {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const trainedEl = document.getElementById('trained-count');
    if (trainedEl) trainedEl.innerText = totalTrained;

    const stripEl = document.getElementById('live-fruit-strip');
    const statusEl = document.getElementById('live-strip-status');

    if (statusEl) {
        statusEl.innerHTML = `<span class="live-strip-dot"></span><span>متصل (${lastTenAscending.length}/${LIVE_FRUIT_LIMIT})</span>`;
    }

    if (stripEl) {
        if (!lastTenAscending.length) {
            stripEl.innerHTML = `<div class="live-strip-empty">بانتظار نتائج شريط الفواكه...</div>`;
        } else {
            const displayList = [...lastTenAscending].reverse();
            stripEl.innerHTML = displayList.map((item, idx) => {
                const latestClass = idx === 0 ? ' latest-fruit' : '';
                return `<div class="live-fruit-item${latestClass}" title="جولة #${item.roundId} - ${item.nameAr}">
                    <span class="emoji">${item.emoji}</span>
                    <span class="fname">${item.nameAr}</span>
                    <span class="fround">#${item.roundId}</span>
                </div>`;
            }).join('');
        }
    }

    if (newlyTrainedItems && newlyTrainedItems.length > 0) {
        for (const trained of newlyTrainedItems) {
            if (typeof window.addSystemLog === 'function') {
                window.addSystemLog(
                    `[Firebase-AI] تعلم تلقائي: [${trained.nameAr}] (جولة #${trained.roundId}) • الإجمالي: ${totalTrained}`,
                    true
                );
            }
            if (typeof window.registerControlFruitTraining === 'function') {
                window.registerControlFruitTraining();
            }
        }
    }
}

async function syncFromFirebaseLiveDatabase() {
    if (isLiveSyncRequestActive) return liveLastTenFruits;
    isLiveSyncRequestActive = true;

    try {
        const response = await fetch(FIREBASE_LIVE_FEED_URL + "?_=" + Date.now(), {
            cache: "no-store",
            keepalive: true
        });
        if (!response.ok) return liveLastTenFruits;

        const data = await response.json();
        const lastTen = parseFirebaseLiveLastTen(data);
        liveLastTenFruits = lastTen;

        const newlyTrained = [];
        for (const item of lastTen) {
            if (!item || !item.id || !item.uniqueKey) continue;
            if (liveSeenRoundKeys.has(item.uniqueKey)) continue;
            const trainRes = trainAlgorithm(item.nameAr);
            liveSeenRoundKeys.add(item.uniqueKey);
            if (trainRes && trainRes.success) {
                newlyTrained.push(item);
            }
        }

        if (newlyTrained.length > 0) {
            saveSeenRoundsToStorage();
        }

        updateInterfaceWithLiveFeed(lastTen, newlyTrained);

        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
            window.dispatchEvent(new CustomEvent('fawakihLiveUpdated', {
                detail: {
                    lastTen: [...lastTen],
                    latest: lastTen.length ? lastTen[lastTen.length - 1] : null,
                    newlyTrained: newlyTrained,
                    totalTrained: totalTrained
                }
            }));
        }

        return lastTen;
    } catch (err) {
        if (typeof document !== 'undefined') {
            const statusEl = document.getElementById('live-strip-status');
            if (statusEl) {
                statusEl.innerHTML = `<span style="color:var(--danger);">إعادة الاتصال...</span>`;
            }
        }
        return liveLastTenFruits;
    } finally {
        isLiveSyncRequestActive = false;
    }
}

function startFirebaseLiveAutoTrainer(intervalMs = FIREBASE_SYNC_INTERVAL_MS) {
    syncFromFirebaseLiveDatabase();
    if (liveSyncTimerHandle) clearInterval(liveSyncTimerHandle);
    liveSyncTimerHandle = setInterval(syncFromFirebaseLiveDatabase, intervalMs);
    return true;
}

function getLiveLastTenFruits() {
    return [...liveLastTenFruits];
}

if (typeof window !== 'undefined') {
    startFirebaseLiveAutoTrainer(FIREBASE_SYNC_INTERVAL_MS);
    if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
            syncFromFirebaseLiveDatabase();
        });
    }
    window.addEventListener('focus', () => syncFromFirebaseLiveDatabase(), { passive: true });
    window.addEventListener('online', () => syncFromFirebaseLiveDatabase(), { passive: true });
}

// ============================================================
// 🧩 7. الطبقة 1: تحليل التكرار
// ============================================================
function layerFrequency(slots) {
    let result = {};
    let shortTotal = ai1History.length;
    let midTotal = Math.min(14, fullHistory.length);
    let longTotal = fullHistory.length;

    let midCounts = {};
    let midSlice = fullHistory.slice(-14);
    for (let id of midSlice) midCounts[id] = (midCounts[id] || 0) + 1;

    for (let slot of slots) {
        let id = slot.id;
        let shortCount = ai1Occurrences[id] || 0;
        let midCount = midCounts[id] || 0;
        let longCount = fullOccurrences[id] || 0;

        let shortFreq = safeDivide(shortCount, shortTotal, 0);
        let midFreq = safeDivide(midCount, midTotal, 0);
        let longFreq = safeDivide(longCount, longTotal, 0);

        let score = (shortFreq * 0.5) + (midFreq * 0.3) + (longFreq * 0.2);
        result[id] = clamp(score, 0, 1);
    }
    return result;
}

// ============================================================
// 🌟 8. الطبقة 2: اضمحلال الحداثة
// ============================================================
function layerRecency(slots) {
    let result = {};
    let halfLife = 5.0;
    let currentRound = roundCounter;

    for (let slot of slots) {
        let id = slot.id;
        let lastRound = lastAppearanceRound[id];
        if (lastRound === undefined) {
            result[id] = 1.0;
            continue;
        }
        let roundsSince = currentRound - lastRound;
        if (roundsSince < 0) roundsSince = 0;
        let decay = 1 - Math.exp(-roundsSince / halfLife);
        let finalScore = RECENCY_FLOOR + (1 - RECENCY_FLOOR) * decay;
        result[id] = clamp(finalScore, RECENCY_FLOOR, 1);
    }
    return result;
}

// ============================================================
// 🔗 9. الطبقة 3: ماركوف 1
// ============================================================
function layerMarkov1(slots) {
    let result = {};
    for (let slot of slots) result[slot.id] = 0;

    if (fullHistory.length < 2) return result;
    let lastFruit = fullHistory[fullHistory.length - 1];
    let row = markov1Matrix[lastFruit];
    if (!row) return result;

    let rowSum = 0;
    for (let k in row) rowSum += row[k];
    if (rowSum === 0) return result;

    for (let slot of slots) {
        let id = slot.id;
        let count = row[id] || 0;
        result[id] = clamp(count / rowSum, 0, 1);
    }
    return result;
}

// ============================================================
// 🔗🔗 10. الطبقة 4: ماركوف 2
// ============================================================
function layerMarkov2(slots) {
    let result = {};
    for (let slot of slots) result[slot.id] = 0;

    if (fullHistory.length < 3) return result;
    let size = fullHistory.length;
    let key = fullHistory[size - 2] + '_' + fullHistory[size - 1];
    let row = markov2Matrix[key];
    if (!row) return result;

    let rowSum = 0;
    for (let k in row) rowSum += row[k];
    if (rowSum === 0) return result;

    for (let slot of slots) {
        let id = slot.id;
        let count = row[id] || 0;
        result[id] = clamp(count / rowSum, 0, 1);
    }
    return result;
}

// ============================================================
// 🎯 11. الطبقة 5: التغطية
// ============================================================
function layerCoverage(slots) {
    let result = {};
    for (let slot of slots) {
        let id = slot.id;
        let count = ai1Occurrences[id] || 0;

        if (count === 0) {
            result[id] = 1.0;
        } else {
            let score = COVERAGE_FLOOR + 0.08 * count;
            result[id] = clamp(score, COVERAGE_FLOOR, 0.75);
        }
    }
    return result;
}

// ============================================================
// 📏 12. الطبقة 6: تحليل الفجوات + تعزيز الغياب
// ============================================================
function layerGap(slots) {
    let result = {};
    let currentRound = roundCounter;

    for (let slot of slots) {
        let id = slot.id;
        let gaps = gapHistory[id];
        let lastRound = lastAppearanceRound[id];
        let roundsSince = lastRound !== undefined ? (currentRound - lastRound) : 999;

        let absenceBoostMultiplier = 1.0;
        if (roundsSince >= 4 && roundsSince <= 7) {
            absenceBoostMultiplier = 1.45;
        } else if (roundsSince > 7) {
            absenceBoostMultiplier = 1.60;
        }

        if (!gaps || gaps.length === 0) {
            if (lastRound === undefined) {
                result[id] = 1.0;
            } else {
                result[id] = clamp((roundsSince / 10) * absenceBoostMultiplier, 0, 1);
            }
            continue;
        }

        let avgGap = mean(gaps);
        if (avgGap <= 0) avgGap = 1;
        let currentGap = lastRound !== undefined ? (currentRound - lastRound) : avgGap * 2;
        if (currentGap < 0) currentGap = 0;
        let overdueRatio = (currentGap / avgGap) * absenceBoostMultiplier;
        overdueRatio = clamp(overdueRatio, 0, 2);
        result[id] = clamp(overdueRatio / 2, 0, 1);
    }
    return result;
}

// ============================================================
// 👥 13. الطبقة 7: التزامن
// ============================================================
function layerCooccurrence(slots) {
    let result = {};
    for (let slot of slots) result[slot.id] = 0;

    if (fullHistory.length < 2) return result;
    let recent = fullHistory.slice(-5);
    let recentSet = new Set(recent);

    for (let slot of slots) {
        let id = slot.id;
        let row = cooccurrenceMatrix[id];
        if (!row) continue;
        let total = 0;
        for (let k in row) total += row[k];
        if (total === 0) continue;

        let coSum = 0;
        for (let otherId in row) {
            if (recentSet.has(Number(otherId))) {
                coSum += row[otherId];
            }
        }
        result[id] = clamp(coSum / total, 0, 1);
    }
    return result;
}

// ============================================================
// 📊 14. الطبقة 8: التذبذب
// ============================================================
function layerVolatility(slots) {
    let result = {};
    for (let slot of slots) result[slot.id] = 0.5;

    for (let slot of slots) {
        let id = slot.id;
        let gaps = gapHistory[id];
        if (!gaps || gaps.length < 2) continue;
        let avg = mean(gaps);
        if (avg <= 0) continue;
        let std = stdDev(gaps);
        let cv = std / avg;
        let reliability = 1 / (1 + cv);

        let lastRound = lastAppearanceRound[id];
        let currentGap = lastRound !== undefined ? (roundCounter - lastRound) : avg;
        let overdue = currentGap / avg;
        overdue = clamp(overdue, 0, 1.5);
        result[id] = clamp(reliability * (overdue / 1.5), 0, 1);
    }
    return result;
}

// ============================================================
// 🔁 15. الطبقة 9: كشف السلاسل
// ============================================================
function layerStreak(slots) {
    let result = {};
    for (let slot of slots) result[slot.id] = 0;

    for (let slot of slots) {
        let id = slot.id;
        let streaks = streakHistory[id];
        if (!streaks || streaks.length === 0) {
            result[id] = 0.5;
            continue;
        }
        let avgStreak = mean(streaks.map(s => s.length));
        if (avgStreak <= 0) avgStreak = 1;
        let currentStreak = streaks[streaks.length - 1];
        let currentLen = currentStreak.length;

        if (currentStreak.closed) {
            result[id] = clamp(avgStreak / 3, 0, 1);
        } else {
            if (currentLen < avgStreak) {
                result[id] = 0.3;
            } else {
                result[id] = 0.6;
            }
        }
    }
    return result;
}

// ============================================================
// ⚖️ 16. الطبقة 10: التمهيد البايزي
// ============================================================
function layerBayesian(slots) {
    let result = {};
    let priorStrength = 0.15;

    for (let slot of slots) {
        let id = slot.id;
        let count = fullOccurrences[id] || 0;
        let total = fullHistory.length;
        let n = slots.length || 8;
        let score = safeDivide(count + priorStrength, total + priorStrength * n, 1 / n);
        result[id] = clamp(score * n, 0, 1);
    }
    return result;
}

// ============================================================
// 🆕 17. الطبقة 11: ميل التكرار
// ============================================================
function layerRepeatTendency(slots) {
    let result = {};
    for (let slot of slots) result[slot.id] = 0.5;

    if (fullHistory.length < 2) return result;
    let lastRound = roundSnapshots.length > 0 ? roundSnapshots[roundSnapshots.length - 1] : null;
    let recentIds = new Set(lastRound ? lastRound.ids : []);

    for (let slot of slots) {
        let id = slot.id;
        let rec = repeatOutcomes[id];
        if (!rec || !rec.nextTotal || rec.nextTotal === 0) {
            result[id] = 0.5;
            continue;
        }
        let repeatRate = safeDivide(rec.nextRepeats, rec.nextTotal, 0.5);
        if (recentIds.has(id)) {
            result[id] = clamp(0.5 + repeatRate * 0.5, 0, 1);
        } else {
            result[id] = clamp(0.3 + repeatRate * 0.3, 0, 1);
        }
    }
    return result;
}

// ============================================================
// 🆕 18. الطبقة 12: كشف الدورات القصيرة
// ============================================================
function layerLoopCycle(slots) {
    let result = {};
    for (let slot of slots) result[slot.id] = 0.5;

    let currentRound = roundCounter;

    for (let slot of slots) {
        let id = slot.id;
        let gaps = gapHistory[id];
        if (!gaps || gaps.length < 3) continue;

        let avgGap = mean(gaps);
        let stdGap = stdDev(gaps);
        if (avgGap <= 0) continue;
        let cv = stdGap / avgGap;

        if (cv > 0.5) {
            result[id] = 0.3;
            continue;
        }

        let lastRound = lastAppearanceRound[id];
        if (lastRound === undefined) {
            result[id] = 0.5;
            continue;
        }
        let roundsSince = currentRound - lastRound;
        let expectedRounds = avgGap;
        let distance = Math.abs(roundsSince - expectedRounds);
        let proximity = 1 - clamp(distance / (expectedRounds + 1), 0, 1);
        let regularity = 1 - cv;
        result[id] = clamp(proximity * regularity + 0.2, 0, 1);
    }
    return result;
}

// ============================================================
// 🚀 18.5. الميزة الجديدة: التقييم الذاتي وزخم الساعة
// ============================================================
function evaluateLayerPerformance(actualWinningIds) {
    if (!lastLayerSnapshot || !actualWinningIds || actualWinningIds.length === 0) return;

    let winSet = new Set(actualWinningIds);

    for (let layerName in lastLayerSnapshot) {
        let layerScores = lastLayerSnapshot[layerName];
        if (!layerScores) continue;

        let winSum = 0, winCount = 0;
        let loseSum = 0, loseCount = 0;

        for (let idStr in layerScores) {
            let id = Number(idStr);
            let val = layerScores[id];
            let effectiveSignal = INVERT_PREDICTION_MODE ? (1 - val) : val;

            if (winSet.has(id)) {
                winSum += effectiveSignal;
                winCount++;
            } else {
                loseSum += effectiveSignal;
                loseCount++;
            }
        }

        let winAvg = safeDivide(winSum, winCount, 0.5);
        let loseAvg = safeDivide(loseSum, loseCount, 0.5);
        let hitQuality = clamp(0.5 + (winAvg - loseAvg), 0.1, 1.0);

        let prevAcc = layerAccuracyScores[layerName] !== undefined ? layerAccuracyScores[layerName] : 0.5;
        layerAccuracyScores[layerName] = (prevAcc * 0.8) + (hitQuality * 0.2);
    }
}

function getAdaptiveEnsembleWeights() {
    let adaptive = {};
    let blend = ENHANCEMENT_CONFIG.adaptiveLayerBlend;
    let totalWeight = 0;

    for (let layerName in ENSEMBLE_WEIGHTS) {
        let baseW = ENSEMBLE_WEIGHTS[layerName];
        let acc = layerAccuracyScores[layerName] !== undefined ? layerAccuracyScores[layerName] : 0.5;
        let multiplier = 0.75 + (acc * 0.5);
        let finalW = baseW * ((1 - blend) + (blend * multiplier));
        adaptive[layerName] = finalW;
        totalWeight += finalW;
    }

    if (totalWeight > 0) {
        for (let k in adaptive) adaptive[k] /= totalWeight;
    }
    return adaptive;
}

function layerMomentumAndHourly(slots) {
    let result = {};
    let currentHour = new Date().getHours();
    let hourData = hourDistribution[currentHour] || {};
    let hourTotal = 0;
    for (let k in hourData) hourTotal += hourData[k];

    let recent4 = fullHistory.slice(-4);
    let uniqueRecent = new Set(recent4).size;
    let isRepeatWave = recent4.length >= 3 && uniqueRecent <= 2;
    let lastWonId = fullHistory.length > 0 ? fullHistory[fullHistory.length - 1] : null;

    for (let slot of slots) {
        let id = slot.id;
        let hourScore = hourTotal >= 5 ? safeDivide(hourData[id] || 0, hourTotal, 0.125) * 4 : 0.5;
        hourScore = clamp(hourScore, 0.1, 1.0);

        let momentumScore = 0.5;
        if (lastWonId !== null) {
            if (isRepeatWave) {
                momentumScore = (id === lastWonId) ? 0.85 : 0.35;
            } else {
                momentumScore = recent4.includes(id) ? 0.30 : 0.75;
            }
        }
        result[id] = clamp((hourScore * 0.45) + (momentumScore * 0.55), 0, 1);
    }
    return result;
}

// ============================================================
// 🧬 19. مجمّع الطبقات
// ============================================================
function computeEnsembleScores(slots, prevSel) {
    let L_freq = layerFrequency(slots);
    let L_rec = layerRecency(slots);
    let L_m1 = layerMarkov1(slots);
    let L_m2 = layerMarkov2(slots);
    let L_cov = layerCoverage(slots);
    let L_gap = layerGap(slots);
    let L_co = layerCooccurrence(slots);
    let L_vol = layerVolatility(slots);
    let L_streak = layerStreak(slots);
    let L_bayes = layerBayesian(slots);
    let L_repeat = layerRepeatTendency(slots);
    let L_loop = layerLoopCycle(slots);
    let L_mom = layerMomentumAndHourly(slots);

    let breakdownObj = {
        frequency: L_freq, recency: L_rec, markov1: L_m1, markov2: L_m2,
        coverage: L_cov, gap: L_gap, cooccurrence: L_co, volatility: L_vol,
        streak: L_streak, bayesian: L_bayes, repeatTendency: L_repeat,
        loopCycle: L_loop, momentumHourly: L_mom
    };
    lastLayerSnapshot = breakdownObj;

    let activeWeights = getAdaptiveEnsembleWeights();
    let prevBonus = {};
    for (let slot of slots) {
        prevBonus[slot.id] = prevSel.includes(slot.id) ? 0.05 : 0;
    }

    let ensemble = {};
    for (let slot of slots) {
        let id = slot.id;
        let baseScore = (L_freq[id] || 0) * activeWeights.frequency
            + (L_rec[id] || 0) * activeWeights.recency
            + (L_m1[id] || 0) * activeWeights.markov1
            + (L_m2[id] || 0) * activeWeights.markov2
            + (L_cov[id] || 0) * activeWeights.coverage
            + (L_gap[id] || 0) * activeWeights.gap
            + (L_co[id] || 0) * activeWeights.cooccurrence
            + (L_vol[id] || 0) * activeWeights.volatility
            + (L_streak[id] || 0) * activeWeights.streak
            + (L_bayes[id] || 0) * activeWeights.bayesian
            + (L_repeat[id] || 0) * activeWeights.repeatTendency
            + (L_loop[id] || 0) * activeWeights.loopCycle
            + prevBonus[id];

        let momW = ENHANCEMENT_CONFIG.momentumWeight;
        let score = (baseScore * (1 - momW)) + ((L_mom[id] || 0.5) * momW);

        if (learningBoost[id]) {
            let boostFactor = Math.min(learningBoost[id] * 0.015, 0.12);
            score += boostFactor;
        }
        if (score < 0.001) score = 0.001;
        ensemble[id] = score;
    }

    return { scores: ensemble, breakdown: breakdownObj };
}

// ============================================================
// 📊 20. التطبيع
// ============================================================
function normalizeToProbabilities(scores) {
    let total = 0;
    for (let id in scores) total += scores[id];

    if (total <= 0) {
        let keys = Object.keys(scores);
        let uniform = {};
        let n = keys.length || 1;
        for (let id of keys) uniform[id] = 100 / n;
        return uniform;
    }

    let probs = {};
    for (let id in scores) probs[id] = (scores[id] / total) * 100;
    return probs;
}

// ============================================================
// 🎲 21. Jitter (عشوائية خفيفة)
// ============================================================
function applyLightJitter(probs) {
    let jittered = {};
    for (let id in probs) {
        let jitter = (1 - LIGHT_JITTER_RANGE) + Math.random() * (2 * LIGHT_JITTER_RANGE);
        jittered[id] = probs[id] * jitter;
    }
    let total = 0;
    for (let id in jittered) total += jittered[id];
    if (total <= 0) return probs;
    for (let id in jittered) jittered[id] = (jittered[id] / total) * 100;
    return jittered;
}

// ============================================================
// 🔄 22. القلب
// ============================================================
function invertProbabilities(probs) {
    let inverted = {};
    for (let id in probs) inverted[id] = 100 - probs[id];
    let total = 0;
    for (let id in inverted) total += inverted[id];
    if (total <= 0) return probs;
    for (let id in inverted) inverted[id] = (inverted[id] / total) * 100;
    return inverted;
}

// ============================================================
// 🧮 23. حساب الاحتمالات النهائية
// ============================================================
function calculateAllProbabilities(slots, previousSelection) {
    let prevSel = normalizeSelection(previousSelection);

    let ensemble = computeEnsembleScores(slots, prevSel);
    let probs = normalizeToProbabilities(ensemble.scores);
    probs = applyLightJitter(probs);
    if (INVERT_PREDICTION_MODE) probs = invertProbabilities(probs);

    return { probabilities: probs, breakdown: ensemble.breakdown };
}

// ============================================================
// 🏋️ 24. حساب الأوزان
// ============================================================
function calculateAllFruitWeights(slots, previousSelection) {
    let result = calculateAllProbabilities(slots, previousSelection);
    let weights = {};
    for (let id in result.probabilities) {
        weights[id] = Math.max(1, Math.round(result.probabilities[id]));
    }
    return weights;
}

// ============================================================
// 🎰 25. السحب المرجّح
// ============================================================
function pickMultipleFromPool(pool, predictionWeights, count, usedIds) {
    let available = pool.filter(s => !usedIds.has(s.id));
    if (available.length < count) return available;

    let lotteryPool = [];
    for (let slot of available) {
        let w = predictionWeights[slot.id] || 1;
        for (let i = 0; i < w; i++) lotteryPool.push(slot);
    }

    if (lotteryPool.length === 0) {
        let shuffled = strongShuffle(available, 3);
        return shuffled.slice(0, count);
    }

    lotteryPool = strongShuffle(lotteryPool, 3);
    let picked = [];
    let pickedIds = new Set();
    for (let slot of lotteryPool) {
        if (!pickedIds.has(slot.id)) {
            picked.push(slot);
            pickedIds.add(slot.id);
        }
        if (picked.length === count) break;
    }
    return picked;
}

// ============================================================
// 🆕 25.5. اختيار الفواكه الصغيرة "الطازجة" (Fresh Picks)
//        — للخانتين الحرة فقط (لا تشمل خانة التكرار المفروضة)
//        - تستبعد الفواكه الموجودة في usedIds
//        - تفضّل الفواكه التي لم تُتوقع مؤخراً (roundsOut الأعلى)
//        - 🎲 عشوائية خفيفة: tie-breaker ±0.7 يسمح بتبديل طبيعي
//           بين الفواكه المتقاربة في الأولوية (شوي مو كثير)
// ============================================================
function selectFreshSmallFruits(smallPool, weights, count, usedIds) {
    usedIds = usedIds || new Set();

    let items = smallPool
        .filter(slot => !usedIds.has(slot.id))
        .map(slot => {
            let lastPred = smallPredictionTracker[slot.id];
            let roundsOut;
            if (lastPred === undefined) {
                roundsOut = 999;
            } else {
                roundsOut = currentPredictionRound - lastPred - 1;
                if (roundsOut < 0) roundsOut = 0;
            }
            // 🎲 عشوائية خفيفة: ±0.7 لتبديل طبيعي بين المتقاربين
            let softRandom = (Math.random() - 0.5) * 1.4;
            return { slot: slot, roundsOut: roundsOut, sortKey: roundsOut + softRandom };
        });

    items.sort((a, b) => {
        if (b.sortKey !== a.sortKey) return b.sortKey - a.sortKey;
        let wa = weights[a.slot.id] || 1;
        let wb = weights[b.slot.id] || 1;
        return wb - wa;
    });

    let picked = [];
    let pickedIds = new Set();

    for (let item of items) {
        if (picked.length >= count) break;
        if (item.roundsOut >= 1 && !pickedIds.has(item.slot.id)) {
            picked.push(item.slot);
            pickedIds.add(item.slot.id);
        }
    }

    if (picked.length < count) {
        let remaining = items
            .filter(x => !pickedIds.has(x.slot.id))
            .map(x => x.slot);
        let needed = count - picked.length;
        let more = pickMultipleFromPool(remaining, weights, needed, pickedIds);
        for (let s of more) {
            picked.push(s);
            pickedIds.add(s.id);
        }
    }

    return picked;
}

// ============================================================
// 🆕 25.6. اختيار الفواكه الكبيرة بتنوع ذكي
// ============================================================
function selectBigFruitsWithSmartDiversity(bigPool, weights, count, usedIds) {
    usedIds = usedIds || new Set();
    let adjustedWeights = {};

    for (let slot of bigPool) {
        let id = slot.id;
        let baseW = weights[id] || 1;
        let lastPred = bigPredictionTracker[id];

        if (lastPred === undefined) {
            adjustedWeights[id] = Math.round(baseW * 1.25);
        } else {
            let roundsOut = Math.max(0, currentPredictionRound - lastPred - 1);
            if (roundsOut === 0) {
                adjustedWeights[id] = Math.max(1, Math.round(baseW * ENHANCEMENT_CONFIG.bigDiversityPenalty));
            } else if (roundsOut >= 2) {
                adjustedWeights[id] = Math.round(baseW * ENHANCEMENT_CONFIG.bigOverdueBoost);
            } else {
                adjustedWeights[id] = baseW;
            }
        }
    }

    let bestPick = [];
    for (let attempt = 0; attempt < 3; attempt++) {
        let candidate = pickMultipleFromPool(bigPool, adjustedWeights, count, usedIds);
        let sig = candidate.map(s => s.id).sort((a, b) => a - b).join('_');
        bestPick = candidate;
        if (sig !== lastBigPairSignature) {
            break;
        }
    }

    lastBigPairSignature = bestPick.map(s => s.id).sort((a, b) => a - b).join('_');
    for (let s of bestPick) {
        bigPredictionTracker[s.id] = currentPredictionRound;
    }
    return bestPick;
}

// ============================================================
// 🏗️ 26. بناء كائن التوقع
// ============================================================
function buildPrediction(slot, category, allProbs, breakdown) {
    let groupIds = category === 'SMALL' ? SMALL_FRUIT_IDS : BIG_FRUIT_IDS;

    let groupTotal = 0;
    for (let gid of groupIds) {
        if (allProbs[gid] !== undefined) groupTotal += allProbs[gid];
    }

    let rawProb = groupTotal > 0 ? (allProbs[slot.id] / groupTotal) * 100 : 100 / groupIds.length;
    let probability = Math.round(rawProb * 10) / 10;
    let confidence = Math.round(clamp(probability + 25, 40, 99));

    let layerDetails = {};
    for (let layerName in breakdown) {
        let layerMap = breakdown[layerName];
        if (layerMap && layerMap[slot.id] !== undefined) {
            layerDetails[layerName] = Math.round(layerMap[slot.id] * 1000) / 1000;
        }
    }

    let tracker = category === 'SMALL' ? smallPredictionTracker : bigPredictionTracker;
    let lastPred = tracker[slot.id];
    let roundsSincePredicted;
    if (lastPred === undefined) {
        roundsSincePredicted = 'never';
    } else {
        roundsSincePredicted = currentPredictionRound - lastPred - 1;
        if (roundsSincePredicted < 0) roundsSincePredicted = 0;
    }

    return {
        id: slot.id,
        nameAr: FRUIT_NAMES_AR[slot.id] || '',
        top: slot.top,
        left: slot.left,
        weight: Math.max(1, Math.round(allProbs[slot.id] || 1)),
        probability: probability,
        confidence: confidence,
        score: (probability * 10).toFixed(1),
        minority: (probability / 10).toFixed(1),
        category: category,
        inverted: INVERT_PREDICTION_MODE,
        roundsSincePredicted: roundsSincePredicted,
        layers: layerDetails
    };
}

// ============================================================
// 🎯 27. توليد 5 توقعات
// 🆕 خانة التكرار الثابتة (position 1) + خانتان حرتان
// ============================================================
function generatePrediction(slots, previousSelection) {
    try {
        if (!slots || slots.length === 0) {
            throw new Error("بيانات الفواكه مفقودة.");
        }

        // 📊 تتبع: هل تكررت الفاكهة التي فرضناها في الجولة السابقة؟
        if (lastForcedRepeatSmallId !== null && previousSelection && previousSelection.length > 0) {
            let prevIds = previousSelection.map(Number).filter(x => !isNaN(x));
            let wasCorrect = prevIds.includes(lastForcedRepeatSmallId);
            repeatPredictionHistory.push({
                round: currentPredictionRound - 1,
                predictedId: lastForcedRepeatSmallId,
                fruitName: FRUIT_NAMES_AR[lastForcedRepeatSmallId],
                wasCorrect: wasCorrect
            });
            if (repeatPredictionHistory.length > 50) repeatPredictionHistory.shift();
        }

        if (previousSelection && previousSelection.length > 0) {
            updateAIMemory(previousSelection);
        }

        let smallPool = slots.filter(s => SMALL_FRUIT_IDS.includes(s.id));
        let bigPool = slots.filter(s => BIG_FRUIT_IDS.includes(s.id));

        if (smallPool.length < 3) {
            throw new Error("عدد الفواكه الصغيرة غير كافٍ.");
        }
        if (bigPool.length < 2) {
            throw new Error("عدد الفواكه الكبيرة غير كافٍ.");
        }

        let calc = calculateAllProbabilities(slots, previousSelection);
        let probs = calc.probabilities;
        let breakdown = calc.breakdown;

        let weights = {};
        for (let id in probs) weights[id] = Math.max(1, Math.round(probs[id]));

        let result = [];
        let usedIds = new Set();
        let smallPicked = [];

        // ============================================================
        // 🎯 الخطوة 1: خانة التكرار الثابتة (position 1 — لا تتحرك أبداً)
        //    - تحتوي على آخر فاكهة صغيرة ظهرت في الجولة السابقة.
        //    - إذا لم تتكرر، الجولة القادمة ستأخذ الفاكهة الصغيرة
        //      الجديدة تلقائياً (لأن previousSelection سيتغير).
        // ============================================================
        let forcedRepeatSmallId = null;
        if (previousSelection && previousSelection.length > 0) {
            let prevIds = previousSelection.map(Number).filter(x => !isNaN(x));
            let prevSmall = prevIds.filter(id => SMALL_FRUIT_IDS.includes(id));
            if (prevSmall.length > 0) {
                forcedRepeatSmallId = prevSmall[prevSmall.length - 1];
            }
        }

        if (forcedRepeatSmallId !== null) {
            let forcedSlot = smallPool.find(s => s.id === forcedRepeatSmallId);
            if (forcedSlot) {
                smallPicked.push(forcedSlot);
                usedIds.add(forcedSlot.id);
            }
        }

        // ============================================================
        // 🎯 الخطوة 2: خانتان حرتان (Fresh Picks)
        //    - نستبعد فاكهة خانة التكرار تلقائياً عبر usedIds.
        //    - نفضّل الفواكه التي لم تُتوقع مؤخراً.
        //    - 🎲 عشوائية خفيفة تمنع تكرار نفس الاختيار حرفياً.
        // ============================================================
        let remainingSmallCount = 3 - smallPicked.length;
        if (remainingSmallCount > 0) {
            let freshPicks = selectFreshSmallFruits(
                smallPool, weights, remainingSmallCount, usedIds
            );
            for (let s of freshPicks) {
                if (!usedIds.has(s.id)) {
                    smallPicked.push(s);
                    usedIds.add(s.id);
                }
            }
        }

        for (let slot of smallPicked) {
            let pred = buildPrediction(slot, 'SMALL', probs, breakdown);
            if (slot.id === forcedRepeatSmallId) {
                pred.isRepeatSlot = true;
                pred.repeatSource = 'last_small_winner';
            } else {
                pred.isRepeatSlot = false;
                pred.repeatSource = 'fresh_algorithmic';
            }
            result.push(pred);
            smallPredictionTracker[slot.id] = currentPredictionRound;
        }

        // تحديث lastForcedRepeatSmallId للجولة القادمة
        lastForcedRepeatSmallId = forcedRepeatSmallId;

        // ============================================================
        // 🎯 الخطوة 3: الفواكه الكبيرة (كما هو دون تغيير)
        // ============================================================
        let bigPicked = selectBigFruitsWithSmartDiversity(bigPool, weights, 2, usedIds);
        for (let slot of bigPicked) {
            result.push(buildPrediction(slot, 'BIG', probs, breakdown));
            usedIds.add(slot.id);
        }

        currentPredictionRound++;

        if (result.length !== 5) {
            throw new Error("فشل استخراج 5 توقعات.");
        }

        return result;
    } catch (error) {
        console.error("خطأ في الخوارزمية الأولى:", error.message);
        return null;
    }
}

// ============================================================
// 📈 28. إحصائيات تفصيلية
// ============================================================
function getDetailedStats() {
    let fruitStats = {};

    for (let id in FRUIT_NAMES_AR) {
        let numId = Number(id);
        let gaps = gapHistory[numId] || [];
        let rec = repeatOutcomes[numId] || {};
        let isSmall = SMALL_FRUIT_IDS.includes(numId);
        let lastPred = isSmall ? smallPredictionTracker[numId] : bigPredictionTracker[numId];

        fruitStats[id] = {
            nameAr: FRUIT_NAMES_AR[id],
            fullCount: fullOccurrences[numId] || 0,
            windowCount: ai1Occurrences[numId] || 0,
            lastRound: lastAppearanceRound[numId] !== undefined ? lastAppearanceRound[numId] : null,
            roundsSince: lastAppearanceRound[numId] !== undefined ? (roundCounter - lastAppearanceRound[numId]) : null,
            avgGap: gaps.length > 0 ? Math.round(mean(gaps) * 100) / 100 : null,
            gapStd: gaps.length > 1 ? Math.round(stdDev(gaps) * 100) / 100 : null,
            totalStreaks: (streakHistory[numId] || []).length,
            repeatRate: rec.nextTotal ? Math.round(safeDivide(rec.nextRepeats, rec.nextTotal) * 100) / 100 : null,
            repeatTotal: rec.nextTotal || 0,
            repeatCount: rec.nextRepeats || 0,
            lastPredictedRound: lastPred !== undefined ? lastPred : null,
            roundsSincePredicted: lastPred !== undefined ? Math.max(0, currentPredictionRound - lastPred - 1) : 'never'
        };
    }

    let repeatTotal = repeatPredictionHistory.length;
    let repeatCorrect = repeatPredictionHistory.filter(x => x.wasCorrect).length;
    let repeatStats = {
        totalPredictions: repeatTotal,
        correctRepeats: repeatCorrect,
        successRate: repeatTotal > 0 ? Math.round((repeatCorrect / repeatTotal) * 1000) / 10 + '%' : 'N/A',
        currentForcedId: lastForcedRepeatSmallId,
        currentForcedName: lastForcedRepeatSmallId !== null
            ? FRUIT_NAMES_AR[lastForcedRepeatSmallId] : null,
        recentHistory: repeatPredictionHistory.slice(-10)
    };

    return {
        roundCounter,
        totalTrained,
        memorySize: ai1History.length,
        fullHistorySize: fullHistory.length,
        logSize: trainedFruitsLog.length,
        inversionMode: INVERT_PREDICTION_MODE,
        recencyFloor: RECENCY_FLOOR,
        coverageFloor: COVERAGE_FLOOR,
        currentPredictionRound: currentPredictionRound,
        lightJitterRange: LIGHT_JITTER_RANGE,
        layerAccuracyScores: { ...layerAccuracyScores },
        liveLastTenCount: liveLastTenFruits.length,
        liveFruitLimit: LIVE_FRUIT_LIMIT,
        repeatSlotStats: repeatStats,
        fruits: fruitStats
    };
}

// ============================================================
// 🔧 29. إدارة الحالة
// ============================================================
function getLearningStats() {
    return {
        totalTrained: totalTrained,
        perFruit: { ...learningBoost },
        memorySize: ai1History.length,
        fullHistorySize: fullHistory.length,
        logSize: trainedFruitsLog.length,
        inversionMode: INVERT_PREDICTION_MODE,
        roundCounter: roundCounter,
        recencyFloor: RECENCY_FLOOR,
        coverageFloor: COVERAGE_FLOOR,
        lightJitterRange: LIGHT_JITTER_RANGE,
        repeatSnapshots: roundSnapshots.length,
        currentPredictionRound: currentPredictionRound,
        smallPredictionTracker: { ...smallPredictionTracker },
        bigPredictionTracker: { ...bigPredictionTracker },
        layerAccuracyScores: { ...layerAccuracyScores },
        liveLastTenFruits: [...liveLastTenFruits],
        liveFruitLimit: LIVE_FRUIT_LIMIT,
        lastForcedRepeatSmallId: lastForcedRepeatSmallId,
        repeatPredictionHistorySize: repeatPredictionHistory.length
    };
}

function getTrainedFruits() {
    return [...trainedFruitsLog];
}

function resetLearning() {
    ai1History = [];
    ai1Occurrences = {};
    learningBoost = {};
    trainedFruitsLog = [];
    totalTrained = 0;

    fullHistory = [];
    fullOccurrences = {};
    roundCounter = 0;
    markov1Matrix = {};
    markov2Matrix = {};
    cooccurrenceMatrix = {};
    gapHistory = {};
    lastAppearanceRound = {};
    streakHistory = {};
    hourDistribution = {};
    repeatOutcomes = {};
    roundSnapshots = [];
    smallPredictionTracker = {};
    currentPredictionRound = 0;
    bigPredictionTracker = {};
    lastBigPairSignature = "";
    layerAccuracyScores = {};
    lastLayerSnapshot = null;
    lastForcedRepeatSmallId = null;
    repeatPredictionHistory = [];
    return true;
}

function getSmallFruitIds() { return [...SMALL_FRUIT_IDS]; }
function getBigFruitIds() { return [...BIG_FRUIT_IDS]; }

function getInversionMode() {
    return INVERT_PREDICTION_MODE;
}

function setInversionMode(enabled) {
    if (typeof enabled === 'boolean') {
        return {
            currentMode: INVERT_PREDICTION_MODE,
            requestedMode: enabled,
            note: "لتغيير الوضع، عدّل قيمة INVERT_PREDICTION_MODE في أعلى الملف."
        };
    }
    return { currentMode: INVERT_PREDICTION_MODE };
}

// ============================================================
// 🔙 30. توافق عكسي
// ============================================================
function invertWeightsMap(weightsMap, maxW = MAX_WEIGHT_CAP, minW = MIN_WEIGHT_FLOOR) {
    let inverted = {};
    for (let idStr in weightsMap) {
        let orig = weightsMap[idStr];
        let flipped = (maxW + minW) - orig;
        if (flipped < minW) flipped = minW;
        if (flipped > maxW) flipped = maxW;
        inverted[idStr] = flipped;
    }
    return inverted;
}

// ============================================================
// 🔬 31. تشخيص
// ============================================================
function debugPrintAllProbabilities(slots, previousSelection) {
    let calc = calculateAllProbabilities(slots, previousSelection);
    let probs = calc.probabilities;

    let out = {
        small: {}, big: {},
        adaptiveLayerScores: { ...layerAccuracyScores },
        lastForcedRepeatSmallId: lastForcedRepeatSmallId,
        lightJitterRange: LIGHT_JITTER_RANGE
    };
    let smallTotal = 0, bigTotal = 0;

    for (let gid of SMALL_FRUIT_IDS) smallTotal += (probs[gid] || 0);
    for (let gid of BIG_FRUIT_IDS) bigTotal += (probs[gid] || 0);

    for (let gid of SMALL_FRUIT_IDS) {
        let lastPred = smallPredictionTracker[gid];
        out.small[gid] = {
            nameAr: FRUIT_NAMES_AR[gid],
            probability: smallTotal > 0 ? Math.round((probs[gid] / smallTotal) * 1000) / 10 : 25,
            roundsSincePredicted: lastPred === undefined ? 'never' : Math.max(0, currentPredictionRound - lastPred - 1)
        };
    }

    for (let gid of BIG_FRUIT_IDS) {
        let lastPred = bigPredictionTracker[gid];
        out.big[gid] = {
            nameAr: FRUIT_NAMES_AR[gid],
            probability: bigTotal > 0 ? Math.round((probs[gid] / bigTotal) * 1000) / 10 : 25,
            roundsSincePredicted: lastPred === undefined ? 'never' : Math.max(0, currentPredictionRound - lastPred - 1)
        };
    }

    return out;
}

// ============================================================
// 🧪 32. اختبار ذاتي
// ============================================================
function runSelfTest() {
    let slots = [
        { id: 1, top: '10%', left: '10%' },
        { id: 2, top: '10%', left: '30%' },
        { id: 3, top: '10%', left: '50%' },
        { id: 5, top: '10%', left: '70%' },
        { id: 4, top: '50%', left: '10%' },
        { id: 6, top: '50%', left: '30%' },
        { id: 7, top: '50%', left: '50%' },
        { id: 8, top: '50%', left: '70%' }
    ];

    trainAlgorithm('تفاح');
    trainAlgorithm('برتقال');
    trainAlgorithm('كرز');
    trainAlgorithm('مانجو');
    trainAlgorithm('عنب');
    trainAlgorithm('تفاح');
    trainAlgorithm('ليمون');
    trainAlgorithm('تفاح');

    let preds = generatePrediction(slots, []);
    let debug = debugPrintAllProbabilities(slots, []);
    let stats = getDetailedStats();

    return { predictions: preds, probabilities: debug, stats: stats };
}
