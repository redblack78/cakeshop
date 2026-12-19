import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const LANGUAGE_KEY = 'cake_language';

const fa = {
  // Shared UI
  'Main navigation': 'منوی اصلی', 'Cart, {count} items': 'سبد خرید، {count} کالا',
  'added to your cart.': 'به سبد خرید اضافه شد.', 'My custom cake': 'کیک سفارشی من',
  'Quantity of {name}': 'تعداد {name}', 'Rate this cake from 1 to 5 stars': 'به این کیک از ۱ تا ۵ ستاره امتیاز دهید',
  'or': 'یا', 'More': 'بیشتر', 'Loading cakes…': 'در حال بارگذاری کیک‌ها…',
  'Shop': 'فروشگاه', 'Design a cake': 'طراحی کیک', 'My designs': 'طرح‌های من', 'Orders': 'سفارش‌ها',
  'Admin': 'مدیریت', 'Log in': 'ورود', 'Sign up': 'ثبت‌نام', 'Log out': 'خروج', 'Cart': 'سبد خرید',
  'Page not found': 'صفحه پیدا نشد', 'Try the shop instead.': 'می‌توانید به فروشگاه سر بزنید.',
  'Sugar & Sketch is a university demo project. Orders are simulated and no payment is taken.': 'Sugar & Sketch یک پروژه نمایشی دانشگاهی است. سفارش‌ها شبیه‌سازی می‌شوند و هیچ پرداختی انجام می‌شود.',
  'Loading…': 'در حال بارگذاری…', 'Loading options…': 'در حال بارگذاری گزینه‌ها…', 'Search': 'جستجو',
  'All': 'همه', 'More': 'بیشتر', 'Remove': 'حذف', 'Edit': 'ویرایش', 'Delete': 'حذف', 'Save': 'ذخیره',
  'Add to cart': 'افزودن به سبد خرید', 'Browse cakes': 'مشاهده کیک‌ها', 'Design your cake': 'کیک خودت را طراحی کن',
  'Design your own cake': 'کیک اختصاصی خودت را طراحی کن', 'Back to the shop': 'بازگشت به فروشگاه',
  'Back to orders': 'بازگشت به سفارش‌ها', 'All orders': 'همه سفارش‌ها', 'Total': 'مجموع', 'Items': 'تعداد کالا',
  'each': 'برای هر عدد', 'Fewer': 'کمتر', 'More items': 'تعداد بیشتر', 'Quantity': 'تعداد',

  // Home
  'Draw it. Decorate it. We will bake it.': 'طراحی کن، تزئین کن؛ ما آن را می‌پزیم.',
  'Design a cake in your browser: sketch on the frosting, place strawberries, candles and flowers, then order exactly what you see.': 'در مرورگر خود کیک طراحی کنید: روی خامه نقاشی بکشید، توت‌فرنگی، شمع و گل اضافه کنید و در نهایت همان چیزی را که می‌بینید سفارش دهید.',
  'Browse ready-made cakes': 'مشاهده کیک‌های آماده', 'Draw': 'نقاشی', 'Decorate': 'تزئین', 'Order': 'سفارش',
  'Pick a brush colour and size, and write or doodle straight onto the cake.': 'رنگ و اندازه قلم را انتخاب کنید و مستقیماً روی کیک بنویسید یا نقاشی کنید.',
  'Drag fruit, candles, flowers and sprinkles into place, then resize and rotate them.': 'میوه‌ها، شمع‌ها، گل‌ها و تزئینات را روی کیک بکشید و سپس اندازه و زاویه آن‌ها را تغییر دهید.',
  'Save the design, add it to your cart and place your order.': 'طرح خود را ذخیره کنید، به سبد خرید اضافه کنید و سفارش دهید.',
  'Popular cakes': 'کیک‌های محبوب', 'See all cakes': 'مشاهده همه کیک‌ها',
  'Picked for you': 'پیشنهاد ویژه شما', 'Popular cakes to discover': 'کیک‌های محبوب برای شما',
  'Start exploring and rating cakes; your recommendations will become more personal as you shop.': 'کیک‌ها را ببینید و به آن‌ها امتیاز دهید تا پیشنهادها با سلیقه شما هماهنگ‌تر شوند.',
  'Suggestions based on your interests, similar customers, and shop activity.': 'پیشنهادها بر اساس سلیقه شما، مشتریان با علایق مشابه و فعالیت فروشگاه ارائه شده‌اند.',
  'Sign in and explore cakes to unlock personalised recommendations.': 'برای دریافت پیشنهادهای شخصی‌سازی‌شده وارد حساب خود شوید و کیک‌ها را بررسی کنید.',
  'Shop by category': 'خرید بر اساس دسته‌بندی',

  // Shop
  'Our cakes': 'کیک‌های ما', 'Search cakes': 'جستجوی کیک', 'No cakes match that. Try another category or clear the search.': 'کیکی با این مشخصات پیدا نشد. دسته‌بندی دیگری انتخاب کنید یا عبارت جستجو را پاک کنید.',
  'Cannot reach the server. Is the Django backend running on port 8000?': 'اتصال به سرور برقرار نشد. مطمئن شوید بک‌اند Django روی پورت ۸۰۰۰ در حال اجراست.',

  // Product detail and recommendations
  'We could not find that cake.': 'کیک مورد نظر پیدا نشد.', 'Not rated yet': 'هنوز امتیازی ثبت نشده',
  'Customer rating': 'امتیاز مشتریان', 'rating': 'امتیاز', 'ratings': 'امتیاز',
  'How would you rate this cake?': 'چه امتیازی به این کیک می‌دهید؟', 'Your rating: {score}/5': 'امتیاز شما: {score} از ۵',
  'Your rating helps improve recommendations.': 'امتیاز شما به بهتر شدن پیشنهادها کمک می‌کند.', 'Log in to leave a rating.': 'برای ثبت امتیاز وارد حساب خود شوید.',
  'Similar cakes': 'کیک‌های مشابه', 'Want something personal?': 'دنبال یک کیک خاص هستید؟',
  'Design your own cake': 'کیک اختصاصی خود را طراحی کنید', 'Log in to rate this cake.': 'برای امتیاز دادن به این کیک وارد حساب خود شوید.',
  'Your rating has been saved.': 'امتیاز شما ذخیره شد.',
  'Popular with customers': 'محبوب مشتریان', 'Featured cake': 'کیک منتخب',
  'Similar to cakes you have liked or explored': 'مشابه کیک‌هایی که پسندیده‌اید یا بررسی کرده‌اید',
  'Customers with similar preferences liked this cake': 'مشتریانی با سلیقه مشابه این کیک را پسندیده‌اند',
  'popular': 'محبوب', 'hybrid': 'ترکیبی', 'content based': 'مبتنی بر محتوا', 'collaborative': 'مشارکتی',

  // Auth
  'Create your account': 'ایجاد حساب کاربری', 'Log in to continue.': 'برای ادامه وارد حساب خود شوید.',
  'Your name': 'نام شما', 'Username': 'نام کاربری', 'Email': 'ایمیل', 'Password': 'رمز عبور',
  '(at least 6 characters)': '(حداقل ۶ نویسه)', 'One moment…': 'یک لحظه…',
  'New here?': 'تازه وارد هستید؟', 'Create an account': 'ایجاد حساب کاربری',
  'Demo login: demo / demo12345': 'ورود آزمایشی: demo / demo12345', 'Already registered?': 'قبلاً ثبت‌نام کرده‌اید؟',
  'Log in to add cakes to your cart.': 'برای افزودن کیک به سبد خرید وارد حساب خود شوید.',

  // Cart
  'Your cart is empty': 'سبد خرید شما خالی است', 'Pick a ready-made cake or design your own.': 'یک کیک آماده انتخاب کنید یا کیک اختصاصی خود را طراحی کنید.',
  'Your cart': 'سبد خرید شما', 'Edit design': 'ویرایش طرح', 'Summary': 'خلاصه سفارش',
  'Go to checkout': 'ادامه و ثبت سفارش', 'Keep shopping': 'ادامه خرید',

  // Checkout
  'Nothing to check out': 'موردی برای ثبت سفارش وجود ندارد', 'Your cart is empty.': 'سبد خرید شما خالی است.',
  'Checkout': 'ثبت سفارش', 'This is a demo checkout. No payment is taken and nothing is shipped.': 'این صفحه برای نمایش فرایند سفارش است؛ هیچ پرداختی انجام نمی‌شود و کالایی ارسال نخواهد شد.',
  'Full name': 'نام و نام خانوادگی', 'Phone': 'شماره تماس', 'Delivery address': 'نشانی تحویل',
  'Delivery date (optional)': 'تاریخ تحویل (اختیاری)', 'Notes for the baker (optional)': 'توضیحات برای قناد (اختیاری)',
  'Placing order…': 'در حال ثبت سفارش…', 'Place demo order ({total})': 'ثبت سفارش آزمایشی ({total})', 'Your order': 'سفارش شما',

  // Orders
  'Your orders': 'سفارش‌های شما', 'No orders yet.': 'هنوز سفارشی ثبت نکرده‌اید.', 'Find a cake': 'انتخاب کیک',
  'design one': 'طراحی کیک', 'items': 'قلم', 'Thank you, your order is in!': 'از شما متشکریم؛ سفارش شما ثبت شد!',
  'Order #{id} was placed as a demo. The bakery can update its status from the admin panel.': 'سفارش شماره {id} به‌صورت آزمایشی ثبت شد. قنادی می‌تواند وضعیت آن را از پنل مدیریت تغییر دهد.',
  'Placed {date}': 'تاریخ ثبت: {date}', 'Name': 'نام', 'Contact': 'اطلاعات تماس', 'Address': 'نشانی',
  'Delivery date': 'تاریخ تحویل', 'Notes': 'توضیحات', 'Order': 'سفارش',
  'Pending': 'در انتظار بررسی', 'Preparing': 'در حال آماده‌سازی', 'Ready for pickup / delivery': 'آماده تحویل / ارسال',
  'Delivered': 'تحویل داده‌شده', 'Cancelled': 'لغوشده',

  // My designs
  'You have not saved a design yet.': 'هنوز طرحی ذخیره نکرده‌اید.', 'Open the cake designer': 'رفتن به ابزار طراحی کیک',
  'Added to your cart.': 'به سبد خرید اضافه شد.', 'Delete "{name}"? It will also leave your cart.': 'طرح «{name}» حذف شود؟ این طرح از سبد خرید شما نیز حذف خواهد شد.',

  // Designer
  'Cake designer': 'طراحی کیک', 'Draw on the frosting, add decorations, and we will bake it just like your preview.': 'روی خامه نقاشی کنید، تزئینات را اضافه کنید تا کیک را دقیقاً مطابق پیش‌نمایش شما آماده کنیم.',
  'Cake': 'کیک', 'Cake preview': 'پیش‌نمایش کیک', 'Design tools': 'ابزارهای طراحی', 'Cake name': 'نام کیک',
  'Your price': 'قیمت نهایی', 'Reset': 'شروع دوباره', 'Save design': 'ذخیره طرح',
  'Private note for the baker': 'یادداشت خصوصی برای قناد',
  'This note is only for the bakery team. It will not be drawn or printed on the cake.': 'این یادداشت فقط برای کارکنان قنادی است و روی کیک نوشته یا چاپ می‌شود.',
  'Write any special requests here (optional).': 'در صورت نیاز، توضیحات یا درخواست‌های خاص خود را اینجا بنویسید (اختیاری).',
  'Baker note': 'یادداشت برای قناد',
  'Start over? Your drawing and decorations will be removed.': 'از ابتدا شروع می‌کنید؟ نقاشی و تزئینات شما حذف خواهند شد.',
  'Clear the whole drawing?': 'تمام نقاشی پاک شود؟', 'Your unsaved design is back.': 'طرح ذخیره‌نشده شما بازیابی شد.',
  'Log in to save your cake. Your design will be waiting.': 'برای ذخیره کیک وارد حساب خود شوید؛ طرح شما منتظر خواهد ماند.',
  'Design saved. Find it under My designs.': 'طرح ذخیره شد. آن را در بخش «طرح‌های من» پیدا می‌کنید.',

  // Designer panels
  'Shape': 'شکل', 'Size': 'اندازه', 'Flavour': 'طعم', 'Frosting colour': 'رنگ خامه',
  'Draw straight onto the frosting with your mouse or finger.': 'با ماوس یا انگشت مستقیماً روی خامه نقاشی کنید.',
  'Brush colour': 'رنگ قلم', 'Brush size: {size}': 'اندازه قلم: {size}', 'Eraser on': 'پاک‌کن روشن',
  'Eraser': 'پاک‌کن', 'Undo': 'واگرد', 'Clear drawing': 'پاک کردن نقاشی',
  'Pick any colour': 'انتخاب هر رنگ دلخواه', 'Brush colour {colour}': 'رنگ قلم {colour}',
  'Candles': 'شمع‌ها', 'Fruit': 'میوه‌ها', 'Sweets': 'شیرینی‌ها', 'Flowers': 'گل‌ها', 'Party': 'مهمانی',
  'Click a decoration or drag it onto the cake.': 'روی یک تزئین کلیک کنید یا آن را روی کیک بکشید.',
  'Selected decoration': 'تزئین انتخاب‌شده', 'Rotation': 'چرخش', 'Duplicate': 'تکثیر', 'Bring to front': 'آوردن به جلو',
  'Select a decoration on the cake to move, resize, rotate or remove it.': 'برای جابه‌جایی، تغییر اندازه، چرخش یا حذف، یکی از تزئینات روی کیک را انتخاب کنید.',
  'Add {name}': 'افزودن {name}',

  // API and validation messages commonly surfaced in the UI
  'Request failed (400)': 'درخواست نامعتبر است (۴۰۰).', 'Request failed (401)': 'برای انجام این کار باید وارد حساب شوید (۴۰۱).',
  'Request failed (403)': 'شما اجازه انجام این کار را ندارید (۴۰۳).', 'Request failed (404)': 'مورد مورد نظر پیدا نشد (۴۰۴).',
  'Request failed (500)': 'خطای داخلی سرور رخ داد (۵۰۰).', 'Product not found.': 'محصول پیدا نشد.',
  'That username is already taken.': 'این نام کاربری قبلاً انتخاب شده است.',
  'An account with this email already exists.': 'با این ایمیل قبلاً حساب کاربری ساخته شده است.',
  'Wrong username or password.': 'نام کاربری یا رمز عبور اشتباه است.',
  'Item not found.': 'آیتم مورد نظر پیدا نشد.', 'Your cart is empty.': 'سبد خرید شما خالی است.',
  'Send either a product or a design.': 'یک محصول یا یک طرح ارسال کنید.',
  'This design does not belong to you.': 'این طرح متعلق به حساب شما نیست.',
  'Pick a date from today onwards.': 'تاریخی از امروز به بعد انتخاب کنید.',
  'This field is required.': 'تکمیل این فیلد الزامی است.',
  'Enter a valid email address.': 'یک نشانی ایمیل معتبر وارد کنید.',
  'Rating saved successfully.': 'امتیاز با موفقیت ذخیره شد.', 'Use a hex colour like #FFC8DD.': 'از کد رنگ هگز مانند ‎#FFC8DD‎ استفاده کنید.',
  'Must be a PNG or JPEG data URL.': 'تصویر باید با قالب PNG یا JPEG باشد.',
  'A cake can hold at most 60 decorations.': 'هر کیک حداکثر می‌تواند ۶۰ تزئین داشته باشد.',

  // Seeded categories
  'Birthday cakes': 'کیک‌های تولد', 'Chocolate cakes': 'کیک‌های شکلاتی', 'Fruit cakes': 'کیک‌های میوه‌ای',
  'Cupcakes & minis': 'کاپ‌کیک و شیرینی‌های کوچک', 'Celebration tiers': 'کیک‌های چندطبقه مناسب جشن',

  // Seeded products
  'Strawberry Dream': 'رویای توت‌فرنگی', 'Classic Birthday Cake': 'کیک تولد کلاسیک',
  'Triple Chocolate Fudge': 'فاج سه‌لایه شکلاتی', 'Cherry on Top': 'کیک آلبالویی',
  'Rainbow Sprinkle Party': 'جشن رنگین‌کمانی', 'Red Velvet Romance': 'ردولوت عاشقانه',
  'Spring Garden Cake': 'کیک باغ بهاری', 'Dark Cherry Forest': 'جنگل گیلاس تیره',
  'Vanilla Cupcakes (box of 6)': 'کاپ‌کیک وانیلی (جعبه ۶ عددی)',
  'Chocolate Cupcakes (box of 6)': 'کاپ‌کیک شکلاتی (جعبه ۶ عددی)',
  'Two-Tier Celebration Cake': 'کیک جشن دوطبقه', 'Three-Tier Wedding Cake': 'کیک عروسی سه‌طبقه',
  'Vanilla sponge layered with cream and fresh strawberries, finished with pink buttercream.': 'کیک اسفنجی وانیلی با لایه‌هایی از خامه و توت‌فرنگی تازه که با کرم کره‌ای صورتی تزئین شده است.',
  'Soft vanilla layers, sky-blue frosting and three candles ready to light.': 'لایه‌های لطیف وانیلی با خامه آبی آسمانی و سه شمع آماده روشن کردن.',
  'Three layers of chocolate sponge with ganache, topped with chocolate shards.': 'سه لایه کیک اسفنجی شکلاتی با گاناش و تکه‌های شکلات در روی آن.',
  'Vanilla cake with whipped cream frosting and glossy cherries.': 'کیک وانیلی با خامه زده‌شده و گیلاس‌های براق.',
  'Funfetti sponge, strawberry frosting and a generous shower of sprinkles.': 'کیک اسفنجی رنگارنگ با خامه توت‌فرنگی و مقدار زیادی ترافل رنگی.',
  'Red velvet layers with cream-cheese frosting and sugar blossoms.': 'لایه‌های کیک ردولوت با خامه پنیر خامه‌ای و گل‌های شکری.',
  'Lemon sponge with elderflower cream and edible flowers.': 'کیک اسفنجی لیمویی با خامه گل آقطی و گل‌های خوراکی.',
  'Chocolate sponge, kirsch-free cherry filling and chocolate cream.': 'کیک اسفنجی شکلاتی با مغزی گیلاس و خامه شکلاتی.',
  'Six vanilla cupcakes with swirled buttercream and sprinkles.': 'شش کاپ‌کیک وانیلی با کرم کره‌ای مارپیچی و ترافل رنگی.',
  'Six chocolate cupcakes with salted caramel frosting.': 'شش کاپ‌کیک شکلاتی با خامه کارامل نمکی.',
  'Two tiers of vanilla sponge with white frosting and pastel flowers. Serves 20.': 'دو طبقه کیک اسفنجی وانیلی با خامه سفید و گل‌های پاستلی؛ مناسب ۲۰ نفر.',
  'Three tiers with berry filling and cherries on top. Serves 40.': 'سه طبقه کیک با مغزی میوه‌های جنگلی و گیلاس؛ مناسب ۴۰ نفر.',

  // Designer option labels and decoration catalogue
  'Round': 'گرد', 'Square': 'مربع', 'Small (6")': 'کوچک (۶ اینچ)', 'Medium (8")': 'متوسط (۸ اینچ)', 'Large (10")': 'بزرگ (۱۰ اینچ)',
  'Vanilla': 'وانیلی', 'Chocolate': 'شکلاتی', 'Strawberry': 'توت‌فرنگی', 'Red velvet': 'ردولوت',
  'Strawberry pink': 'صورتی توت‌فرنگی', 'Vanilla white': 'سفید وانیلی', 'Sky blue': 'آبی آسمانی',
  'Mint': 'نعنایی', 'Lemon': 'لیمویی', 'Lavender': 'اسطوخودوسی', 'Peach': 'هلویی',
  'Cherries': 'گیلاس', 'Blueberries': 'بلوبری', 'Raspberry': 'تمشک', 'Orange slice': 'برش پرتقال',
  'Peach': 'هلو', 'Kiwi': 'کیوی', 'Candle': 'شمع', 'Sparkler': 'فشفشه', 'Flame': 'شعله',
  'Chocolate bar': 'تخته شکلات', 'Candy': 'آبنبات', 'Lollipop': 'آبنبات چوبی', 'Cookie': 'کلوچه',
  'Doughnut': 'دونات', 'Cupcake': 'کاپ‌کیک', 'Rose': 'رز', 'Tulip': 'لاله', 'Blossom': 'شکوفه',
  'Sunflower': 'آفتابگردان', 'Daisy': 'گل مینا', 'Sprinkles': 'ترافل رنگی', 'Confetti': 'کاغذرنگی',
  'Balloon': 'بادکنک', 'Party popper': 'ترقه کاغذی', 'Gift': 'هدیه', 'Crown': 'تاج',
  'Birthday hat': 'کلاه تولد', 'Heart': 'قلب', 'Star': 'ستاره', 'Rainbow': 'رنگین‌کمان',
  'Butterfly': 'پروانه', 'Unicorn': 'تک‌شاخ',
};

