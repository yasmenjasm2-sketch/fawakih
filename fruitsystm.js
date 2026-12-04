/**
 * ============================================================================
 * YALLA FRUIT - NEXUS FIRST ALGORITHM ENGINE (AI1)
 * SMART PROBABILISTIC — 17-LAYER ADAPTIVE LEARNING ENGINE
 * [REPEAT-AWARE + SMALL-FRUIT-ROTATION + BIG-DIVERSITY + ADAPTIVE-WEIGHTS + PULSE + PRESSURE + WAVE]
 * ============================================================================
 * محرك احتمالي مطوّر يحافظ على جميع الطبقات الـ 12 الأصلية دون تغيير
 * ويضيف فوقها طبقات وعوامل تخمين إضافية لتعزيز الدقة وفهم إيقاع جولات يلا لايف والتنوع:
 *
 * 🆕 الميزات والعوامل المضافة فوق المحرك الأصلي:
 *  1. [M1 - Adaptive Layer Weighting (L13)]:
 *     تتبع دقة كل طبقة من الطبقات الـ 12 في التنبؤ بالنتائج الفعلية، وتعديل
 *     تأثيرها ديناميكياً لصالح الطبقات الأكثر إصابة في الجلسة الحالية.
 *  2. [M2 - Big Fruit Diversity & Anti-Stagnation]:
 *     تتبع توقعات الفواكه الكبيرة (كرز، بطيخ، مانجو، فراولة) لمنع جمود
 *     نفس التشكيلة الكبيرة في جولات متتالية وإعطاء تنوع ذكي مدروس.
 *  3. [M3 - Momentum & Hourly Pattern Analyzer (L14)]:
 *     كشف إيقاع اللعبة اللحظي (وضع التكرار أم وضع التشتت) + تفعيل تحليل
 *     توزيع الساعات (hourDistribution) للتكيف مع نمط السيرفر الزمني.
 *  4. [M4 - Round Pulse & ABA Alternation Analyzer (L15)]:
 *     تحليل نبض الجولات الأخيرة (التكرار المباشر أو نمط التبادل ABA) ومواءمة
 *     التوازن بين الفواكه الصغيرة والكبيرة في الجولات المتعاقبة.
 *  5. [M5 - Gap Pressure & Streak Exhaustion Analyzer (L16)]:
 *     قياس ضغط الغياب مقارنة بمتوسط الفجوة لكل فاكهة + رصد طول السلسلة الحالية
 *     مقارنة بمتوسط سلاسلها لتقدير احتمالية الاستمرار أو التبديل.
 *  6. [M6 - Mean Reversion & Recent Window Wave Analyzer (L17)]:
 *     مقارنة الحضور الفعلي في النافذة القريبة بالمتوسط العام وكشف الفواكه الباردة
 *     أو الساخنة ضمن آخر 8 جولات لتعزيز دقة الاختيار.
 *
 * الطبقات الأساسية الـ 12 (محفوظة بالكامل):
 *  L1:  Frequency        — تحليل التكرار
 *  L2:  Recency          — اضمحلال مع أرضية
 *  L3:  Markov 1         — P(next | last)
 *  L4:  Markov 2         — P(next | last-1, last)
 *  L5:  Coverage         — تشجيع التكرار المرن
 *  L6:  Gap              — كشف الفواكه "المستحقة"
 *  L7:  Co-occurrence    — أنماط الظهور المتزامن
 *  L8:  Volatility       — موثوقية التنبؤ
 *  L9:  Streak           — كشف السلاسل
 *  L10: Bayesian         — تمهيد موحّد مضاد للتطرف
 *  L11: RepeatTendency   — ميل الفاكهة للتكرار
 *  L12: LoopCycle        — كشف الدورات القصيرة
 * ============================================================================
 */

// ============================================================
// ⚙️ 1. الإعدادات (الأصلية + إعدادات التعزيز)
// ============================================================
const INVERT_PREDICTION_MODE = true;
const LIGHT_JITTER_RANGE = 0.10;
const MAX_WEIGHT_CAP = 45;
const MIN_WEIGHT_FLOOR = 1;

const RECENCY_FLOOR = 0.35;
const COVERAGE_FLOOR = 0.40;

const ENSEMBLE_WEIGHTS = {
    frequency:      0.08,
    recency:        0.12,
    markov1:        0.10,
    markov2:        0.06,
    coverage:       0.08,
    gap:            0.10,
    cooccurrence:   0.05,
    volatility:     0.05,
    streak:         0.05,
    bayesian:       0.06,
    repeatTendency: 0.15,
    loopCycle:      0.10
};

