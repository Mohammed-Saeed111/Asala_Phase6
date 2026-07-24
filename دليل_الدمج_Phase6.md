# أصالة هب — Phase 6: بوابة الحوكمة وإدارة المنصة 🏛️

حزمة **drop-in** كاملة (10 شاشات + سجل تدقيق) — Governance Blue `#2a4d69` · Action Terracotta `#c0573e` · Alert Red `#b3261e` · خط Be Vietnam Pro · RTL · جداول عالية الكثافة.

---

## 📄 الشاشات العشر (+ سجل تدقيق)

| # | الشاشة | المسار |
|---|--------|--------|
| 1 | لوحة الحوكمة (KPIs + sparkline + آخر التدقيقات) | `/gov` |
| 2 | إدارة المستخدمين (بحث + إيقاف/تفعيل) | `/gov/users` |
| 3 | مراقب الضمان (Escrow ledger) | `/gov/escrow` |
| 4 | طابور التوثيق (عارض مستندات جنبًا لجنب) | `/gov/verifications` |
| 5 | التقارير المالية والمدفوعات | `/gov/reports` |
| 6 | تسوية النزاعات والاسترداد | `/gov/settlements` |
| 7 | الأدوار والصلاحيات (Super Admin فقط) | `/gov/roles` |
| 8 | الضرائب والعمولات | `/gov/settings` |
| 9 | مدير التصنيفات الهرمي | `/gov/categories` |
| 10 | حوكمة مناطق الشحن | `/gov/zones` |
| + | سجل التدقيق | `/gov/audit` |

---

## 🧱 المحتوى

### Backend (`backend/src/`)
- **models:** `AuditLog`، `PlatformSettings`، `Category`، `ShippingZone`، `Notification`.
- **controllers:** `governanceController` (لوحة/مستخدمين/توثيق/تدقيق)، `financeController` (ضمان/تقارير/تسويات)، `configController` (إعدادات/تصنيفات/مناطق).
- **routes:** `governanceRoutes.js` → `/api/governance/*`.
- **middlewares:** `adminMiddleware` (أدوار دقيقة: super_admin / financial_manager / auditor)، `authMiddleware`. **utils:** `audit`، `notify`.

### Frontend (`frontend/src/`)
- **components:** `GovLayout` (شريط جانبي بالأدوار + بحث)، `DataTable`، `StatusBadge`، `Sparkline`، `Pagination`، `RequireAdmin`.
- **pages/admin:** 11 صفحة. **hooks:** `usePaged`.

---

## 🔐 الأدوار الدقيقة (Role Management)
| الرتبة | الصلاحيات |
|--------|-----------|
| **super_admin** | كل شيء (بما فيه تغيير رتب المسؤولين) |
| **financial_manager** | الماليات، الضمان، التسويات، الإعدادات، التوثيق |
| **auditor** | قراءة فقط (بدون تعديل) |

- middleware: `requireAdminRole(...)` + `notAuditor` + `adminOnly`.
- كل إجراء حسّاس يُسجَّل تلقائيًا في **سجل التدقيق** (`logAudit`).

---

## 🚀 خطوات الدمج

### الباك إند
1. انسخ `backend/src/{models,controllers,routes,middlewares,utils}/*`.
2. طبّق `src/_app_snippet.js` (ربط `/api/governance`).
3. طبّق `src/_user_snippet.js` (أضف `adminRole` لموديل User + حسابات حوكمة تجريبية).

### الفرونت إند
1. انسخ `frontend/src/{components,pages/admin,hooks}/*`.
2. الصق `frontend/src/_api_additions.js` داخل `services/api.js` (وتأكد من `assetUrl`).
3. طبّق `_app_routes_snippet.jsx` على `App.jsx` + توجيه الأدمن بعد الدخول (`/gov`).

> يتكامل تلقائيًا مع موديلات `Order`/`ServiceBooking`/`Wallet` من المراحل السابقة (استيراد ديناميكي آمن). موديل `Notification` مُضمّن احتياطيًا.

### حسابات الحوكمة التجريبية (بعد seed)
- `super@asalahub.eg` / `123456` → مدير عام
- `finance@asalahub.eg` / `123456` → مدير مالي
- `auditor@asalahub.eg` / `123456` → مدقّق (قراءة فقط)

© 2026 أصالة هب — Phase 6 (Complete).

---

## ✅ تحديث v2: النواقص السبعة المنفّذة

| # | الناقص | التنفيذ |
|---|--------|---------|
| 1 | حجم الضمان الثابت | `getDashboard` يحسب `escrowVolume` فعليًا من `Order`(escrow_held) + `ServiceBooking`(locked)، وأضاف مؤشر **النزاعات النشطة**. |
| 2 | تسوية تسجيل فقط | `settleDispute` ينفّذ **تحويلًا ماليًا فعليًا**: يحدّث حالة الطلب/الحجز + محفظة المزود (فكّ الحجز/صرف/استرداد) + حالة النزاع + إشعارات الطرفين. |
| 3 | دفعات تقديرية | `pendingPayouts` تُجمَّع من **محافظ المزودين الحقيقية** حسب وسيلة التحصيل + endpoint `executePayoutBatch` + زر «صرف» يعمل لكل وسيلة أو للكل. |
| 4 | لا drag-and-drop | endpoint `reorderCategories` + `CategoryManager` بسحب وإفلات (HTML5) لإعادة الترتيب داخل نفس المستوى مع زر «حفظ الترتيب». |
| 5 | لا جرس إشعارات | مكوّن `NotificationBell` مدمج في هيدر `GovLayout` (يقرأ `/api/notifications` + تحديث دوري). |
| 6 | لا تصدير | endpoint `exportReport` (CSV) + أزرار تصدير في **التقارير المالية + مراقب الضمان + سجل التدقيق**. |
| 7 | لا فلترة زمنية | `getFinancialReports?range=month\|quarter\|6m\|year` + مبدّل نطاق في هيدر التقارير. |

### endpoints جديدة
`GET /governance/export?type=escrow|audit|financial` · `POST /governance/payout-batch` · `PUT /governance/categories/reorder` · `GET /governance/reports?range=...`
