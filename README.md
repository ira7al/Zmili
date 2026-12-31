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


## Unified Design System (first implementation slice)

- `design-system.js` defines shared light/dark tokens, responsive RTL/LTR component styling, focus states, reduced-motion behavior, and an accessible theme control for HTML pages without their own control.
- The Worker decorates HTML responses with `/design-system.css` and `/design-system-client.js`; non-HTML responses are unchanged.
- PWA theme colors now match the shared palette and the service worker caches the shared design assets while continuing to exclude authenticated APIs and user data.
- Route inventory, asset provenance, safety boundaries, and open visual acceptance gates: [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md).
- The Pinterest reference `https://pin.it/2ePK4Ou8H` could not be inspected, so this release aligns the existing neural-logo and warm-paper Zmili visual language and does not claim exact reference matching.

## Autonomous Operations Monitor (initial safe release)

- [x] Monitor-only Cloudflare Cron is configured every five minutes; activation requires the reviewed release to be deployed.
- [x] Owner-only Command Center Operations tab reads the latest `ops_cycles` rows through `/ops/cycles` without exposing the log to other accounts.
- [x] Read-only task discovery converts unchecked README checklist items and open GitHub Issues into prioritized proposals; the GitHub App needs `Issues: Read` for the issue portion.
- Checks the public homepage, about page, PWA manifest, and a read-only D1 probe; records each cycle in `ops_cycles`.
- It does not call AI providers, read repository secrets, edit code, push commits, merge PRs, or deploy. See [docs/AUTONOMOUS-OPS-MONITOR.md](docs/AUTONOMOUS-OPS-MONITOR.md).
- Tests: `node --test tests/ops-manager.test.mjs tests/ops-task-discovery.test.mjs tests/ops-cycles-route-e2e.test.mjs`.