// 🆕 إعدادات الميزات الذكية (إضافية فوق النظام)
const ENHANCEMENT_CONFIG = {
    adaptiveLayerBlend: 0.35,     // نسبة تأثير التقييم الذاتي للطبقات
    momentumWeight: 0.09,         // وزن طبقة زخم اللحظة والوقت (L14)
    pulseWeight: 0.07,            // وزن طبقة نبض الجولات والتبادل (L15)
    pressureWeight: 0.08,         // وزن طبقة ضغط الغياب والسلاسل (L16)
    reversionWeight: 0.07,        // وزن طبقة التوازن والموجات القريبة (L17)
    bigDiversityPenalty: 0.62,    // معامل تقليل تكرار نفس الفاكهة الكبيرة فوراً
    bigOverdueBoost: 1.40         // معامل تعزيز الفاكهة الكبيرة الغائبة طويلاً
};

const MEMORY_WINDOW = 7;
const MAX_GAPS_PER_FRUIT = 20;
const REPEAT_LOOKBACK = 10;

// ============================================================
// 🗂️ 2. قاموس الفواكه
// ============================================================
const fruitNameToIdMap = {
    'برتقال': 1, 'ليمون': 2, 'عنب': 3, 'كرز': 4,
    'تفاح': 5, 'بطيخ': 6, 'مانجو': 7, 'فراولة': 8,
    'orange': 1, 'lemon': 2, 'grape': 3, 'cherry': 4,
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

// متتبّع توقع الفواكه الصغيرة (الأصلي)
let smallPredictionTracker = {};
let currentPredictionRound = 0;

// 🆕 ذاكرة الميزات الجديدة
let bigPredictionTracker = {};      // تتبع توقعات الفواكه الكبيرة للتنوع
let lastBigPairSignature = "";      // بصمة آخر زوج كبير تم توقعه
let layerAccuracyScores = {};       // سجل دقة كل طبقة من الطبقات الـ 12
let lastLayerSnapshot = null;       // لقطة درجات الطبقات في التوقع السابق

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

    // 🆕 تحديث دقة الطبقات بناءً على الفائز الفعلي مقارنة بالتوقع السابق
    evaluateLayerPerformance(roundIds);

    roundSnapshots.push({
        round: roundCounter,
        ids: [...roundIds]
    });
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
        name: fruitName.trim(),
        id: foundId,
        boost: learningBoost[foundId],
        round: roundCounter,
        time: new Date().toLocaleTimeString()
    });

    return {
        success: true,
        id: foundId,
        boost: learningBoost[foundId],
        totalTrained: totalTrained,
        round: roundCounter
    };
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
        let midFreq   = safeDivide(midCount, midTotal, 0);
        let longFreq  = safeDivide(longCount, longTotal, 0);

        let score = (shortFreq * 0.5) + (midFreq * 0.3) + (longFreq * 0.2);
        result[id] = clamp(score, 0, 1);
    }

    return result;
}

// ============================================================
// 🌟 8. الطبقة 2: اضمحلال الحداثة (مع أرضية)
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
// 📏 12. الطبقة 6: تحليل الفجوات
// ============================================================
function layerGap(slots) {
    let result = {};
    for (let slot of slots) result[slot.id] = 0.5;

    let currentRound = roundCounter;

    for (let slot of slots) {
        let id = slot.id;
        let gaps = gapHistory[id];
        let lastRound = lastAppearanceRound[id];

        if (!gaps || gaps.length === 0) {
            if (lastRound === undefined) {
                result[id] = 1.0;
            } else {
                let roundsSince = currentRound - lastRound;
                result[id] = clamp(roundsSince / 10, 0, 1);
            }
            continue;
        }

        let avgGap = mean(gaps);
        if (avgGap <= 0) avgGap = 1;

        let currentGap = lastRound !== undefined ? (currentRound - lastRound) : avgGap * 2;
        if (currentGap < 0) currentGap = 0;

        let overdueRatio = currentGap / avgGap;
        overdueRatio = clamp(overdueRatio, 0, 2);
        result[id] = overdueRatio / 2;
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

    let lastRound = roundSnapshots.length > 0
        ? roundSnapshots[roundSnapshots.length - 1]
        : null;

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
// 🚀 18.5. الميزات الجديدة: التقييم الذاتي، زخم الساعة، نبض الجولات، الضغط، والموجات
// ============================================================

/**
 * 🆕 الميزة 1: تقييم دقة كل طبقة بعد معرفة الفائز الفعلي (L13)
 */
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
        let hitQuality = clamp(0.5 + (winAvg - loseAvg) * 1.25, 0.1, 1.0);

        let prevAcc = layerAccuracyScores[layerName] !== undefined ? layerAccuracyScores[layerName] : 0.5;
        layerAccuracyScores[layerName] = (prevAcc * 0.75) + (hitQuality * 0.25);
    }
}

