# الأمان: الثغرات الـ 72

الموقع استضافة ثابتة على GitHub Pages، من غير سيرفر ولا قاعدة بيانات. ده بيقفل أغلب الثغرات من أصلها. الحاجات اللي اتقفلت بالكود مكتوبة في القسم التاني، والحاجات اللي محتاجة قرارك في القسم التالت.

## 1. مش موجودة لأن مفيش سيرفر ولا قاعدة بيانات
SQL Injection، Blind SQL Injection، Command Injection، Code Injection، LDAP Injection، XPath Injection، NoSQL Injection، Template Injection (SSTI)، XXE، SSRF، LFI، RFI، Path Traversal، Insecure Deserialization، HTTP Request Smuggling، HTTP Response Splitting، Header Injection، CRLF Injection، Log Injection، Host Header Injection، Cache Poisoning، Web Cache Deception، Zip Slip، JWT Weaknesses، OAuth Misconfiguration، Insecure API (BOLA / BFLA)، CORS Misconfiguration، WebSocket Hijacking، DNS Rebinding، Email Header Injection، Formula (CSV) Injection، Session Fixation، Password Reset Flaws، Exposed Backup or Config Files.

## 2. مقفولة بالكود
- Reflected XSS: الصفحات مابتقراش أي بيانات من الرابط.
- Stored XSS: كل النصوص بتتعرض بـ textContent، والصور بتتعاد معالجتها كـ JPEG.
- DOM-based XSS: مفيش innerHTML ولا eval.
- CSRF: مفيش كوكيز، والتوكن بيتبعت في الهيدر.
- Unrestricted File Upload: صور بس، وبتتحجّم وتتعاد كتابتها.
- Open Redirect: التحويل بيروح لواتساب على رابط ثابت بس.
- Clickjacking: الصفحات بتمنع نفسها من العرض داخل إطار. ده جزئي، انظر القسم التالت.
- IDOR، Broken Access Control، Privilege Escalation، Mass Assignment: مفيش حسابات مستخدمين، والكتابة بس بالتوكن، والحقول بتتقرا بالاسم.
- Broken Authentication: دخول الأدمن بـ PBKDF2 (310 ألف تكرار) وقفل دقيقة بعد 5 محاولات غلط.
- Session Hijacking: التوكن في sessionStorage، ويتمسح عند الخروج.
- Default Credentials وSensitive Data Exposure: مفيش كلمة سر ولا توكن في الكود، الهاش بس.
- Race Condition: GitHub بيرفض الحفظ لو حد عدّل قبلك (409).
- Prototype Pollution: مفيش دمج لبيانات جاية من المستخدم.
- Insecure Cookies: مفيش كوكيز خالص.
- Mixed Content: كل الروابط HTTPS.
- Vulnerable Outdated Components: مفيش مكتبات خارجية.
- User Enumeration: رسالة خطأ واحدة للدخول.
- Information Disclosure وDirectory Listing: رسائل الخطأ عامة، وGitHub Pages مابيعرضش محتويات الفولدرات.
- Exposed .git Folder: GitHub Pages مابيعرضش مجلد .git.
- Forced Browsing: صفحة الأدمن noindex، بس لو حد عرف الرابط يقدر يفتحها.

## 3. متبقية وتحتاج قرارك
- Weak Password Policy، Brute Force، Credential Stuffing: كلمة السر drwegounivo ضعيفة. غيّرها لكلمة طويلة وعشوائية، وده معناه إنك تعمل هاش جديد.
- Broken Authentication (الحد الأقصى): الدخول بيتم في المتصفح، فأي حد يقدر ينسخ الكود ويحاول يخمّن كلمة السر أوفلاين. الحماية الحقيقية هي توكن GitHub، ومتشاركهوش مع حد.
- Account Takeover: لو حد عرف كلمة السر والتوكن مع بعض.
- Missing Security Headers: GitHub Pages مابيسمحش بضبط HSTS وX-Frame-Options، فالحماية هنا CSP بالـ meta وكود منع الإطارات بس.
- DoS / DDoS: GitHub هي اللي بتحمي من ده، ومفيش كود يقدر يعمل فيه حاجة.
- Rate Limiting Missing: مفيش حد للطلبات على مستوى الموقع.
- Business Logic Flaws: المخزون مش بيتحسب، والطلب بيتأكد على واتساب.
- Parameter Tampering: السعر في رسالة الواتساب بيتحسب في المتصفح، فصاحب الموقع لازم يراجع السعر قبل ما يأكد الطلب.
- Subdomain Takeover: لو ربطت دومين خاص، ماتسيبش سجلات DNS قديمة.
- Insufficient Logging and Monitoring: تاريخ التعديلات محفوظ في commits على GitHub بس، مفيش تنبيهات.
- Insecure Cookies وCORS وTLS: مفيش كوكيز، والـ TLS بيتدار من GitHub.