const content = {
  'Candles, sprinkles and celebration.': 'شمع، ترافل رنگی و حال‌وهوای جشن.',
  'Rich, dark and deeply chocolatey.': 'غنی، تیره و سرشار از شکلات.',
  'Fresh fruit and light sponge.': 'میوه تازه و کیک اسفنجی سبک.',
  'Small treats for sharing.': 'شیرینی‌های کوچک برای دورهمی.',
  'Tiered cakes for weddings and big days.': 'کیک‌های چندطبقه برای عروسی و مناسبت‌های بزرگ.',
};

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem(LANGUAGE_KEY) === 'fa' ? 'fa' : 'en'; }
    catch { return 'en'; }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
    document.title = language === 'fa' ? 'Sugar & Sketch | کیک‌های سفارشی' : 'Sugar & Sketch | Custom cakes';
    try { localStorage.setItem(LANGUAGE_KEY, language); } catch { /* storage may be unavailable */ }
  }, [language]);

  const value = useMemo(() => ({
    language,
    direction: language === 'fa' ? 'rtl' : 'ltr',
    setLanguage,
    toggleLanguage: () => setLanguage((current) => current === 'fa' ? 'en' : 'fa'),
    t: (key, vars = {}) => {
      let result = language === 'fa' ? (fa[key] ?? key) : key;
      if (language === 'fa') {
        const fieldLabels = [
          ['username:', 'نام کاربری:'], ['email:', 'ایمیل:'], ['password:', 'رمز عبور:'],
          ['full name:', 'نام و نام خانوادگی:'], ['phone:', 'شماره تماس:'],
          ['address:', 'نشانی:'], ['delivery date:', 'تاریخ تحویل:'], ['notes:', 'توضیحات:'],
        ];
        for (const [source, translated] of fieldLabels) result = result.replaceAll(source, translated);
        if (result.startsWith('No longer available:')) {
          const unavailable = result.slice('No longer available:'.length).split('. Remove it from your cart.')[0];
          result = `این موارد دیگر در دسترس نیستند: ${unavailable}. آن‌ها را از سبد خرید حذف کنید.`;
        }
      }
      for (const [name, replacement] of Object.entries(vars)) {
        result = result.replaceAll(`{${name}}`, String(replacement));
      }
      return result;
    },
    tx: (value) => {
      if (typeof value !== 'string') return value;
      if (language !== 'fa') return value;
      if (value.startsWith('Custom cake: ')) {
        const name = value.slice('Custom cake: '.length);
        return `کیک سفارشی: ${fa[name] ?? name}`;
      }
      return fa[value] ?? content[value] ?? value;
    },
    toSearch: (value) => {
      if (language !== 'fa' || typeof value !== 'string') return value;
      const pairs = Object.entries(fa)
        .filter(([english, persian]) => english !== persian && persian.length > 2)
        .sort((a, b) => b[1].length - a[1].length);
      return pairs.reduce((query, [english, persian]) => query.replaceAll(persian, english), value);
    },
  }), [language]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used inside I18nProvider');
  return context;
}