/**
 * 🆕 الميزة 1: حساب الأوزان المتكيفة ديناميكياً للطبقات الـ 12
 */
function getAdaptiveEnsembleWeights() {
    let adaptive = {};
    let blend = ENHANCEMENT_CONFIG.adaptiveLayerBlend;
    let totalWeight = 0;

    for (let layerName in ENSEMBLE_WEIGHTS) {
        let baseW = ENSEMBLE_WEIGHTS[layerName];
        let acc = layerAccuracyScores[layerName] !== undefined ? layerAccuracyScores[layerName] : 0.5;
        let multiplier = 0.70 + (acc * 0.60);
        let finalW = baseW * ((1 - blend) + (blend * multiplier));
        adaptive[layerName] = finalW;
        totalWeight += finalW;
    }

    if (totalWeight > 0) {
        for (let k in adaptive) adaptive[k] /= totalWeight;
    }
    return adaptive;
}

/**
 * 🆕 الميزة 3: طبقة تحليل زخم اللحظة + بصمة الساعة (L14)
 */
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

        let hourScore = hourTotal >= 5
            ? safeDivide(hourData[id] || 0, hourTotal, 0.125) * 4
            : 0.5;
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

/**
 * 🆕 الميزة 4: طبقة نبض الجولات وكشف نمط التبادل ABA وتوازن الفئات (L15)
 */
function layerRoundPulse(slots) {
    let result = {};
    for (let slot of slots) result[slot.id] = 0.5;

    let n = fullHistory.length;
    if (n < 2) return result;

    let lastId = fullHistory[n - 1];
    let prevId = fullHistory[n - 2];
    let prePrevId = n >= 3 ? fullHistory[n - 3] : null;

    let hasABAPattern = (prePrevId !== null && prePrevId === lastId && prevId !== lastId);

    let recent6 = fullHistory.slice(-6);
    let smallRecentCount = recent6.filter(id => SMALL_FRUIT_IDS.includes(id)).length;
    let bigRecentCount = recent6.filter(id => BIG_FRUIT_IDS.includes(id)).length;

    for (let slot of slots) {
        let id = slot.id;
        let pulse = 0.5;

        if (hasABAPattern && id === prevId) {
            pulse += 0.25;
        }

        if (recent6.length >= 4) {
            if (SMALL_FRUIT_IDS.includes(id) && bigRecentCount > smallRecentCount + 1) {
                pulse += 0.15;
            } else if (BIG_FRUIT_IDS.includes(id) && smallRecentCount > bigRecentCount + 1) {
                pulse += 0.15;
            }
        }

        result[id] = clamp(pulse, 0.1, 1.0);
    }

    return result;
}

/**
 * 🆕 الميزة 5: طبقة ضغط الفجوات واستنفاد السلاسل (L16)
 */
function layerGapAndStreakPressure(slots) {
    let result = {};
    for (let slot of slots) result[slot.id] = 0.5;

    for (let slot of slots) {
        let id = slot.id;
        let gaps = gapHistory[id] || [];
        let lastRound = lastAppearanceRound[id];

        let gapPressure = 0.5;
        if (lastRound !== undefined) {
            let currentGap = Math.max(0, roundCounter - lastRound);
            let avgGap = gaps.length > 0 ? Math.max(1, mean(gaps)) : 4;
            gapPressure = clamp((currentGap / avgGap) * 0.65, 0.1, 1.0);
        } else {
            gapPressure = 0.85;
        }

        let streaks = streakHistory[id] || [];
        let streakPressure = 0.5;
        if (streaks.length > 0) {
            let lastStreak = streaks[streaks.length - 1];
            let avgStreakLen = Math.max(1, mean(streaks.map(s => s.length)));
            if (!lastStreak.closed && lastStreak.length > avgStreakLen) {
                streakPressure = 0.25;
            } else if (!lastStreak.closed && lastStreak.length === 1 && avgStreakLen >= 1.5) {
                streakPressure = 0.70;
            }
        }

        result[id] = clamp((gapPressure * 0.65) + (streakPressure * 0.35), 0.1, 1.0);
    }

    return result;
}

