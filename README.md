# زميلي — ابدأ من هنا (نقطة حفظ 2026-12-30)

العنوان: https://zmili.irahal.online · Worker: `smart-agent` · D1: `smart-db`
النسخة المنشورة الحالية هي Worker متعدد الوحدات من ملفات الجذر: `worker.js` كنقطة دخول، ويستورد `agent-core.js` و`agent-runtime.js` و`ai-router.js`. **تصحيح مصدر الكود:** مجلد `lite/` داخل `zameely-checkpoint-v10.zip` لقطة قديمة (legacy v10) وليست مصدر النسخة المنشورة الحالية؛ `lite/build.py` ينتج Worker أقدم لا يحتوي Agent Core. لا تنشر ناتج `lite/build.py` فوق الإنتاج. التفاصيل في [docs/SOURCE-OF-TRUTH.md](docs/SOURCE-OF-TRUTH.md).

## الحالة
- [x] شات على Workers AI، وحصة يومية 20,000 توكن للمستخدم و200,000 للخدمة
- [x] دخول GitHub فقط (الكود + اختبار محلي)
- [x] GitHub OAuth App اسمه Zmili، والـ Callback مظبوط
- [x] تعديل ملف في مستودع عام عن طريق فرع جديد + Pull Request (اختبار محلي)
- [x] الأسرار، والدومين، والنشر، والدخول الحقيقي والشات (اتأكد 2026-12-30)
- [x] إنجليزي لصفحة المستودعات، وتعديل لحد 5 ملفات في Pull Request واحد، وزر ⇪ من كود الشات (اختبار محلي ومتصفح بمحاكاة GitHub)
- [x] أدوات في الشات: `/web` (متصفح Cloudflare) و `/docs` و `/wiki` (MCP)، من **+** (اختبار محلي بمحاكاة، لسه على الموقع)
- [x] تطبيق موبايل (PWA): زر «📲 نزّل التطبيق» (اختبار محلي، لسه على الموبايل)
- [ ] APK: `.github/workflows/apk.yml` يبنيه على GitHub ويحطه في `public/` ويضيف `assets` في `wrangler.jsonc` (لسه ما اتشغلش). ما تستبدلش `wrangler.jsonc` بعدها بنسخة من غير `assets`. مفتاح التوقيع في كاش Actions: لو اتمسح لازم تشيل التطبيق القديم قبل التحديث
- [x] Secret `TOKEN_KEY` اتضاف (2026-12-30)
- [ ] تفعيل «مستودعاتي» (`TOKEN_KEY`) وتجربتها

## محرك الذكاء الاصطناعي متعدد المزوّدين

- `ai-router.js` يوفّر adapters لـ Cloudflare Workers AI وOpenAI Responses وAnthropic Messages وHugging Face Inference Providers.
- اختيار ترتيب المزوّدين حسب نوع المهمة مع fallback، ويمكن تحديد قائمة مسموح بها عبر `AI_PROVIDER_ORDER`.
- الوضع الافتراضي `mock` و`AI_DATA_POLICY=deny`: لا يتم إرسال محتوى المحادثة لأي مزوّد خارجي.
- تفعيل النماذج الحقيقية يتطلب قرارًا صريحًا وإعداد `AI_ROUTER_MODE=live` و`AI_DATA_POLICY=allow_external` ومفاتيح المزوّدين كـ Cloudflare Secrets. لا تضع المفاتيح في Git.
- اختبارات المحرك: `node --test tests/ai-router.test.mjs`.

## النشر
مستودع خاص `ira7al/Zmili` مربوط بـ Cloudflare Builds (فرع `main`، أمر `npx wrangler deploy`).
أي commit بينشر لوحده. الملفات: `worker.js` و `wrangler.jsonc`.

## الخطوة الجاية
1. ارفع `worker.js` الجديد، وافتح الموقع في Chrome على الموبايل ودوس «📲 نزّل التطبيق».
2. «مستودعاتي»: اخرج وادخل بـ GitHub من جديد، وجرّب Pull Request على مستودع عام تجريبي.
3. جرّب من **+**: **English** و`/web` و`/docs` و`/wiki`.

