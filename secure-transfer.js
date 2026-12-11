/**
 * ملف الحماية المستقل (secure-transfer.js)
 */
(function() {
    const _encKey = "aGFtemFnbWFpbDIwMjdr";
    
    function _getSecureKey() {
        try { return atob(_encKey); } catch (e) { return ""; }
    }

    window.SecureTransferAuth = {
        generateOtp: async function(db, oldId, otpCode, newDeviceId, now, expiresAt) {
            const password = _getSecureKey();
            if (!password) throw new Error("خطأ في مصادقة النظام");
            
            return await db.ref('requests/' + oldId).update({
                transferOtp: {
                    code: otpCode,
                    targetDeviceId: newDeviceId,
                    createdAt: now,
                    expiresAt: expiresAt
                },
                adminPassword: password
            });
        },

        executeTransfer: async function(db, verifiedOldId, newDeviceId, freshData, remaining, now) {
            const password = _getSecureKey();
            if (!password) throw new Error("خطأ في مصادقة النظام");

            // أ. تفعيل الجهاز الجديد
            await db.ref('requests/' + newDeviceId).set({
                deviceId: newDeviceId,
                code: 'TRF-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
                status: 'approved',
                timestamp: now,
                startTimestamp: now,
                approvedAt: now,
                expiryTimestamp: freshData.expiryTimestamp,
                durationDays: freshData.durationDays || null,
                durationLabel: freshData.durationLabel || 'منقول',
                originalStart: freshData.startTimestamp || freshData.timestamp || null,
                transferredFrom: verifiedOldId,
                transferredAt: now,
                adminPassword: password
            });

            // ب. إيقاف الجهاز القديم وحذف رمز التحقق
            await db.ref('requests/' + verifiedOldId).update({
                status: 'expired',
                transferredTo: newDeviceId,
                transferredAt: now,
                adminPassword: password,
                transferOtp: null
            });

            // ج. سجل النقل (تم تأمينه لمنع تعطل الواجهة إذا فشل السجل)
            try {
                await db.ref('transfers_log').push({
                    from: verifiedOldId,
                    to: newDeviceId,
                    remainingMs: remaining,
                    oldExpiry: freshData.expiryTimestamp,
                    oldLabel: freshData.durationLabel || null,
                    timestamp: now,
                    adminPassword: password // إرسال كلمة المرور للسجل
                });
            } catch (logErr) {
                console.warn("تم النقل بنجاح، ولكن تعذر حفظ السجل:", logErr.message);
            }
        }
    };
})();
