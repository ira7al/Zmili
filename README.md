> **Latest release checkpoint — 2027-01-02 13:09 UTC:** The last protected Production release is run [#53300987601](https://github.com/ira7al/Zmili/actions/runs/53300987601), deployed from `97266d55ea1f26af5018459dc54b017735956b5f` (`smart-agent` v275 and `zmili-activity` v26, both 100% traffic). Latest main code commit is `a875d301656f55dc00813a334af4051024877005` (PR #262): landing-page copy now correctly says GitHub sign-in is required, with regression tests; main Worker Validation, Agent Core and Pages checks passed. This newer copy fix is verified in staging run [#53301762524](https://github.com/ira7al/Zmili/actions/runs/53301762524): `smart-agent-staging` v21 and release-audit v20, exact source markers, 100% traffic, staging D1 only, AI mock/deny. **The copy fix is not yet deployed to Production**; the protected Production workflow must be run on the latest main commit before it is live. Real owner login, tenant isolation, Telegram, live provider AI, physical-device PWA, signed APK and rollback acceptance remain open.

# زميلي — ابدأ من هنا (نقطة حفظ 2026-12-30)

> **Latest production checkpoint — 2027-01-01 16:19 UTC:** PRs #202, #204, #203 and #205 are merged. Current `main` is `847e225754fff1fe5d832dc809d3aeb4c1163382`; all five post-merge CI jobs and Pages deployment passed on the runtime source commit `3fe3b8f47c0ce367e02c528867b49d8d6d6fa659`, and the later docs-only commit passed Worker Validation and Pages deployment. Cloudflare `smart-agent` is now on version 239 (`96af95a9-3127-43bc-86e8-f5d7ed7cb850`), 100% traffic, with the outgoing `ACTIVITY -> zmili-activity` binding. Read-only inspection of its deployed bundle confirms the owner-only `/activity` handler and the permission-resilient discovery code are present. **Important provenance gap:** its `ZMILI_BUILD_COMMIT` / `ZMILI_BUILD_RUN_ID` markers still identify old commit `57e5d7f516c5043d33f15e3655d6415a7ddd0f6f` / old run `53084503959`; that old source-attested workflow attempt failed its binding check before the binding was deployed. Therefore the feature is deployed, but the current production release is not yet source-attested to current `main`. PR #206 adds live anonymous-`/activity` and non-GET smoke checks. Final step: run the protected production workflow from current `main` with `confirm_production=deploy` and approve the `production` environment; it must verify fresh markers, binding, smoke tests and 100% traffic.


> **Latest verified checkpoint — 2027-01-01 16:16 UTC (supersedes older PR/deployment notes below):** PR #202 (documentation), #204 (permission-resilient task discovery), and #203 (owner-only activity route + `ACTIVITY` service binding) have been merged into `main`. The resulting production-source commit is `3fe3b8f47c0ce367e02c528867b49d8d6d6fa659`. All five PR checks passed on #203/#204; post-merge main CI and Pages deployment are running. **Production `smart-agent` has not yet been updated**: Cloudflare still reports its prior version and no outgoing `ACTIVITY` binding. The protected `Deploy Zmili production (source-attested)` workflow is manual (`main` + `confirm_production=deploy`) and requires the configured `production` environment credentials/approval. Do not claim the live `/activity` route until that workflow succeeds and verifies source/run markers, the binding and 100% traffic. GitHub App Issues: Read remains ungranted; PR #204 lets Contents-based README/TODO discovery continue independently and report Issues as partial/degraded.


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


## Unified Design System (2027)

- The owner-approved identity is binding across the site, workspace, PWA and native app: purple `#171043`, coral `#ff7a8a`, mint `#6ff2c8`, lilac `#a99bff`, Alexandria, Arabic RTL and English LTR.
- `design-system.js` provides reusable light/dark tokens, responsive components, focus-visible states and reduced-motion rules; HTML-only decoration leaves JSON APIs and binary assets unchanged.
- The root landing uses pinned Three.js 0.180.0 with chat-bubble, open-book, linked-rings and sphere morphs, low-memory tuning and a 2D fallback. The PWA never caches authenticated HTML or private API/user data.
- The Expo Android/iOS client now supports Alexandria, persisted light/dark and Arabic/English preferences, RTL/LTR and reduced-motion behavior.
- Source inventory, page/route map, asset provenance, and open acceptance gates: [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md).


---

## Latest project checkpoint — 2027-01-02

- **Latest application code:** PR #256, commit `e239414091040b80d30c4f5843847836d26e5b06` (pinned root Three.js 0.180.0, four-form particle morph, low-memory and 2D fallback). Latest main documentation checkpoint commit: `4e0ba3df841f37e5c80701eece6a15a0d050c465`.
- **Recent merged PRs:** #252 unified the official web/PWA design system; #253 corrected guest-first production smoke checks; #255 brought the official identity to the Expo app; #256 optimized the root 3D scene.
- **CI:** PR #252 passed Agent Core and Worker Validation; #253 passed Worker Validation; #255 passed Worker Validation and Mobile Validation (Expo dependency alignment, TypeScript, Expo Doctor, Android/iOS exports); #256 passed Agent Core and Worker Validation on its PR head.
- **Staging:** PR #254 and follow-up PR #258 synced main into staging. Source-attested staging workflow run `53299971405` succeeded from staging commit `f95efac17fca24ba2f71c7a7885fd8d1b64722dc`: application Worker version 20 and release-audit Workflow version 19 each carry exact commit/run markers, use AI mock/deny policy and staging-only D1, and receive 100% traffic. Smoke tests passed; Firecrawl confirmed `/` and `/about` HTTP 200, root guest CTA and Three.js r180 marker. Detailed evidence: [staging acceptance record](docs/acceptance/STAGING-ACCEPTANCE-2027-01-02.md).
- **Production:** still source-attested to commit `92e8525d207d8541b30267aa81591210a11ce48b`; the new main design/mobile/landing changes are not yet deployed to production. The latest D1 backup is `zmili/production/smart-db/2027-01-02/d030bc3a-8113-45eb-92b6-20c3dd519f49-000002aa-00000010-00005154-ae9e6e1a7d7f8737e23de03a07dbca7b.sql` (662,374 bytes, 2027-01-02 12:00:46 UTC); its fetched `.verified.json` attestation reports `status=verified`, matching SQL MD5/R2 ETag, and an isolated restore of 21 tables, 18 indexes and 6 ops_tasks. Production root and `/about` both return HTTP 200; root is still an older page without the new Three.js r180 marker/shared token stylesheet. Production `smart-agent` v273 and `zmili-activity` v24 remain at 100% traffic on source commit `92e8525d207d8541b30267aa81591210a11ce48b` / run `53295616403`.
- **Next release gate:** use the protected source-attested production workflow from `main` with `confirm_production=deploy`, `confirm_backup_restore=verified`, and `apply_schema_migrations=apply`, then complete the required GitHub environment approval. Do not deploy directly through the Cloudflare API.
- **Remaining acceptance:** authenticated owner login/session verification, visual review on physical Android and desktop, accessibility/performance profiling, live connector/Telegram/provider acceptance, original APK signing-key upgrade check, and rollback rehearsal. No 100% completion claim is made.
- **Repository/infra access limits:** the connected GitLab project lookup did not expose a populated ZMILI source repository, and no VM/SSH session is connected. GitHub `ira7al/Zmili` remains the active source of truth. Keep its visibility public until the owner's planned change window around 2027-01-08.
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
- **التصميم لم يُنشر بعد:** آخر قراءة Cloudflare أظهرت Worker smart-agent نسخة 174 وحركة 100%، لكن بصمة المصدر لا تزال 7c120728e5419672aa2ddee57990e528131a7754 مع علامة direct-cloudflare-api-20261231-1528. هذا لا يثبت تشغيل الكود الحالي.
- **النشر الرسمي:** استخدم [Deploy Zmili production (source-attested)](https://github.com/ira7al/Zmili/actions/workflows/deploy-production.yml)، اختر main، واجعل confirm_production=deploy، ثم وافق على بيئة production إن طُلب ذلك. يجب أن يطابق ملخص النشر Commit d21914247511ef5a0815e0f58013a008a3b29f25 أو أحدث Commit موثق على main. لا تستخدم نشر Cloudflare مباشرًا بديلًا.
- **اختبارات القبول المتبقية:** حسابان حقيقيان وعزل الذاكرة والصلاحيات، رسالة Telegram فعلية وإعادة الإرسال، تعاون الوكلاء بمزوّد AI حي بعد موافقة سياسة البيانات، PWA على هاتف Android دون اتصال وإشعارات، ترقية APK بمفتاح الإنتاج الأصلي، مقارنة صور التصميم بالمرجع، وإثبات نشر المصدر والتراجع الآمن.
- **قيود ثابتة:** لا تغيّر الأسرار أو DNS أو Cloudflare bindings، لا توسّع صلاحيات GitHub App، لا ترسل بيانات المحادثات لمزوّد خارجي دون تفعيل صريح للسياسة، لا تنشئ مفتاح APK بديلًا، ولا تحذف بيانات أو تدمج/تنشر دون بوابة الموافقة المناسبة.

**آخر نقطة للمطور التالي:** ابدأ من أحدث main؛ وهو يتضمن Commit البرمجة d21914247511ef5a0815e0f58013a008a3b29f25 ونقطة الحفظ التوثيقية التي تليه. راجع docs/PROJECT-CHECKPOINT.md وdocs/APPROVED-PLAN-EXECUTION.md، ثم شغّل النشر الرسمي الموثّق المصدر بعد التحقق من الأسرار المحمية دون قراءتها، وأكمل اختبارات القبول الواقعية المذكورة أعلاه. لا تعلن 100% قبل وجود أدلة لكل بوابة.


---

## نقطة حفظ تشغيلية — 2026-12-31 (بعد PR #169)

### مصدر الكود والاختبارات
- آخر main: 83f13abf93db885c021ab0f32fc27f6e8f00992d.
- [PR #168](https://github.com/ira7al/Zmili/pull/168): توحيد قراءة مفتاح GitHub App ودعم PEM مع LF/CRLF وescaped newlines، وتصحيح تحويل PKCS#1 إلى PKCS#8.
- [PR #169](https://github.com/ira7al/Zmili/pull/169): دعم مفاتيح RSA بصيغة Base64 DER (PKCS#8/PKCS#1) وBase64 PEM.
- اختبارات PR #168 الثلاثة نجحت. اختبارات PR #169: Worker Validation وAgent Core نجحا؛ اختبارات صيَغ المفاتيح شُغّلت محليًا بنجاح.
- البحث في ملاحظات المستخدم موجود بالفعل في صفحة /memory، واختبار الواجهة يتحقق من حقل البحث، ودعم العربية وإتاحة النتائج.

### الإنتاج والنشر المرتبط بالمصدر
- Cloudflare Workers Builds بنى Commit 83f13abf93db885c021ab0f32fc27f6e8f00992d بنجاح من فرع main عبر GitHub connection.
- Build ID: 0dc28f5a-9543-4a8a-b1a5-3665d7589e6e.
- Worker smart-agent أصبح النسخة 179، وتوزيع الحركة 100% على هذه النسخة.
- سجل Cloudflare Build يربط البناء بالـCommit أعلاه. لكن متغيري ZMILI_BUILD_COMMIT وZMILI_BUILD_RUN_ID داخل Worker ما زالا يحملان علامات أقدم؛ لذلك لا تعتبر بوابة التحقق الخاصة بعلامة الإصدار الرسمية مكتملة حتى تحديثها والتحقق منها عبر مسار النشر المحمي.

### عطل GitHub App — يحتاج تدخل مالك السر
- Cron ما زال يعمل كل خمس دقائق. في D1 حتى آخر فحص: 20 دورة صحة ناجحة، مقابل 8 دورات اكتشاف متدهورة.
- كل دورات الاكتشاف الثماني سجلت صفر ملفات ممسوحة، وصفر مقترحات، وصفر مهام مستوردة.
- بعد PR #168 تغير الخطأ من Invalid PKCS8 input إلى خطأ تنسيق آمن. وبعد PR #169 أصبح github_app_private_key_invalid. هذا يثبت أن الكود الجديد يعمل، لكن القيمة المخزنة حاليًا في GITHUB_APP_PRIVATE_KEY لا يمكن استيرادها كمفتاح RSA غير مشفر صالح بصيغ PKCS#8/PKCS#1 المدعومة.
- لم نقرأ قيمة السر أو نعرضها أو نغيّرها، ولم نوسّع صلاحيات GitHub App.
- **إجراء المالك المطلوب:** من GitHub App Zmili افتح Private keys وأنشئ/نزّل مفتاح RSA جديدًا غير مشفر بصيغة PEM، ثم حدّث سر Cloudflare Worker المسمى GITHUB_APP_PRIVATE_KEY بالمحتوى الكامل للملف. لا ترسل المفتاح في المحادثة ولا تضعه في Git. اترك App ID وInstallation ID والصلاحيات الحالية كما هي. بعد التحديث انتظر دورة Cron التالية وتحقق من ظهور healthy ووجود ملفات ممسوحة.

### بيانات الإنتاج والقبول الواقعي
- D1: team_runs=0 وteam_artifacts=0 وworkflow_drafts=0؛ لم يُسجل تشغيل فريق حقيقي أو مسودة محفوظة في الحسابات حتى الفحص.
- Telegram: سجل تشغيلين تاريخيين فاشلين، ولا يوجد رد ناجح مثبت حتى الآن.
- إعدادات الإنتاج الحالية التي رُصدت: AI_ROUTER_MODE=live وAI_DATA_POLICY=allow_external. لم نعدّلها. لا ترسل محتوى محادثات أو بيانات خاصة لمزوّد خارجي قبل موافقة صريحة منفصلة على مشاركة البيانات.
- ما زال مطلوبًا: اختبار حسابين حقيقيين وعزل الذاكرة، تنفيذ Branch/File/PR من جلسة مالك فعلية، رسالة Telegram حقيقية ومنع replay، تثبيت PWA واختبار offline على Android، ترقية APK بمفتاح التوقيع الأصلي، اختبار تعاون الوكلاء بموافقة مشاركة البيانات، ومراجعة rollback.
- لا تعلن اكتمال المشروع أو 100% قبل وجود أدلة لهذه الاختبارات.

**نقطة البدء التالية:** لا تغيّر الكود عشوائيًا. اطلب من المالك تحديث GITHUB_APP_PRIVATE_KEY بأمان، ثم تحقق من دورة Cron. بعدها أكمل اختبارات GitHub الفعلية وTelegram والموبايل، وحدّث علامات المصدر عبر مسار الإصدار المحمي.


---

## Cinematic Zmili public site — 3D release slice (2026-12-31)

- Added the bilingual public experience at `/about` and `/platform`, preserving the existing root workspace, GitHub OAuth and authenticated routes.
- The landing page contains the requested sections: autonomous AI team, command-to-delivery workflow, THINK/REMEMBER/EXECUTE/EVOLVE, agents, integrations, projects, memory, governed operations, future vision and final CTA.
- Added a pinned Three.js `0.180.0` WebGL particle renderer. The particle cloud morphs through atom/orbit, neural brain, central core, globe and robot-like forms as the user scrolls; pointer parallax and timestamp are included.
- Canvas 2D remains as a fallback if WebGL or the Three.js CDN is unavailable. Particle count scales down on mobile/low-memory devices and reduced-motion users receive a static render.
- The existing cosmic design-system CSS/client is reused for workspace pages; `cosmic-landing` prevents the global backdrop from duplicating the landing scene.
- English/Arabic copy switching and RTL/LTR support are included. The current page uses the existing Cloudflare Worker runtime; Next.js, R3F, GSAP and Expo remain a separately scoped frontend/app extraction, not a claim about the current deployment.
- Integrations are catalogue targets, not proof of live account connections. Project dashboard values are explicitly illustrative.
- Documentation: [docs/PUBLIC-SITE-REDESIGN.md](docs/PUBLIC-SITE-REDESIGN.md). Worker Validation syntax-checks `public-site.js`; public page tests cover routes, CTA navigation, renderer, scroll morph and fallbacks.
- No secrets, auth scopes, GitHub App permissions, D1 data/schema, DNS, Cloudflare bindings, AI data policy or APK signing key changed. After PR #174 merged as `a107a91ad1c28ee59369cb418ab64c9fc6f1fb38`, Cloudflare Workers Build `f31e4097-9e3f-4e19-9276-9a04b19696b4` succeeded from that exact commit and deployed `smart-agent` version **182** (Version ID `eb80e65d-1cf4-42f7-892a-03b6e99efebe`, Deployment ID `a3723de5-ddec-452a-b200-9ed4d0556a9d`) to **100%** traffic. The production visual/device review, release-marker verification and rollback rehearsal remain open.
- Next: CI, review, merge, protected source-attested deployment, then real desktop/Android visual and performance acceptance.


## Final public-site release checkpoint — 2026-12-31

- PR #174 merged as `a107a91ad1c28ee59369cb418ab64c9fc6f1fb38`: cinematic public site, pinned Three.js 0.180.0 renderer, scroll-morphed particle forms, native OAuth links and preserved workspace routes.
- PR #175 merged as `e062a28b79cd0b792d598a4c125685d2e4520e58`: production smoke now waits for Cloudflare Workers Build and verifies the native OAuth links; main Worker Validation passed.
- PR #176 merged as `71ba3417ebdf63a76be13dedf82d2f7ad75c4e80`: public cosmic theme forced dark, workspace theme toggle isolated from the landing, and Arabic copy coverage expanded. Agent Core and Worker Validation passed on main.
- Cloudflare Build `a03a048f-92f0-454e-94d6-66ae8553795b` succeeded from the exact PR #176 merge commit. Worker `smart-agent` version **184** is deployed to **100%** traffic. Version ID `1a186c79-dc08-46e4-8b23-0b8895ca3f0c`; Deployment ID `13e2b1cb-f3b0-407a-95ba-7dca3eb23911`.
- Live Firecrawl verification returned HTTP 200 for `/about`; page HTML carries `cosmic-landing`, dark theme, no workspace theme toggle, the Three.js r180 renderer marker, all requested section IDs and Arabic labels for stages/agents.
- [PR #173](https://github.com/ira7al/Zmili/pull/173) was closed as superseded by #174.
- Outstanding acceptance: physical Android/desktop visual review, low-memory WebGL failure/reduced-motion test, accessibility/performance profiling and rollback rehearsal. The separate Expo mobile app and Next.js/R3F/GSAP extraction have not yet been built; they remain a separate phase.


### Contact CTA correction — 2026-12-31
- PR #178 merged as `725523be42a6467975e13e1aae10e1f93fc8d01b`; the public contact CTA now opens the existing workspace rather than using an unverified email address.
- Agent Core and Worker Validation both passed on the merge commit.
- Cloudflare Build `bf8bbbcc-8cc5-4796-83dd-39f3c19172ad` succeeded from the exact commit. Worker `smart-agent` version **186** receives **100%** traffic; Version ID `0d10a476-f49a-40f8-ad90-8f69f7766141`, Deployment ID `382c0329-087b-4ea9-9e69-6d43b6a1c558`.
- Live scrape of `/about` returned HTTP 200 and confirmed dark theme, Three.js r180, Arabic labels, all requested section IDs, no workspace theme toggle and no placeholder contact email.
- Pricing anchor exists, but verified plan names/prices/entitlements have not been supplied; a commercial pricing table remains intentionally unpublished.


## Consolidated execution reference — 2026-12-31

- Read [docs/EXECUTION-REFERENCE.md](docs/EXECUTION-REFERENCE.md) for the canonical architecture, D1 inventory, safety boundaries, acceptance gates and objective-progress rules.
- PR #181 merged as `2bc2e9f6f063c47d62093a137b67c7f73b73afc2`: Expo PKCE OAuth and revocable mobile sessions. All four CI workflows passed; Cloudflare Build `3559c7e0-2d48-47aa-a270-156df178da82` succeeded from that exact commit and Worker 189 received 100% traffic.
- PR #182 merged as `5834492d19453fd7b9a9137baa3a04af5720cdeb`: private read-only ActivityBridge RPC. All four CI workflows passed; Cloudflare Build `48962909-a55a-43a5-90df-30ab8d03f0cd` succeeded from that exact commit and Worker 190 received 100% traffic.
- PR #183 is merged: private `zmili-activity` Worker source and protected deployment workflow are in main. The separate Worker is not yet deployed and public `/activity` delegation remains deferred.
- Live OAuth checks: `/login/github` redirects to GitHub; the request carries callback `https://zmili.irahal.online/callback/github`; invalid mobile PKCE input returns HTTP 400, and an incomplete callback returns a controlled redirect instead of the disabled OAuth 503. These do not prove a completed real-user login or saved callback setting inside GitHub Developer Settings.
- D1 inspection: the latest eight `ops_discovery_cycles` rows are degraded with `github_app_private_key_invalid`, scanning/importing zero records. The secret binding exists but its current value is not a valid importable RSA PEM/DER key. Owner must update `GITHUB_APP_PRIVATE_KEY` securely in Cloudflare; never paste the PEM in chat or Git.
- GitHub App Issues: read remains a separate permission requirement. No permission was expanded.
- Objective progress remains **65.0% (26/40)**. New merged code and CI do not close owner-run Android, account-isolation, Telegram, PWA, APK or activity-Worker acceptance.


## Latest delivery checkpoint — 2026-12-31 20:24 UTC

- PR #183 merged as `3f1388a18e4e92a7eb909bb34dcff9d450f55b9b`; Worker Validation and Agent Core passed.
- Cloudflare Build `4a878a39-6592-4125-a68c-a141cf31de2f` succeeded for that exact main commit. Existing Worker `smart-agent` version **191** receives 100% traffic. This does not mean the separate `zmili-activity` Worker is deployed.
- The protected production workflow now includes deploy-and-verify for `zmili-activity`. It has not been run; the new Worker and public /activity route remain inactive.
- The last eight D1 repository-discovery cycles are degraded with `github_app_private_key_invalid` and zero records scanned. Owner must securely update the existing Cloudflare Worker secret `GITHUB_APP_PRIVATE_KEY` with a valid RSA PEM/DER key from the existing GitHub App. Never paste the key in chat or Git.
- The OAuth client ID and secret bindings are present; live login start redirects to GitHub, and incomplete callback/invalid mobile PKCE checks no longer return the disabled OAuth 503. Real successful owner login/device acceptance remains open.
- GitHub App Issues: read is not automatically granted. The activity Worker reports permission_required unless that read-only permission already exists.
- Objective progress remains **65.0% (26/40)**; synthetic tests and merged code do not close real Android, tenant-isolation, Telegram, PWA, APK or activity-sync acceptance.


## Operational checkpoint — 2027-01-01 15:58 UTC

This section supersedes earlier activity-worker deployment notes above where they say the private Worker does not yet exist. Historical checkpoints are retained for audit history.

### Verified current state
- Latest inspected `main`: `3907d43290300a56d93428aec210fbc07a0a6249` (staging account configuration fix). Worker Validation and static Pages deployment completed successfully for this commit.
- Isolated staging source-attested deployment succeeded on commit `8ea5e0b0432ce413e45c2e6be50c915fe7b4076c`; staging observability remains disabled, preserving the privacy boundary.
- Cloudflare API confirms private Worker `zmili-activity` now exists and is deployed at 100% traffic, with hourly Cron, D1 `smart-db`, Workers AI, and private `SMART_AGENT` ActivityBridge binding. This supersedes the earlier statement that the Worker was absent. The inspected Cloudflare deployment does not by itself prove a matching GitHub source SHA.
- Cloudflare API confirms `smart-agent` serves `zmili.irahal.online` at 100% traffic, but its deployed bindings do not yet include outgoing `ACTIVITY` service binding. Therefore public `/activity` delegation is not live.
- D1 currently contains 301 `repo_activity` rows and 11 `repo_digest` rows. These counts do not prove that the latest scheduled sync is healthy or that the data is current.
- The six latest `ops_discovery_cycles` (15:30–15:55 UTC) are `degraded`, with zero documents scanned, zero candidates and zero imported tasks. The current failure is GitHub App installation-token HTTP 422: `The permissions requested are not granted to this installation.` This is now a missing installation permission, not the earlier private-key parse failure.
- The minimal requested owner action is to grant/approve GitHub App `Issues: Read` on the existing installation. Do not broaden other permissions or share any key/token in chat.
- PR #186 (`feat/authenticated-activity-route-delegation`, head `e3f7e00ec7b331765f956d62cebb8015ebf768aa`) is open, mergeable, and its five checks pass. It adds owner-only authenticated GET delegation for `/activity` and `/activity/*`, including native mobile Bearer auth. It remains unmerged; the PR description's old claim that the Worker is missing/private key invalid must be refreshed.
- No production `ACTIVITY` binding or route has been deployed from PR #186. Do not claim the public Activity UI is live.

### Next execution order
1. Owner grants the narrowly scoped GitHub App `Issues: Read` permission and accepts the installation permission update.
2. Verify the next scheduled discovery cycle succeeds and the token probe clears; confirm branch/commit/PR collection continues even if issue collection is unavailable.
3. Refresh PR #186's deployment-gate description against the current state, re-run checks if its base needs updating, and review the exact diff.
4. Merge only after the permission gate and current review policy are satisfied; then use the protected source-attested production workflow (never direct Cloudflare upload) to deploy the `ACTIVITY` binding and verify exact source/run markers plus 100% traffic.
5. Verify anonymous redirect, non-owner 403, owner access, native mobile owner access, non-GET 405, missing-binding 503, `/activity/api` data, hourly sync, unique upserts and Arabic digest.
6. Continue the owner-run acceptance gates in Issue #26: real GitHub OAuth/session, two-account isolation, repo branch/file/PR workflow, approvals/cancel/resume, real Telegram delivery/replay, Android PWA offline/update, original-key APK upgrade, Expo device auth, accessibility/performance, backup/restore and rollback.
7. Keep objective progress at 65.0% (26/40) until evidence-based acceptance closes additional units. Do not count documentation, unmerged PRs, synthetic CI or row counts alone as completed acceptance.

### Safety
No GitHub App permission, secret, DNS, production binding, production route, D1 data, AI data policy or APK signing key was changed during this verification. The staging privacy boundary remains unchanged. Repository is intentionally public for now; do not change visibility without a separate request.


### Follow-up after current-main route reconstruction — 2027-01-01 16:02 UTC
- The original PR #186 was found to be 16 commits behind current main. Its code was not merged.
- A fresh current-main implementation is now in draft PR #203: https://github.com/ira7al/Zmili/pull/203. It reapplies the authenticated owner-only activity route, private service binding, robots exclusion and route tests against main `3907d43290300a56d93428aec210fbc07a0a6249`.
- PR #203's Worker Validation, Agent Core, AI Router and Mobile checks were queued/in progress at this checkpoint; no result is claimed yet.
- Keep PR #203 draft and do not merge/deploy until the owner grants GitHub App `Issues: Read`, the next discovery cycle is healthy, and the full current-main CI/review gate passes.


### Activity sync verification — 2027-01-01 16:00 UTC
- A fresh read-only D1 query confirms `repo_activity=322` and `repo_digest=12`.
- Latest digest window ended at 16:00:19 UTC, contains 23 changed items, reports `issues_status=permission_required`, and records Workers AI model `@cf/meta/llama-3.3-70b-instruct-fp8-fast`. This is evidence that the hourly activity sync and Arabic digest generation are functioning for available branches/commits/pull requests; Issues collection remains unavailable due to the missing permission.
- Keep this separate from the five-minute `ops_discovery_cycles`: its latest 16:00:49 UTC cycle remains degraded with zero documents scanned because GitHub App installation-token creation requests a permission not granted to the installation.


### Permission-resilient discovery follow-up — 2027-01-01 16:06 UTC
- A code-level cause was identified: scheduled and interactive task discovery requested `Contents: Read` and `Issues: Read` together in one installation token. A missing Issues permission therefore blocked README scanning too.
- Draft PR #204 splits the scopes: scan bounded README/CHANGELOG/TODO/FIXME documents using a Contents-only token, then request an Issues-only token separately. If Issues: Read is not granted, document-derived proposals can still be saved while the cycle is explicitly marked partial/degraded.
- PR #204 also adds synthetic tests for the missing-permission path. CI was running at this checkpoint; no pass or merge is claimed.
- This is a proposed fix only until PR #204 passes review and is merged. It does not grant or request broader permissions.


### CI completion — 2027-01-01 16:09 UTC
- Draft PR #204 head `3f45ef91ac6e95529d1464084ce0f30844a42376` passed all five checks: Workers Builds: smart-agent, Worker Validation, Agent Core, AI Router/test suite and Mobile Validation.
- PR #204 remains draft/unmerged; its preview/build check is not a production deployment. It is ready for owner review.
- Draft PR #203 head `29356ce98ae28cc939ae240408da7af3bd997b1d` also passed all five checks, including authenticated owner-only activity route tests. It remains unmerged pending the protected production deployment gate.
- Documentation refresh PR #202 is open with the README, execution reference and activity/operations runbooks updated; no merge or production deployment has occurred.