## تحذيرات
- المتصفح على الخطة المجانية: 10 دقايق في اليوم، وطلب كل 10 ثواني. حد الأدوات 20 للمستخدم و100 للخدمة.
- `/docs` و`/wiki` بيبعتوا السؤال لسيرفر خارجي (Cloudflare أو DeepWiki).
- ما تنشرش النسخة الكاملة (ولا ترفع `.gitlab-ci.yml`): هتمسح النسخة الخفيفة ودخولها.
- `irahal.online` نفسه عليه موقع تاني: ما نلمسوش.
- `public_repo` بتدي صلاحية كتابة على كل مستودعات المستخدم العامة. تغيير `TOKEN_KEY` يلزمه دخول جديد (اخرج وادخل).
- الأسرار ما تتكتبش في الكود ولا تتبعت في شات.

## آخر إضافات
- تشغيل HTML من الرد اتجرب على الموقع ونجح.
- واجهة إنجليزي LTR (لسه ما اتجربتش على الموقع)، ومعاها صفحة «مستودعاتي» ورسائلها.
- تنسيق الردود، وزر نسخ للأكواد، وزر تشغيل لـ JavaScript و HTML في إطار معزول جوه المتصفح (من غير إنترنت). حلقة لا نهائية ممكن تعلّق الصفحة: اقفل التبويب.
- رسالة لما الدخول يفشل، ومسح الجلسات المنتهية وقت أي دخول.
- إنشاء ملف جديد من «مستودعاتي»، وحد 60 طلب مستودعات في اليوم للمستخدم.

## نقطة الاستمرار (وقفنا هنا)
آخر إضافة: مزود AI اختياري، ورسائل أخطاء الشات بالإنجليزي (اختبار محلي، لسه على الموقع).
للمزود: `AI_API_KEY` (Secret) و `AI_BASE_URL` و `AI_MODEL`. المحادثات ساعتها بتتبعت للمزود ده وتكلفتها على صاحب المفتاح.

ملف `zameely-checkpoint-v10.zip` مرجع تاريخي فقط. لا تعدّل `lite/` داخله ولا تنشر ناتجه على الإنتاج؛ استخدم ملفات الجذر الحالية، وراجع `docs/SOURCE-OF-TRUTH.md` قبل أي تغيير في مسار البناء.

| الباقي بالترتيب | المطلوب من صاحب المشروع | تبدأ منين |
|---|---|---|
| تجربة «مستودعاتي» | `TOKEN_KEY` | `lite/repo.js` |
| المستودعات الخاصة | تسجيل GitHub App | `P` في `lite/server.js` |
| لغات تانية على السيرفر | خطة مدفوعة (Containers) | خدمة جديدة |
| Google Drive | OAuth client من Google | زي `oauth` في `server.js` |
| سيرفرات MCP تانية، ومتصفح بيدوس ويملأ | اختيار المطلوب | `lite/tools.js` |
| دمج النسخة الكاملة | قرار: مين يقدر ينشر ويعدّل DNS (المقترح المالك بس) | `src/index.ts` |

## مقترحات وتوصيات
- رسالة وحدود لكل مزود AI، ومتابعة التكلفة.
- رفع مصدر `lite/` كملفات للمستودع بدل zip.

## التركيب والاختبار (Node 22.13+)
```
python3 lite/build.py
for t in lite/*test.mjs; do node $t || break; done
```
التعديل الحالي يكون في وحدات Worker بالجذر (`worker.js` وملف الوحدة المناسب). لا تعتبر `lite/worker.js` ناتجًا صالحًا لإصدار الإنتاج الحالي.


## Multi-provider AI (2026-12-30)
- [x] Added a provider adapter for Cloudflare Workers AI, OpenAI Responses, Anthropic Messages, and Hugging Face Inference Providers.
- [x] Default mode is privacy-safe mock: no model provider receives prompts until both `AI_ROUTER_MODE=live` and `AI_DATA_POLICY=allow_external` are set.
- [x] Added authenticated `GET /ai/status`; it reports provider configuration booleans only and never returns credentials.
- [x] Added redacted provider logging, bounded retries/timeouts, fallback order, and normalized token usage.
- [x] Added mocked adapter tests and setup/security documentation.
- [ ] Live provider smoke test: intentionally blocked until the owner chooses a provider, approves its data-processing terms, and supplies a secret. No paid calls were made in this release.

