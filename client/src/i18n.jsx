import { createContext, useContext, useEffect, useState } from 'react';
const AR = {
  'Browse Items': 'تصفح الأغراض', 'Report Lost': 'الإبلاغ عن غرض مفقود', 'Report Found': 'تسجيل غرض تم العثور عليه',
  'My Requests': 'طلباتي', 'Admin Dashboard': 'لوحة تحكم الأدمن', 'Logout': 'تسجيل الخروج', 'Login': 'تسجيل الدخول',
  'Register': 'إنشاء حساب', 'About': 'عن الموقع', 'Privacy Policy': 'سياسة الخصوصية', 'Terms': 'الشروط', 'Consent': 'الموافقة على جمع البيانات',
  'Page not found.': 'الصفحة غير موجودة.', 'Loading…': 'جاري التحميل…',
  'Lost something on campus? Find it here.': 'ضاع منك شيء في الجامعة؟ دوّر عليه هنا.',
  'Report what you lost or found, then claim your item through one organized system instead of scattered WhatsApp groups.': 'بلّغ عن اللي ضاع أو اللي لقيته، واسترجع غرضك من خلال نظام منظم بدل مجموعات الواتساب المتفرقة.',
  'Report lost item': 'بلّغ عن غرض مفقود', 'Report found item': 'سجّل غرض تم العثور عليه', 'Latest items': 'أحدث الأغراض',
  'No reports yet. Be the first to post one.': 'ما فيه بلاغات للحين. كن أول من يضيف بلاغ.',
  'Create account': 'إنشاء حساب', 'Full name': 'الاسم الكامل', 'Email': 'البريد الإلكتروني', 'Password (6+ characters)': 'كلمة المرور (6 أحرف أو أكثر)',
  'Password': 'كلمة المرور', 'I agree to the': 'أوافق على', 'data collection consent': 'الموافقة على جمع البيانات', 'and': 'و', 'terms': 'الشروط',
  'Log in': 'تسجيل الدخول', 'No account?': 'ما عندك حساب؟',
  'Browse items': 'تصفح الأغراض', 'Search by name, description or location': 'ابحث بالاسم أو الوصف أو الموقع',
  'Lost & found': 'المفقودات والمعثورات', 'Lost': 'مفقود', 'Found': 'تم العثور عليه', 'All categories': 'كل الفئات',
  'No items match your search.': 'لا توجد أغراض تطابق بحثك.', 'View details': 'عرض التفاصيل', 'Location not set': 'الموقع غير محدد',
  'Report a lost item': 'الإبلاغ عن غرض مفقود', 'Report a found item': 'تسجيل غرض تم العثور عليه', 'Edit report': 'تعديل البلاغ',
  'Item name': 'اسم الغرض', 'Description': 'الوصف', 'Category': 'الفئة', 'Location': 'الموقع', 'e.g. Library, 2nd floor': 'مثال: المكتبة، الدور الثاني',
  'Date lost': 'تاريخ الفقدان', 'Date found': 'تاريخ العثور', 'Photo (optional)': 'صورة (اختياري)', 'Remove photo': 'حذف الصورة',
  'Save changes': 'حفظ التعديلات', 'Submit report': 'إرسال البلاغ', 'No description.': 'لا يوجد وصف.', 'Reported by': 'تم الإبلاغ بواسطة', 'Date': 'التاريخ',
  'This is mine – claim it': 'هذا غرضي – قدّم طلب استرجاع', 'to claim this item.': 'لتقديم طلب استرجاع لهذا الغرض.',
  'Claim item': 'طلب استرجاع غرض', 'Proof of ownership': 'إثبات الملكية', 'Send request': 'إرسال الطلب',
  'Describe details only the owner would know: marks, contents, serial number, lock-screen…': 'اكتب تفاصيل ما يعرفها إلا صاحب الغرض: علامات، محتويات، رقم تسلسلي، خلفية الشاشة…',
  'My requests': 'طلباتي', 'Claims I sent': 'طلبات الاسترجاع اللي أرسلتها', 'You have not claimed any item yet.': 'ما قدمت أي طلب استرجاع للحين.',
  'Item': 'الغرض', 'Status': 'الحالة', 'My reports': 'بلاغاتي', 'You have no reports yet.': 'ما عندك بلاغات للحين.',
  'Edit': 'تعديل', 'Delete': 'حذف', 'Delete this report?': 'تحذف هذا البلاغ؟', 'Delete this user?': 'تحذف هذا المستخدم؟',
  'Dashboard': 'لوحة التحكم', 'Manage Reports': 'إدارة البلاغات', 'Manage Users': 'إدارة المستخدمين', 'Admin dashboard': 'لوحة تحكم الأدمن',
  'Return requests': 'طلبات الاسترجاع', 'Claimant': 'مقدم الطلب', 'Proof': 'الإثبات', 'Approve': 'قبول', 'Reject': 'رفض',
  'Manage reports': 'إدارة البلاغات', 'Title': 'العنوان', 'Type': 'النوع', 'Manage users': 'إدارة المستخدمين', 'Name': 'الاسم', 'Role': 'الصلاحية',
  'lost': 'مفقود', 'found': 'تم العثور عليه', 'open': 'مفتوح', 'returned': 'تم التسليم', 'pending': 'قيد المراجعة', 'approved': 'مقبول', 'rejected': 'مرفوض',
  'user': 'مستخدم', 'admin': 'أدمن', 'items': 'البلاغات', 'users': 'المستخدمون',
  'Electronics': 'إلكترونيات', 'Bags': 'حقائب', 'Keys': 'مفاتيح', 'Cards & IDs': 'بطاقات وهويات', 'Clothing': 'ملابس', 'Books': 'كتب', 'Accessories': 'إكسسوارات', 'Other': 'أخرى',
  'About FindIt': 'عن موقع FindIt', 'Data collection consent': 'الموافقة على جمع البيانات',
  'FindIt is a campus lost and found system. Students report lost items, post items they found, and claim items with proof of ownership. Admins review every claim before an item is returned.': 'FindIt نظام للمفقودات والمعثورات داخل الجامعة. يبلّغ الطلاب عن أغراضهم المفقودة، ويسجلون الأغراض اللي لقوها، ويطلبون استرجاعها مع إثبات الملكية. ويراجع الأدمن كل طلب قبل تسليم الغرض.',
  'We store your name, email, and the reports and claims you submit. Passwords are encrypted with bcrypt and never stored as plain text. Your data is used only to run the lost and found service and is not sold or shared outside the university.': 'نخزّن اسمك وبريدك والبلاغات والطلبات اللي ترسلها. كلمات المرور مشفرة بـ bcrypt ولا تنحفظ كنص عادي. نستخدم بياناتك فقط لتشغيل خدمة المفقودات والمعثورات، ولا نبيعها ولا نشاركها خارج الجامعة.',
  'Post only accurate information. Do not claim items that are not yours. Admins may remove reports or accounts that are false or abusive.': 'انشر معلومات صحيحة فقط. لا تطلب استرجاع غرض مو لك. يحق للأدمن حذف البلاغات أو الحسابات المخالفة أو المسيئة.',
  'By registering you agree that FindIt collects and stores your name, email, and the reports and claims you submit, in order to match lost items with their owners. You can ask an admin to delete your account and data at any time.': 'بتسجيلك توافق على أن FindIt يجمع ويخزّن اسمك وبريدك والبلاغات والطلبات اللي ترسلها، بهدف إيصال الأغراض المفقودة لأصحابها. تقدر تطلب من الأدمن حذف حسابك وبياناتك في أي وقت.',
  'Missing required fields': 'فيه حقول مطلوبة ناقصة', 'You must accept the data consent': 'لازم توافق على جمع البيانات',
  'Password must be at least 6 characters': 'كلمة المرور لازم تكون 6 أحرف على الأقل', 'Email already registered': 'البريد مسجل من قبل',
  'Wrong email or password': 'البريد أو كلمة المرور غير صحيحة', 'Please log in': 'سجّل دخولك أول', 'Admins only': 'للأدمن فقط',
  'Item not found': 'الغرض غير موجود', 'Not allowed': 'غير مسموح', 'This item is not available': 'هذا الغرض غير متاح',
  'You cannot claim your own report': 'ما تقدر تطلب استرجاع بلاغك أنت', 'You already have a pending request for this item': 'عندك طلب قيد المراجعة لهذا الغرض',
  'Invalid status': 'حالة غير صالحة', 'Not found': 'غير موجود', 'Invalid role': 'صلاحية غير صالحة', 'You cannot delete yourself': 'ما تقدر تحذف نفسك',
  'Server error': 'خطأ في السيرفر', 'Request failed': 'فشل الطلب', 'Image must be under 5MB': 'حجم الصورة لازم يكون أقل من 5 ميجابايت',
  'Only JPG, PNG, WEBP or GIF images are allowed': 'مسموح فقط بصور JPG أو PNG أو WEBP أو GIF',
};
const Ctx = createContext(null);
export const useLang = () => useContext(Ctx);
export function LangProvider({ children }) {
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'ar');
  useEffect(() => {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; localStorage.setItem('lang', lang);
  }, [lang]);
  const t = (s) => (lang === 'ar' ? AR[s] || s : s);
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}