/**
 * 🆕 الميزة 6: طبقة العودة للمتوسط وتحليل موجات آخر 8 جولات (L17)
 */
function layerMeanReversionAndWave(slots) {
    let result = {};
    for (let slot of slots) result[slot.id] = 0.5;

    let totalRounds = fullHistory.length;
    if (totalRounds < 3) return result;

    let windowSize = Math.min(8, totalRounds);
    let recentSlice = fullHistory.slice(-windowSize);
    let expectedShare = windowSize / 8;

    for (let slot of slots) {
        let id = slot.id;
        let recentCount = recentSlice.filter(x => x === id).length;
        let overallRate = safeDivide(fullOccurrences[id] || 0, totalRounds, 0.125);
        let expectedRecent = Math.max(0.5, expectedShare * (overallRate * 8));

        // إذا ظهر الفاكهة أقل من المتوقع في النافذة القريبة ترتفع إشارة العودة للمتوسط
        let deficit = clamp((expectedRecent - recentCount) / Math.max(1, expectedRecent), -0.5, 0.5);
        let score = 0.5 + (deficit * 0.7);
        result[id] = clamp(score, 0.1, 1.0);
    }

    return result;
}

// ============================================================
// 🧬 19. مجمّع الطبقات (الأصلية + التعزيز الذكي)
// ============================================================
function computeEnsembleScores(slots, prevSel) {
    let L_freq    = layerFrequency(slots);
    let L_rec     = layerRecency(slots);
    let L_m1      = layerMarkov1(slots);
    let L_m2      = layerMarkov2(slots);
    let L_cov     = layerCoverage(slots);
    let L_gap     = layerGap(slots);
    let L_co      = layerCooccurrence(slots);
    let L_vol     = layerVolatility(slots);
    let L_streak  = layerStreak(slots);
    let L_bayes   = layerBayesian(slots);
    let L_repeat  = layerRepeatTendency(slots);
    let L_loop    = layerLoopCycle(slots);
    let L_mom     = layerMomentumAndHourly(slots);     // 🆕 الطبقة 14
    let L_pulse   = layerRoundPulse(slots);            // 🆕 الطبقة 15
    let L_press   = layerGapAndStreakPressure(slots);  // 🆕 الطبقة 16
    let L_rev     = layerMeanReversionAndWave(slots);  // 🆕 الطبقة 17

    let breakdownObj = {
        frequency: L_freq,
        recency: L_rec,
        markov1: L_m1,
        markov2: L_m2,
        coverage: L_cov,
        gap: L_gap,
        cooccurrence: L_co,
        volatility: L_vol,
        streak: L_streak,
        bayesian: L_bayes,
        repeatTendency: L_repeat,
        loopCycle: L_loop,
        momentumHourly: L_mom,      // 🆕
        roundPulse: L_pulse,         // 🆕
        gapStreakPressure: L_press,  // 🆕
        meanReversionWave: L_rev     // 🆕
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
        let baseScore =
            (L_freq[id]   || 0) * activeWeights.frequency +
            (L_rec[id]    || 0) * activeWeights.recency +
            (L_m1[id]     || 0) * activeWeights.markov1 +
            (L_m2[id]     || 0) * activeWeights.markov2 +
            (L_cov[id]    || 0) * activeWeights.coverage +
            (L_gap[id]    || 0) * activeWeights.gap +
            (L_co[id]     || 0) * activeWeights.cooccurrence +
            (L_vol[id]    || 0) * activeWeights.volatility +
            (L_streak[id] || 0) * activeWeights.streak +
            (L_bayes[id]  || 0) * activeWeights.bayesian +
            (L_repeat[id] || 0) * activeWeights.repeatTendency +
            (L_loop[id]   || 0) * activeWeights.loopCycle +
            prevBonus[id];

        let momW = ENHANCEMENT_CONFIG.momentumWeight;
        let pulseW = ENHANCEMENT_CONFIG.pulseWeight;
        let pressW = ENHANCEMENT_CONFIG.pressureWeight;
        let revW = ENHANCEMENT_CONFIG.reversionWeight;
        let extraTotal = momW + pulseW + pressW + revW;
        let coreW = Math.max(0.5, 1 - extraTotal);

        let score =
            (baseScore * coreW) +
            ((L_mom[id]   || 0.5) * momW) +
            ((L_pulse[id] || 0.5) * pulseW) +
            ((L_press[id] || 0.5) * pressW) +
            ((L_rev[id]   || 0.5) * revW);

        if (learningBoost[id]) {
            let boostFactor = Math.min(learningBoost[id] * 0.015, 0.12);
            score += boostFactor;
        }

        if (score < 0.001) score = 0.001;
        ensemble[id] = score;
    }

    return {
        scores: ensemble,
        breakdown: breakdownObj
    };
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
// 🎲 21. Jitter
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

    return {
        probabilities: probs,
        breakdown: ensemble.breakdown
    };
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
// 25.5. اختيار الفواكه الصغيرة مع الإدراج الإجباري (الأصلي)
// ============================================================
function selectSmallFruitsWithForcedInclusion(smallPool, weights, count, usedIds) {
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
            return { slot: slot, roundsOut: roundsOut };
        });

    items.sort((a, b) => {
        if (b.roundsOut !== a.roundsOut) return b.roundsOut - a.roundsOut;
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
// 🆕 25.6. الميزة 2: اختيار الفواكه الكبيرة بتنوع ذكي ومنع الجمود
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

    let rawProb = groupTotal > 0
        ? (allProbs[slot.id] / groupTotal) * 100
        : 100 / groupIds.length;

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
// ============================================================
function generatePrediction(slots, previousSelection) {
    try {
        if (!slots || slots.length === 0) {
            throw new Error("بيانات الفواكه مفقودة.");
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

        let smallPicked = selectSmallFruitsWithForcedInclusion(smallPool, weights, 3, usedIds);
        for (let slot of smallPicked) {
            result.push(buildPrediction(slot, 'SMALL', probs, breakdown));
            usedIds.add(slot.id);
            smallPredictionTracker[slot.id] = currentPredictionRound;
        }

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
            fullCount: fullOccurrences[id] || 0,
            windowCount: ai1Occurrences[id] || 0,
            lastRound: lastAppearanceRound[id] !== undefined ? lastAppearanceRound[id] : null,
            roundsSince: lastAppearanceRound[id] !== undefined
                ? (roundCounter - lastAppearanceRound[id])
                : null,
            avgGap: gaps.length > 0 ? Math.round(mean(gaps) * 100) / 100 : null,
            gapStd: gaps.length > 1 ? Math.round(stdDev(gaps) * 100) / 100 : null,
            totalStreaks: (streakHistory[numId] || []).length,
            repeatRate: rec.nextTotal ? Math.round(safeDivide(rec.nextRepeats, rec.nextTotal) * 100) / 100 : null,
            repeatTotal: rec.nextTotal || 0,
            repeatCount: rec.nextRepeats || 0,
            lastPredictedRound: lastPred !== undefined ? lastPred : null,
            roundsSincePredicted: lastPred !== undefined
                ? Math.max(0, currentPredictionRound - lastPred - 1)
                : 'never'
        };
    }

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
        layerAccuracyScores: { ...layerAccuracyScores },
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
        repeatSnapshots: roundSnapshots.length,
        currentPredictionRound: currentPredictionRound,
        smallPredictionTracker: { ...smallPredictionTracker },
        bigPredictionTracker: { ...bigPredictionTracker },
        layerAccuracyScores: { ...layerAccuracyScores }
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
        small: {},
        big: {},
        adaptiveLayerScores: { ...layerAccuracyScores }
    };

    let smallTotal = 0, bigTotal = 0;
    for (let gid of SMALL_FRUIT_IDS) smallTotal += (probs[gid] || 0);
    for (let gid of BIG_FRUIT_IDS) bigTotal += (probs[gid] || 0);

    for (let gid of SMALL_FRUIT_IDS) {
        let lastPred = smallPredictionTracker[gid];
        out.small[gid] = {
            nameAr: FRUIT_NAMES_AR[gid],
            probability: smallTotal > 0
                ? Math.round((probs[gid] / smallTotal) * 1000) / 10
                : 25,
            roundsSincePredicted: lastPred === undefined
                ? 'never'
                : Math.max(0, currentPredictionRound - lastPred - 1)
        };
    }

    for (let gid of BIG_FRUIT_IDS) {
        let lastPred = bigPredictionTracker[gid];
        out.big[gid] = {
            nameAr: FRUIT_NAMES_AR[gid],
            probability: bigTotal > 0
                ? Math.round((probs[gid] / bigTotal) * 1000) / 10
                : 25,
            roundsSincePredicted: lastPred === undefined
                ? 'never'
                : Math.max(0, currentPredictionRound - lastPred - 1)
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