See [docs/ai-multi-provider.md](docs/ai-multi-provider.md).


## Autonomous Operations Monitor (initial safe release)

- [x] Monitor-only Cloudflare Cron is configured every five minutes; activation requires the reviewed release to be deployed.
- [x] Owner-only Command Center Operations tab reads the latest `ops_cycles` rows through `/ops/cycles` without exposing the log to other accounts.
- [x] Read-only task discovery converts unchecked README checklist items and open GitHub Issues into prioritized proposals; the GitHub App needs `Issues: Read` for the issue portion.
- Checks the public homepage, about page, PWA manifest, and a read-only D1 probe; records each cycle in `ops_cycles`.
- It does not call AI providers, read repository secrets, edit code, push commits, merge PRs, or deploy. See [docs/AUTONOMOUS-OPS-MONITOR.md](docs/AUTONOMOUS-OPS-MONITOR.md).
- Tests: `node --test tests/ops-manager.test.mjs tests/ops-task-discovery.test.mjs tests/ops-cycles-route-e2e.test.mjs`.


## Unified Design System (2026)

- Shared tokens, responsive components, light/dark theme runtime, RTL/LTR direction rules, focus-visible and reduced-motion support are implemented in `design-system.js`.
- The Worker decorates HTML routes only; JSON APIs and binary assets remain unchanged. The PWA caches the shared CSS and theme runtime without caching private API or user data.
- Source inventory, page/route map, asset provenance, and open acceptance gates: [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md).
- The Pinterest short URL could not be inspected, so the implementation preserves the existing neural-logo and warm-paper/rust brand language without claiming exact reference matching.


---

## Latest project checkpoint — 2026-12-31

- **Latest merged main:** PR #163, commit `61f889c11c33d30c338a21f7d824de5ede2c8971` (scheduled read-only repository task discovery; proposal-only Cron).
- **Active implementation branch:** `feat/unified-design-system-after-cron` (rebased by reconstruction from the latest main; preserves scheduled discovery and adds the shared responsive design layer).
- **Current scope:** unified light/dark tokens, RTL/LTR, HTML-only Worker decoration, PWA public offline assets, design-system tests, and documentation. Awaiting branch CI and review; not yet merged or deployed.
- **Safety:** no secrets, DNS, Cloudflare bindings, auth scopes, private data, external AI data policy, Telegram credentials, or APK signing key changes. No production deployment has been made from this branch.
- **Next actions for the next developer:** run all three CI suites; review and merge only if green; deploy through the protected source-attested workflow; verify the exact GitHub SHA and Worker traffic; then complete real two-account, Telegram, Android PWA, agent-provider, production-signed APK upgrade and rollback acceptance tests.
- **Do not declare 100%:** real-device, live integration, production provenance, screenshot comparison, and original-signing-key acceptance evidence remain outstanding. The Pinterest short URL is not yet verified.
- Full handoff and exact next steps: [docs/PROJECT-CHECKPOINT.md](docs/PROJECT-CHECKPOINT.md).


## Approved plan execution (branch + PR only)

- A separate 15-minute owner approval is bound to the exact file contents and test plan using SHA-256; the existing backlog-only approval does not authorize code execution.
- After confirmation, the API uses the installed GitHub App's existing `Contents: Write` and `Pull requests: Write` permissions to create a branch, commit and PR. It never merges or deploys.
- Protected paths, path traversal, oversized changes, replay, expiry, hash mismatch and cross-owner execution are rejected. Missing App write permission fails closed without a PAT/OAuth fallback.
- Implementation and owner workflow: [docs/APPROVED-PLAN-EXECUTION.md](docs/APPROVED-PLAN-EXECUTION.md).

---

## نقطة الحفظ الحالية للمشروع — 2026-12-31 (آخر تحديث)

- **آخر Commit برمجي على main قبل نقطة الحفظ:** d21914247511ef5a0815e0f58013a008a3b29f25. بعده أُضيف Commit توثيقي لحفظ هذه النقطة في README.
- **PR #163 مدموج:** تحليل المستودع والمهام تلقائيًا كل خمس دقائق، قراءة محدودة فقط، وحفظ المقترحات في D1 دون تعديل الكود أو إنشاء PR تلقائيًا.
- **PR #165 مدموج:** نظام تصميم مشترك، ألوان فاتحة/داكنة، دعم RTL/LTR، تحسينات الاستجابة واللمس وإمكانية الوصول، وملفات التصميم العامة مخزنة للعمل دون اتصال.
- **PR #166 مدموج:** موافقة تنفيذ منفصلة مرتبطة ببصمة SHA-256 لمحتوى الملفات والخطة والاختبارات، صلاحيتها 15 دقيقة، وتنشئ Branch وCommit وPR فقط. لا دمج ولا نشر تلقائي. تتطلب صلاحيات GitHub App الموجودة بالفعل Contents: Write وPull requests: Write؛ وإذا لم تكن ممنوحة، التنفيذ يفشل بأمان.
- **PR #167 مدموج:** لوحة Command Center تعرض دورات تحليل المستودع المجدولة منفصلة عن فحوص صحة الموقع، مع عدد الملفات والمقترحات والمهام المحفوظة وحالة فشل/اقتطاع الشجرة.
- **CI على PR #166:** Worker Validation وAgent Core وAI Router — الثلاثة نجحوا على Commit f1c875baf7dc01b7d5bb17fdfb266627e2db5072 قبل الدمج.
- **التصميم لم يُنشر بعد:** آخر قراءة Cloudflare أظهرت Worker smart-agent نسخة 170 وحركة 100%، لكن بصمة المصدر لا تزال 7c120728e5419672aa2ddee57990e528131a7754 مع علامة direct-cloudflare-api-20261231-1528. هذا لا يثبت تشغيل الكود الحالي.
- **النشر الرسمي:** استخدم [Deploy Zmili production (source-attested)](https://github.com/ira7al/Zmili/actions/workflows/deploy-production.yml)، اختر main، واجعل confirm_production=deploy، ثم وافق على بيئة production إن طُلب ذلك. يجب أن يطابق ملخص النشر Commit 2cc97259144d1e8b36ccebecbe8b3da88b13f108 أو أحدث Commit موثق على main. لا تستخدم نشر Cloudflare مباشرًا بديلًا.
- **اختبارات القبول المتبقية:** حسابان حقيقيان وعزل الذاكرة والصلاحيات، رسالة Telegram فعلية وإعادة الإرسال، تعاون الوكلاء بمزوّد AI حي بعد موافقة سياسة البيانات، PWA على هاتف Android دون اتصال وإشعارات، ترقية APK بمفتاح الإنتاج الأصلي، مقارنة صور التصميم بالمرجع، وإثبات نشر المصدر والتراجع الآمن.
- **قيود ثابتة:** لا تغيّر الأسرار أو DNS أو Cloudflare bindings، لا توسّع صلاحيات GitHub App، لا ترسل بيانات المحادثات لمزوّد خارجي دون تفعيل صريح للسياسة، لا تنشئ مفتاح APK بديلًا، ولا تحذف بيانات أو تدمج/تنشر دون بوابة الموافقة المناسبة.

**آخر نقطة للمطور التالي:** ابدأ من أحدث main؛ وهو يتضمن Commit البرمجة 2cc97259144d1e8b36ccebecbe8b3da88b13f108 ونقطة الحفظ التوثيقية التي تليه. راجع docs/PROJECT-CHECKPOINT.md وdocs/APPROVED-PLAN-EXECUTION.md، ثم شغّل النشر الرسمي الموثّق المصدر بعد التحقق من الأسرار المحمية دون قراءتها، وأكمل اختبارات القبول الواقعية المذكورة أعلاه. لا تعلن 100% قبل وجود أدلة لكل بوابة.
