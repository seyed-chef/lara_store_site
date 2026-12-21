import type { FieldGroup, SiteFieldMeta } from "@/lib/site-content";
import type { Locale } from "@/lib/types";

/**
 * Copy for the inner pages and the site shell. The dashboard's site editor
 * writes these values; the pages read them through `getSite`. Defaults are the
 * store's original text, so an empty database renders the site as designed.
 */

export const PAGE_IDS = ["about", "faq", "guide", "header", "footer"] as const;
export type PageId = (typeof PAGE_IDS)[number];

export interface HeaderCopy {
  brand: string;
  slogan: string;
  shop: string;
  all: string;
  guide: string;
  about: string;
  faq: string;
  contact: string;
  account: string;
  login: string;
  register: string;
  admin: string;
  menu: string;
  search: string;
  bag: string;
}

export interface FooterCopy {
  brand: string;
  tagline: string;
  newsletter: string;
  shop: string;
  help: string;
  company: string;
  allProducts: string;
  guide: string;
  faq: string;
  shippingReturns: string;
  contactLink: string;
  account: string;
  about: string;
  howWeChoose: string;
  operations: string;
  contact: string;
  phone: string;
  hours: string;
  rights: string;
  concept: string;
  tickerShipping: string;
  tickerReturns: string;
  tickerSupport: string;
}

export interface AboutCopy {
  eyebrow: string;
  title: string;
  body: string[];
  photoAlt: string;
  bench: string;
  numbers: { value: string; label: string }[];
  shortEyebrow: string;
  shortTitle: string;
  shortBody: string[];
  principlesEyebrow: string;
  principlesTitle: string;
  principles: { number: string; title: string; body: string }[];
  quoteTitle: string;
  quoteBy: string;
  closing: string;
  shop: string;
  guide: string;
}

export interface FaqCopy {
  eyebrow: string;
  title: string;
  lead: string;
  leadTail: string;
  email: string;
  groups: {
    title: string;
    items: { id: string; question: string; answer: string }[];
  }[];
  asideEyebrow: string;
  asideBody: string;
  asideCta: string;
  hours: string;
  city: string;
}

export interface GuideCopy {
  eyebrow: string;
  title: string;
  lead: string;
  inShort: string;
  skipEyebrow: string;
  skipTitle: string;
  sections: {
    id: string;
    number: string;
    title: string;
    intro: string;
    body: string[];
    note: string;
  }[];
  skips: { title: string; body: string }[];
  asideTitle: string;
  skipLink: string;
  faqLink: string;
  ctaEyebrow: string;
  ctaBody: string;
  ctaPrimary: string;
  ctaSecondary: string;
}

export interface PageCopy {
  about: AboutCopy;
  faq: FaqCopy;
  guide: GuideCopy;
  header: HeaderCopy;
  footer: FooterCopy;
}

const fa: PageCopy = {
  header: {
    brand: "لارا",
    slogan: "برای مهارت، نه ظاهر",
    shop: "فروشگاه",
    all: "همهٔ محصولات",
    guide: "راهنمای خرید",
    about: "دربارهٔ لارا",
    faq: "پرسش‌های پرتکرار",
    contact: "تماس با ما",
    account: "حساب من",
    login: "ورود",
    register: "ثبت‌نام",
    admin: "مدیریت",
    menu: "منو",
    search: "جست‌وجو",
    bag: "سبد خرید",
  },
  footer: {
    brand: "لارا",
    tagline:
      "برای مهارت، نه ظاهر. فروشگاهی کوچک و گزیده در تهران، برای کسانی که ترجیح می‌دهند یک‌بار درست بخرند.",
    newsletter: "ماهی یک نامه",
    shop: "فروشگاه",
    help: "پشتیبانی",
    company: "لارا",
    allProducts: "همهٔ محصولات",
    guide: "راهنمای خرید",
    faq: "پرسش‌های پرتکرار",
    shippingReturns: "ارسال و بازگشت",
    contactLink: "تماس با ما",
    account: "حساب من",
    about: "دربارهٔ لارا",
    howWeChoose: "چطور انتخاب می‌کنیم",
    operations: "مدیریت فروشگاه",
    contact: "تهران، خیابان ولیعصر، نبش زرتشت، پلاک ۸۴، طبقهٔ سوم",
    phone: "۰۲۱-۹۱۰۰۲۲۳۳",
    hours: "هر روز، ۹ تا ۲۱",
    rights: "© ۱۴۰۵ لارا. همهٔ حقوق محفوظ است.",
    concept: "سفارش‌ها واقعی ثبت می‌شوند و پرداخت آنلاین از درگاه بانکی انجام می‌شود.",
    tickerShipping: "ارسال رایگان به سراسر ایران برای سفارش‌های بالای ۱۲ میلیون تومان",
    tickerReturns: "۷ روز مهلت بازگشت، بدون سؤال",
    tickerSupport: "پشتیبانی هر روز ۹ تا ۲۱ · تهران",
  },
  about: {
    eyebrow: "دربارهٔ لارا",
    title: "فروشگاهی برای کسانی که از تعویض‌کردن خسته‌اند.",
    body: [
      "لارا در سال ۱۳۹۸ با دو نفر، یک میز و تپه‌ای از لوازم جانبی شروع شد که یک سال دوام نیاوردند. می‌خواستیم فروشگاهی باشد که چیز کمتری بفروشد، صادقانه توضیح بدهد و وقتی محصول خراب شد، پشتش بایستد.",
      "همهٔ ایده هنوز همین است. برای مهارت، نه ظاهر.",
    ],
    photoAlt: "کارگاه لارا در تهران، در حال مونتاژ یک کیبورد",
    bench: "کارگاه، تهران",
    numbers: [
      { value: "۱۳۹۸", label: "تأسیس در تهران" },
      { value: "۹", label: "محصول روی قفسه" },
      { value: "۱٬۱۴۰", label: "نظر تأییدشده" },
      { value: "۲", label: "نفر پاسخگو" },
    ],
    shortEyebrow: "خلاصهٔ ماجرا",
    shortTitle: "بیشتر فروشگاه‌ها با اضافه‌کردن رشد می‌کنند. ما با حذف‌کردن.",
    shortBody: [
      "هزاران محصول گیمینگ وجود دارد و شاید چهل‌تایی که بدون شرط پیشنهادشان کنیم. بقیه بد نیستند — فقط از چیزی که داریم بهتر نیستند، یا مشکلی را با ویژگی‌ای حل می‌کنند که مشکل تازه می‌سازد.",
      "کاتالوگ را آن‌قدر کوچک نگه می‌داریم که بتوانیم دربارهٔ هر قلم از حافظه جواب بدهیم. این جملهٔ تبلیغاتی نیست؛ دلیل وجود فروشگاه است. اگر ساعت ۱۱ شب دربارهٔ وزن سوئیچ پیام بدهید، کسی جواب می‌دهد که ماه‌ها با آن کیبورد کار کرده.",
      "حراج لحظه‌ای نداریم، جایگاه تبلیغاتی نمی‌فروشیم و هیچ محصولی نمی‌تواند پول بدهد تا پیشنهاد شود. باید خوب باشد و بعد از پایان مهلت بازگشت هم خوب بماند.",
    ],
    principlesEyebrow: "چطور انتخاب می‌کنیم",
    principlesTitle: "چهار آزمون پیش از رسیدن هر چیز به قفسه.",
    principles: [
      {
        number: "۰۱",
        title: "دویست ساعت، حداقل",
        body: "هر محصول دست‌کم دویست ساعت در کار، بازی و ساعت‌های خسته‌کنندهٔ بین‌شان استفاده می‌شود. اگر هفتهٔ سوم چیزی اذیتمان کرد، وارد فهرست نمی‌شود.",
      },
      {
        number: "۰۲",
        title: "بازش می‌کنیم",
        body: "بدنه، سوئیچ، پد، کابل. اگر محصولی با چسب و خوش‌بینی سر هم شده باشد، در باز کردنش معلوم می‌شود، خیلی قبل از اینکه در دست شما معلوم شود.",
      },
      {
        number: "۰۳",
        title: "نرم‌افزار هم بخشی از کیفیت ساخت است",
        body: "ماوسی که برای تغییر DPI اکانت می‌خواهد، ماوس بدتری است. نرم‌افزار، نصب و رفتارش بدون اینترنت را تست می‌کنیم.",
      },
      {
        number: "۰۴",
        title: "گارانتی را خودمان می‌فروشیم",
        body: "وقتی مشکلی پیش بیاید، به ما برمی‌گردد. پشت توزیع‌کننده پنهان نمی‌شویم و برای محصولاتی که می‌فروشیم قطعهٔ یدکی نگه می‌داریم.",
      },
    ],
    quoteTitle:
      "«یک محصول خوب باید از هفتهٔ دوم خسته‌کننده باشد. اگر هنوز به آن فکر می‌کنید، ما چیزی را اشتباه انجام داده‌ایم.»",
    quoteBy: "نازنین، هم‌بنیان‌گذار",
    closing:
      "کاتالوگ عمداً کوتاه است. اگر مطمئن نیستید از کجا شروع کنید، راهنما طوری نوشته شده که حتی اگر چیزی نخرید هم به کارتان بیاید.",
    shop: "دیدن انتخاب لارا",
    guide: "راهنمای خرید",
  },
  faq: {
    eyebrow: "پرسش‌های پرتکرار",
    title: "سؤال‌هایی که واقعاً از ما می‌پرسند.",
    lead: "اگر جوابتان اینجا نیست، به",
    leadTail: "پیام بدهید. یک آدم واقعی در کمتر از یک روز کاری جواب می‌دهد.",
    email: "hello@lara.example",
    groups: [
      {
        title: "سفارش و ارسال",
        items: [
          {
            id: "shipping",
            question: "هزینه و زمان ارسال چقدر است؟",
            answer:
              "ارسال برای سفارش‌های بالای ۱۲ میلیون تومان رایگان است. زیر این مبلغ، هزینهٔ پست پیشتاز ۴۵۰ هزار تومان است که پیش از پرداخت در سبد خرید نشان داده می‌شود. سفارش‌های ثبت‌شده تا ساعت ۱۴ همان روز کاری از انبار تهران خارج می‌شوند؛ تهران و کرج معمولاً ۲۴ ساعته و سایر شهرها ۲ تا ۴ روز کاری. کد رهگیری پس از ارسال پیامک می‌شود.",
          },
          {
            id: "cities",
            question: "به همهٔ شهرهای ایران ارسال می‌کنید؟",
            answer:
              "بله، به سراسر ایران با پست پیشتاز و تیپاکس. برای شهرهای کوچک‌تر ممکن است یک روز بیشتر طول بکشد. اگر آدرس شما در فهرست شهرها نبود، همان‌جا در مرحلهٔ پرداخت پیام بدهید تا با روش دیگری هماهنگ کنیم.",
          },
          {
            id: "payment",
            question: "چطور پرداخت کنم؟",
            answer:
              "پرداخت آنلاین با درگاه امن بانکی (شاپیفای) انجام می‌شود و همهٔ کارت‌های عضو شتاب پذیرفته می‌شوند. برای سفارش‌های بالای ۵ میلیون تومان امکان پرداخت در چهار قسط با اسنپ‌پی وجود دارد. پرداخت در محل فقط برای تهران و با هماهنگی تلفنی انجام می‌شود.",
          },
          {
            id: "changes",
            question: "بعد از ثبت سفارش می‌توانم تغییرش بدهم؟",
            answer:
              "اگر هنوز ارسال نشده، بله. تا چند ساعت بعد از ثبت، به پیام تأیید سفارش پاسخ بدهید تا آدرس، رنگ یا محتویات را اصلاح کنیم. بعد از تحویل به پست امکان توقف مرسوله نیست، اما می‌توانید از دریافت خودداری کنید تا پس از برگشت، مبلغ بازگردانده شود.",
          },
        ],
      },
      {
        title: "بازگشت و گارانتی",
        items: [
          {
            id: "returns",
            question: "شرایط بازگشت کالا چیست؟",
            answer:
              "هفت روز از زمان تحویل، بازشده یا بازنشده. تجهیزات را درست استفاده کنید: نصب کنید، بازی کنید، تصمیم بگیرید. اگر مناسب نبود، از همان پیام سفارش درخواست بازگشت بدهید تا پیک یا پست هماهنگ شود. مبلغ حداکثر سه روز کاری پس از رسیدن کالا به حساب اصلی برمی‌گردد و هزینهٔ ارسال اولیه هم بازگردانده می‌شود.",
          },
          {
            id: "warranty",
            question: "گارانتی چطور انجام می‌شود؟",
            answer:
              "گارانتی به ما برمی‌گردد، نه به شرکتی واسطه. شمارهٔ سفارش و توضیح کوتاه مشکل را بفرستید. اگر در بازهٔ گارانتی و آسیب ناشی از ضربه نباشد، تعمیر یا تعویض می‌کنیم و هزینهٔ رفت‌وبرگشت با ماست. بسته به دسته، بین ۱۸ ماه تا ۱۲ سال گارانتی دارد که در صفحهٔ هر محصول نوشته شده است.",
          },
          {
            id: "used",
            question: "می‌توانم چیزی را که یک ماه استفاده کرده‌ام برگردانم؟",
            answer:
              "تا هفت روز، بله و بدون توضیح. بعد از آن فقط در صورت ایراد فنی. کالاهای برگشتی را بازسازی می‌کنیم و به‌عنوان Open-box با قیمت کمتر می‌فروشیم؛ همین اجازه می‌دهد در بازهٔ بازگشت سخت‌گیری نکنیم.",
          },
          {
            id: "authentic",
            question: "از اصل بودن کالا چطور مطمئن شوم؟",
            answer:
              "هر محصول با کارت گارانتی لارا و شمارهٔ سریال یکتا ارسال می‌شود و شمارهٔ سریال در فاکتور رسمی ثبت است. اگر روزی شک کردید، سریال را برای ما بفرستید تا در سامانهٔ خودمان بررسی کنیم.",
          },
        ],
      },
      {
        title: "محصولات",
        items: [
          {
            id: "selection",
            question: "چرا فقط نُه محصول دارید؟",
            answer:
              "چون فقط چیزی را می‌فروشیم که خودمان می‌خریدیم. هر قلم باید دست‌کم به‌اندازهٔ جایگزینی که تست کرده‌ایم خوب باشد و بعد از ماه‌ها استفاده خوب بماند. وقتی محصولی از این معیار پایین بیاید، از فروشگاه خارج می‌شود.",
          },
          {
            id: "restock",
            question: "محصولی ناموجود است. کِی برمی‌گردد؟",
            answer:
              "بیشتر شارژ مجدد دو تا چهار هفته طول می‌کشد. موجودی کم در صفحهٔ محصول نمایش داده می‌شود. نام محصول را پیام بدهید تا تاریخ واقعی را بگوییم، نه یک تخمین کلی.",
          },
          {
            id: "try",
            question: "می‌توانم قبل از خرید امتحان کنم؟",
            answer:
              "شوروم کوچکی در تهران داریم که با وقت قبلی می‌توانید بیایید؛ ماوس‌ها و کیبوردها برای استفاده آماده‌اند. برای بقیه، هفت روز مهلت بازگشت همان فرصت آزمایش است و هزینهٔ ارسال برگشت با ماست.",
          },
        ],
      },
    ],
    asideEyebrow: "هنوز گیر کرده‌اید؟",
    asideBody:
      "بگویید چه بازی می‌کنید و چه چیزی را جایگزین می‌کنید. با یک پیشنهاد جواب می‌دهیم، یا می‌گوییم همان چیزی که دارید را نگه دارید.",
    asideCta: "تماس با ما",
    hours: "هر روز، ۹ تا ۲۱",
    city: "تهران، ایران",
  },
  guide: {
    eyebrow: "راهنمای خرید",
    title: "یک‌بار بخرید. بعد دیگر به آن فکر نکنید.",
    lead: "چهار بخش کوتاه دربارهٔ تصمیم‌هایی که واقعاً حس تجهیزات را عوض می‌کنند: اندازهٔ دست، چیدمان، تیونینگ و ارتفاع میز. بدون لینک همکاری و بدون نمایش مشخصات.",
    inShort: "خلاصه",
    skipEyebrow: "چیزهایی که کنار می‌گذاریم",
    skipTitle: "سه چیزی که به‌ندرت ارزش پولشان را برمی‌گردانند.",
    sections: [
      {
        id: "mouse",
        number: "۰۱",
        title: "از دستتان شروع کنید، نه از سنسور",
        intro:
          "تقریباً هر ماوسی در این محدودهٔ قیمت به‌قدری خوب ردیابی می‌کند که تفاوتش را حس نکنید. پول واقعاً به فرم بدنه می‌رود.",
        body: [
          "دستتان را از پایهٔ کف دست تا نوک انگشت وسط اندازه بگیرید. زیر ۱۷ سانتی‌متر کوچک، ۱۸ تا ۱۹ متوسط و بالای ۲۰ بزرگ است. بعد یک دقیقه نگاه کنید چطور ماوس را می‌گیرید: انگشتان قوس‌دار با کف روی ماوس یعنی کلوی، کف کاملاً چسبیده یعنی پالم و فقط نوک انگشتان یعنی فینگرتیپ.",
          "کلوی و فینگرتیپ معمولاً با بدنه‌های کوتاه‌تر و متقارن جور درمی‌آیند. پالم پشتی بلندتر و طول بیشتر می‌خواهد. اگر ماوس برای پالم کوتاه باشد، مچ با خم شدن جبرانش می‌کند؛ همان چیزی که در ساعت سوم حس می‌کنید، نه ساعت اول.",
          "عدد DPI بالای حدود ۳٬۲۰۰ را نادیده بگیرید؛ بیشتر بازیکن‌ها بین ۴۰۰ تا ۱٬۶۰۰ کار می‌کنند. چیزی که مهم‌تر است فاصلهٔ لیفت‌آف، تأخیر کلیک و این است که فرم اجازه بدهد گریپتان را تحت فشار حفظ کنید.",
        ],
        note: "اگر بین دو اندازه مانده‌اید، بزرگ‌تر را انتخاب کنید. عادت کردن به ماوس کمی بزرگ‌تر آسان‌تر از کنار آمدن با ماوس کوچک است.",
      },
      {
        id: "keyboard",
        number: "۰۲",
        title: "اول چیدمان، بعد سوئیچ",
        intro:
          "چیدمان تعیین می‌کند چقدر میز دارید و چقدر باید دوباره یاد بگیرید. آن را درست انتخاب کنید، سوئیچ دیگر سلیقه است نه ریسک.",
        body: [
          "بورد فول‌سایز یک پد عددی اضافه می‌کند که بیشتر بازیکن‌ها هیچ‌وقت لمسش نمی‌کنند. TKL کلیدهای فانکشن و جهت را نگه می‌دارد. ۶۵ درصد جهت‌ها را نگه می‌دارد و ردیف فانکشن را به لایه می‌برد. ۶۰ درصد جهت‌ها را حذف می‌کند و واقعاً روش دیگری برای تایپ است. اگر روزانه با اکسل کار می‌کنید، TKL یا بزرگ‌تر بمانید.",
          "برای وزن سوئیچ، خطی ۴۵ گرم انتخاب امنی برای بازی و تایپ طولانی است. تاکتیل برجستگی‌ای اضافه می‌کند که بدون صدا حس می‌شود؛ کلیکی آن‌قدر بلند است که در خانهٔ مشترک مسئله می‌شود. سوکت هات‌سواپ می‌گذارد بعداً بدون خرید بورد جدید نظرتان را عوض کنید.",
          "نوع مونت و دمپینگ از نام سوئیچ مهم‌تر است. بورد گسکت‌مونت با فوم، صدای پایین‌تر و حس نرم‌تری از همان سوئیچ‌ها در بدنهٔ سفت دارد. اگر سکوت مهم است، داخل بورد را ببینید، نه تبلیغات را.",
        ],
        note: "کیبورد تنها جایی است که بالاتر از قیمت ورودی خرج می‌کنیم. تفاوت بورد ۳ میلیونی و ۱۲ میلیونی را هر روز، برای سال‌ها، حس می‌کنید.",
      },
      {
        id: "audio",
        number: "۰۳",
        title: "خنثی بهتر از سوراند مجازی",
        intro:
          "بیشتر هدست‌های گیمینگ بیس را آن‌قدر جلو می‌برند که صدای قدم پشت انفجار گم می‌شود. تیونینگ صاف‌تر با کمی تقویت میدرنج بالا بیشتر می‌گوید دشمن کجاست.",
        body: [
          "هدست بسته شما را جدا می‌کند و صدا را داخل نگه می‌دارد؛ طراحی باز صدای وسیع‌تر و خنک‌تری می‌دهد اما بیرون می‌ریزد. برای اتاق مشترک یا خیابان شلوغ، بسته انتخاب عملی است.",
          "پردازش سوراند مجازی معمولاً یک تقویت بیس با ریورب است. صحنهٔ صوتی را مصنوعی پهن می‌کند و نشانه‌های موقعیتی را محو می‌کند. استریوی خوب تیون‌شده دقیق‌تر است. اگر هدستی سوراند را ویژگی اصلی‌اش می‌داند، نشانهٔ خوبی است که به پاسخ فرکانسی‌اش نگاه کنید.",
          "کیفیت میکروفن بیشتر به جای گذاشتن و رد کردن صدا مربوط است تا به قیمت. یک کپسول کاردیوئید روی بازوی نزدیک دهان از میکروفن عالی روی میز با دو متر فاصله بهتر عمل می‌کند.",
        ],
        note: "راحتی هم یک مشخصه است: زیر ۳۰۰ گرم، فشار کم و پد تنفس‌پذیر. هدستی که بعد از یک ساعت برمی‌دارید، هدست خوبی نیست.",
      },
      {
        id: "desk",
        number: "۰۴",
        title: "قبل از خرید هر چیز دیگری، ارتفاع را درست کنید",
        intro:
          "گران‌ترین تجهیزات دنیا نمی‌توانند مانیتوری را که ۱۲ سانت پایین‌تر از چشم است جبران کنند. از میز شروع کنید و به بالا بروید.",
        body: [
          "با شانه‌های رها و آرنج‌های حدوداً ۹۰ درجه، آرنج باید هم‌سطح میز باشد. یک‌سوم بالای مانیتور باید در سطح چشم و حدود یک دست دورتر باشد. بازوی مانیتور معمولاً از میز جدید ارزان‌تر است و هم ارتفاع را حل می‌کند هم عمق را.",
          "مچ هنگام تایپ باید نزدیک خنثی باشد: نه به عقب خم، نه افتاده. مچ‌بند سفت پایهٔ کف دست را نگه می‌دارد. پد ژله‌ای نرم می‌گذارد مچ به اکستنشن فرو برود، یعنی همان وضعیتی که می‌خواستید از آن فرار کنید.",
          "نورپردازی از آنچه بیشتر آدم‌ها فکر می‌کنند مهم‌تر است. یک چراغ پشت مانیتور و هیچ نوری مستقیم در خط دید، خستگی‌ای را کم می‌کند که دو ساعت بازی را چهار ساعت حس می‌دهد.",
        ],
        note: "قبل از خرید صندلی، روی همین صندلی فعلی یک حولهٔ تاشده پشت کمر بگذارید. اگر بهتر شد، به پشتیبانی کمری نیاز دارید نه صندلی نو.",
      },
    ],
    skips: [
      {
        title: "پالس ۸٬۰۰۰ هرتز",
        body: "باتری می‌خورد و چیزی به شما نمی‌دهد که بیرون آزمایشگاه حس شود. ۱٬۰۰۰ هرتز کافی است.",
      },
      {
        title: "صندلی «گیمینگ» با بالشتک",
        body: "صندلی مسابقه‌ای برای خودرو شکل گرفته. برای میز، نشیمن تخت، کمری قابل تنظیم و دسته‌ای می‌خواهید که به میز نخورد.",
      },
      {
        title: "نورپردازی به‌عنوان یک ویژگی",
        body: "نور، عملکرد نیست. اگر تیتر صفحهٔ محصول است، بقیهٔ محصول معمولاً معمولی است.",
      },
    ],
    asideTitle: "در این صفحه",
    skipLink: "چیزهایی که کنار می‌گذاریم",
    faqLink: "ارسال، بازگشت و گارانتی",
    ctaEyebrow: "هنوز مردد هستید؟",
    ctaBody:
      "اندازهٔ دست، بازی‌هایی که می‌کنید و بودجه‌تان را بگویید. با دو گزینه و دلیلشان جواب می‌دهیم — از جمله وقتی گزینهٔ ارزان‌تر خرید بهتری است.",
    ctaPrimary: "پرسیدن سؤال",
    ctaSecondary: "دیدن مجموعه",
  },
};

const en: PageCopy = {
  header: {
    brand: "Lara",
    slogan: "For skill, not skin",
    shop: "Shop",
    all: "All products",
    guide: "Buying guide",
    about: "About",
    faq: "FAQ",
    contact: "Contact",
    account: "Account",
    login: "Sign in",
    register: "Sign up",
    admin: "Operations",
    menu: "Menu",
    search: "Search",
    bag: "Bag",
  },
  footer: {
    brand: "Lara",
    tagline:
      "For skill, not skin. A small, selective store in Tehran for players who would rather buy once.",
    newsletter: "One note a month",
    shop: "Shop",
    help: "Help",
    company: "Company",
    allProducts: "All products",
    guide: "Buying guide",
    faq: "FAQ",
    shippingReturns: "Delivery & returns",
    contactLink: "Contact",
    account: "Account",
    about: "About",
    howWeChoose: "How we choose",
    operations: "Store operations",
    contact: "Tehran, Valiasr St, Zartosht junction, No. 84, 3rd floor",
    phone: "021-91002233",
    hours: "Every day, 9:00–21:00",
    rights: "© 2026 Lara. All rights reserved.",
    concept: "Orders are real, and online payment runs through a bank gateway.",
    tickerShipping: "Free delivery across Iran over 12,000,000 T",
    tickerReturns: "7-day returns, no questions",
    tickerSupport: "Support 9:00–21:00 · Tehran",
  },
  about: {
    eyebrow: "About Lara",
    title: "A store for people tired of replacing things.",
    body: [
      "Lara began in 2019 with two people, one desk and a growing pile of peripherals that did not survive a year. We wanted a store that sold fewer things, described them honestly, and stood behind them when they failed.",
      "That is still the whole idea. For skill, not skin.",
    ],
    photoAlt: "A Wooting 60HE+ being assembled on the Lara bench in Tehran",
    bench: "The bench, Tehran",
    numbers: [
      { value: "2019", label: "Founded in Tehran" },
      { value: "9", label: "Products on the shelf" },
      { value: "1,140", label: "Verified reviews" },
      { value: "2", label: "People answering" },
    ],
    shortEyebrow: "The short version",
    shortTitle: "Most stores grow by adding. We grow by removing.",
    shortBody: [
      "There are thousands of gaming products and perhaps forty that we would recommend without a caveat. The rest are not bad — they are simply not better than something we already sell, or they solve a problem with a feature that creates a new one.",
      "We keep the catalogue small enough that we can answer questions about every item from memory. That is not a marketing line; it is the reason the store exists. If you message us at 11 pm about a switch weight, the person replying has used that keyboard for months.",
      "We do not run flash sales, we do not sell sponsored placements, and a product cannot pay to be featured. It has to be good, and it has to stay good after the return window closes.",
    ],
    principlesEyebrow: "How we choose",
    principlesTitle: "Four tests before anything reaches the shelf.",
    principles: [
      {
        number: "01",
        title: "Two hundred hours, minimum",
        body: "Every product is used for at least 200 hours across work, play and the boring hours in between. If something starts to annoy us in week three, it does not get listed.",
      },
      {
        number: "02",
        title: "We take it apart",
        body: "Cases, switches, feet, cables. If a product is held together by glue and optimism, that shows up in the teardown long before it shows up in your hands.",
      },
      {
        number: "03",
        title: "Software counts as build quality",
        body: "A mouse that needs an account to change DPI is a worse mouse. We test the software, the install, and what happens when the internet is off.",
      },
      {
        number: "04",
        title: "We own the warranty",
        body: "When a claim happens, it comes to us. We do not hide behind a distributor, and we keep parts for the products we sell.",
      },
    ],
    quoteTitle:
      "“A good product should be boring by the second week. If you are still thinking about it, we did something wrong.”",
    quoteBy: "Nazanin, co-founder",
    closing:
      "The catalogue is short on purpose. If you are not sure where to start, the guide is written to be useful even if you buy nothing.",
    shop: "Shop the selection",
    guide: "Buying guide",
  },
  faq: {
    eyebrow: "FAQ",
    title: "The questions we actually get asked.",
    lead: "If yours is not here, message",
    leadTail: ". A person replies within one working day.",
    email: "hello@lara.example",
    groups: [
      {
        title: "Orders & delivery",
        items: [
          {
            id: "shipping",
            question: "How much is delivery, and how fast is it?",
            answer:
              "Free over 12,000,000 toman. Below that, Pishtaz post is 450,000 toman, shown in the bag before you pay. Orders placed before 2 pm leave the Tehran warehouse the same working day; Tehran and Karaj usually next day, other cities 2–4 working days. The tracking number arrives by SMS.",
          },
          {
            id: "cities",
            question: "Do you deliver everywhere in Iran?",
            answer:
              "Yes, across Iran by Pishtaz and Tipax. Smaller cities can take one day longer. If your address is missing at checkout, message us and we will arrange an alternative.",
          },
          {
            id: "payment",
            question: "How do I pay?",
            answer:
              "Online through a secure bank gateway (Shaparak/Shapify); all Shetab cards are accepted. Orders over 5,000,000 toman can be split into four instalments with Snapp Pay. Cash on delivery is available in Tehran by arrangement.",
          },
          {
            id: "changes",
            question: "Can I change my order after placing it?",
            answer:
              "If it has not shipped, yes. Reply to the confirmation message within a couple of hours and we will adjust the address, variant or contents. Once it is with the courier we cannot intercept it, but you can refuse delivery and we will refund it when it returns.",
          },
        ],
      },
      {
        title: "Returns & warranty",
        items: [
          {
            id: "returns",
            question: "What is the return policy?",
            answer:
              "Seven days from delivery, opened or not. Use the gear properly — set it up, play with it, decide. If it is not right, request a return from your order message and we arrange pickup or post. Refunds go back to the original card within three working days of arrival, including the original delivery cost.",
          },
          {
            id: "warranty",
            question: "How do warranty claims work?",
            answer:
              "They come to us, not a distributor. Send the order number and a short description of the fault. If it is within the warranty period and not accidental damage, we repair or replace it and cover shipping both ways. Coverage runs from 18 months to 12 years depending on the category, listed on each product page.",
          },
          {
            id: "used",
            question: "Can I return something I used for a month?",
            answer:
              "Within seven days, yes, without explanation. After that only for a technical fault. Returned items are refurbished and sold as open-box rather than discarded, which is why we can be relaxed about it.",
          },
          {
            id: "authentic",
            question: "How do I know the product is genuine?",
            answer:
              "Every item ships with a Lara warranty card and a unique serial number, recorded on the official invoice. If you ever doubt it, send us the serial and we will check it in our system.",
          },
        ],
      },
      {
        title: "Products",
        items: [
          {
            id: "selection",
            question: "Why are there only nine products?",
            answer:
              "Because we only list what we would buy ourselves. Every item has to be at least as good as the alternative we tested, and it has to stay good after months of use. When something stops meeting that bar, it leaves the store.",
          },
          {
            id: "restock",
            question: "An item is out of stock. How long until it returns?",
            answer:
              "Most restocks take two to four weeks. Low-stock items show the remaining count on the product page. Message us with the product name and we will tell you the actual expected date rather than a generic estimate.",
          },
          {
            id: "try",
            question: "Can I try something before buying?",
            answer:
              "We have a small showroom in Tehran, open by appointment — mice and keyboards are set up to use. For everyone else, the seven-day return window is the trial, and return shipping is on us.",
          },
        ],
      },
    ],
    asideEyebrow: "Still stuck?",
    asideBody:
      "Describe what you play and what you are replacing. We will answer with a recommendation, or tell you to keep what you have.",
    asideCta: "Contact us",
    hours: "Every day, 9:00–21:00",
    city: "Tehran, Iran",
  },
  guide: {
    eyebrow: "Buying guide",
    title: "Buy once. Then stop thinking about it.",
    lead: "Four short sections on the decisions that actually change how gear feels: hand size, layout, tuning and desk height. No affiliate links, no spec-sheet theatre.",
    inShort: "In short",
    skipEyebrow: "What we would skip",
    skipTitle: "Three things that rarely earn their price.",
    sections: [
      {
        id: "mouse",
        number: "01",
        title: "Start with your hand, not the sensor",
        intro:
          "Almost every mouse in this price range tracks well enough that you will never notice the difference. Shape is where the money actually goes.",
        body: [
          "Measure your hand from the base of your palm to the tip of your middle finger. Under 17 cm is small, 18–19 cm is average, over 20 cm is large. Then watch how you hold the mouse for a minute: fingers arched with the palm resting is claw, palm flat and full is palm, fingertips only is fingertip.",
          "Claw and fingertip grips generally suit shorter, symmetrical shells. Palm grips want a taller back and more length. If a mouse is too short for a palm grip, your wrist compensates by bending — which is the part you feel in hour three, not hour one.",
          "Ignore DPI numbers above roughly 3,200. Most players use 400–1,600. What matters more is lift-off distance, click latency and whether the shape lets you keep the same grip under pressure.",
        ],
        note: "If you are between two sizes, choose the larger one. A mouse that is slightly too big is easier to adjust to than one that is too small.",
      },
      {
        id: "keyboard",
        number: "02",
        title: "Layout first, switches second",
        intro:
          "The layout decides how much desk you have and how much you have to relearn. Get that right and the switches are a preference, not a risk.",
        body: [
          "A full-size board adds a number pad most players never touch. TKL keeps function keys and arrows. 65% keeps arrows and moves the function row into a layer. 60% removes arrows and is a genuinely different way of typing. If you use spreadsheets daily, stay at TKL or larger.",
          "For switch weight, 45 g linear is the safe default for gaming and long typing sessions. Tactile switches add a bump you can feel without a click; clicky switches are loud enough to be a household issue. Hot-swap sockets let you change your mind later without buying another board.",
          "Mounting and damping matter more than the switch name. A gasket-mounted board with foam sounds deeper and feels softer than the same switches in a stiff tray-mount case. If quiet matters, look at the internals, not the marketing.",
        ],
        note: "A keyboard is the one place we would spend above the entry price. The difference is felt every day for years.",
      },
      {
        id: "audio",
        number: "03",
        title: "Neutral beats virtual surround",
        intro:
          "Most gaming headsets push bass until footsteps disappear behind explosions. A flatter tuning with a lift in the upper mids will tell you more about where someone is.",
        body: [
          "Closed-back headsets isolate you and keep sound in; open-back designs sound wider and cooler but leak. For a shared room or a noisy street, closed-back is the practical choice.",
          "Virtual 7.1 processing is usually a bass boost with reverb. It widens the soundstage artificially and smears positional cues. Stereo, tuned well, is more accurate. If a headset advertises surround as its main feature, that is a signal to look at the frequency response instead.",
          "Microphone quality is mostly about placement and rejection. A cardioid capsule on a boom close to your mouth will beat a superb microphone mounted on your desk two feet away.",
        ],
        note: "Comfort is a spec too: under 300 g, light clamp and breathable pads. A headset you take off after an hour is not a good headset.",
      },
      {
        id: "desk",
        number: "04",
        title: "Fix height before you buy anything else",
        intro:
          "The most expensive gear in the world cannot compensate for a screen that sits 12 cm too low. Start with the desk and work upwards.",
        body: [
          "With your shoulders relaxed and arms at roughly 90 degrees, your elbows should sit at desk height. The top third of your monitor should be at eye level, about an arm's length away. A monitor arm is usually cheaper than a new desk and solves both height and depth.",
          "Your wrist should be close to neutral while typing — not bent back, not dropped. A firm wrist rest supports the heel of the hand. A soft gel pad lets the wrist sink into extension, which is the position you were trying to avoid.",
          "Lighting matters more than most people expect. A single lamp behind the monitor and no light directly in your eyeline reduces the fatigue that makes a two-hour session feel like four.",
        ],
        note: "Before buying a chair, sit in your current one with a folded towel behind your lower back. If that helps, you need lumbar support, not a new chair.",
      },
    ],
    skips: [
      {
        title: "8,000 Hz polling",
        body: "It costs battery and gains you nothing you can perceive outside a lab. 1,000 Hz is more than enough.",
      },
      {
        title: "“Gaming” chairs with bolsters",
        body: "Racing seats are shaped for a car. For a desk, you want a flat seat, adjustable lumbar and arms that do not hit the desk.",
      },
      {
        title: "RGB as a feature",
        body: "Lighting is not performance. If it is the headline of the product page, the rest of the product is usually ordinary.",
      },
    ],
    asideTitle: "On this page",
    skipLink: "What we would skip",
    faqLink: "Delivery, returns and warranty",
    ctaEyebrow: "Still deciding?",
    ctaBody:
      "Tell us your hand size, the games you play and your budget. We will answer with two options and the reasons — including when the cheaper one is the better buy.",
    ctaPrimary: "Ask a question",
    ctaSecondary: "Browse the selection",
  },
};

export const DEFAULT_PAGE_COPY: Record<Locale, PageCopy> = { fa, en };

/* --------------------------------------------------------------- editing */

const f = (
  path: string,
  labelFa: string,
  labelEn: string,
  group: FieldGroup = "head",
  kind: "text" | "area" = "text",
): SiteFieldMeta => ({ path, group, label: { fa: labelFa, en: labelEn }, kind });

const aboutFields: SiteFieldMeta[] = [
  f("eyebrow", "برچسب بالای تیتر", "Label above the heading", "meta"),
  f("title", "تیتر اصلی", "Main heading"),
  f("body.0", "پاراگراف ۱", "Paragraph 1", "head", "area"),
  f("body.1", "پاراگراف ۲", "Paragraph 2", "head", "area"),
  f("photoAlt", "توضیح عکس برای صفحه‌خوان", "Photo description for screen readers", "media", "area"),
  f("bench", "برچسب روی عکس", "Label on the photo", "media"),
  ...[0, 1, 2, 3].flatMap((i) => [
    f(`numbers.${i}.value`, `آمار ${i + 1} · عدد`, `Number ${i + 1} · value`, "numbers"),
    f(`numbers.${i}.label`, `آمار ${i + 1} · برچسب`, `Number ${i + 1} · label`, "numbers"),
  ]),
  f("shortEyebrow", "برچسب بخش دوم", "Second section label", "meta"),
  f("shortTitle", "تیتر بخش دوم", "Second section heading"),
  f("shortBody.0", "بخش دوم · پاراگراف ۱", "Second section · paragraph 1", "head", "area"),
  f("shortBody.1", "بخش دوم · پاراگراف ۲", "Second section · paragraph 2", "head", "area"),
  f("shortBody.2", "بخش دوم · پاراگراف ۳", "Second section · paragraph 3", "head", "area"),
  f("principlesEyebrow", "برچسب اصول", "Principles label", "meta"),
  f("principlesTitle", "تیتر اصول", "Principles heading"),
  ...[0, 1, 2, 3].flatMap((i) => [
    f(`principles.${i}.number`, `اصل ${i + 1} · شماره`, `Principle ${i + 1} · number`, "items"),
    f(`principles.${i}.title`, `اصل ${i + 1} · تیتر`, `Principle ${i + 1} · title`, "items"),
    f(`principles.${i}.body`, `اصل ${i + 1} · متن`, `Principle ${i + 1} · text`, "items", "area"),
  ]),
  f("quoteTitle", "نقل‌قول", "Quote", "head", "area"),
  f("quoteBy", "گویندهٔ نقل‌قول", "Quote attribution", "meta"),
  f("closing", "متن پایانی", "Closing paragraph", "head", "area"),
  f("shop", "دکمهٔ اصلی", "Main button", "actions"),
  f("guide", "دکمهٔ دوم", "Second button", "actions"),
];

const faqFields: SiteFieldMeta[] = [
  f("eyebrow", "برچسب بالای تیتر", "Label above the heading", "meta"),
  f("title", "تیتر اصلی", "Main heading"),
  f("lead", "متن پیش از ایمیل", "Text before the email"),
  f("email", "ایمیل پاسخ‌گویی", "Reply email", "meta"),
  f("leadTail", "متن پس از ایمیل", "Text after the email", "head", "area"),
  ...[4, 4, 3].flatMap((count, g) => [
    f(`groups.${g}.title`, `گروه ${g + 1} · عنوان`, `Group ${g + 1} · title`, "items"),
    ...Array.from({ length: count }, (_, i) => i).flatMap((i) => [
      f(`groups.${g}.items.${i}.question`, `گروه ${g + 1} · پرسش ${i + 1}`, `Group ${g + 1} · question ${i + 1}`, "items"),
      f(`groups.${g}.items.${i}.answer`, `گروه ${g + 1} · پاسخ ${i + 1}`, `Group ${g + 1} · answer ${i + 1}`, "items", "area"),
    ]),
  ]),
  f("asideEyebrow", "برچسب کارت کنار", "Side card label", "meta"),
  f("asideBody", "متن کارت کنار", "Side card text", "head", "area"),
  f("asideCta", "دکمهٔ کارت کنار", "Side card button", "actions"),
  f("hours", "ساعت پاسخ‌گویی", "Opening hours", "meta"),
  f("city", "شهر", "City", "meta"),
];

const guideFields: SiteFieldMeta[] = [
  f("eyebrow", "برچسب بالای تیتر", "Label above the heading", "meta"),
  f("title", "تیتر اصلی", "Main heading"),
  f("lead", "توضیح اول صفحه", "Intro paragraph", "head", "area"),
  f("inShort", "برچسب خلاصه", "Summary label", "meta"),
  f("skipEyebrow", "برچسب بخش پایانی", "Skip section label", "meta"),
  f("skipTitle", "تیتر بخش پایانی", "Skip section heading"),
  ...[0, 1, 2, 3].flatMap((i) => [
    f(`sections.${i}.number`, `بخش ${i + 1} · شماره`, `Section ${i + 1} · number`, "items"),
    f(`sections.${i}.title`, `بخش ${i + 1} · تیتر`, `Section ${i + 1} · title`, "items"),
    f(`sections.${i}.intro`, `بخش ${i + 1} · مقدمه`, `Section ${i + 1} · intro`, "items", "area"),
    f(`sections.${i}.body.0`, `بخش ${i + 1} · پاراگراف ۱`, `Section ${i + 1} · paragraph 1`, "items", "area"),
    f(`sections.${i}.body.1`, `بخش ${i + 1} · پاراگراف ۲`, `Section ${i + 1} · paragraph 2`, "items", "area"),
    f(`sections.${i}.body.2`, `بخش ${i + 1} · پاراگراف ۳`, `Section ${i + 1} · paragraph 3`, "items", "area"),
    f(`sections.${i}.note`, `بخش ${i + 1} · خلاصه`, `Section ${i + 1} · takeaway`, "items", "area"),
  ]),
  ...[0, 1, 2].flatMap((i) => [
    f(`skips.${i}.title`, `کنارگذاشته ${i + 1} · تیتر`, `Skip ${i + 1} · title`, "items"),
    f(`skips.${i}.body`, `کنارگذاشته ${i + 1} · متن`, `Skip ${i + 1} · text`, "items", "area"),
  ]),
  f("asideTitle", "عنوان فهرست کنار", "Side list heading", "meta"),
  f("skipLink", "لینک بخش پایانی", "Skip section link", "actions"),
  f("faqLink", "لینک پرسش‌ها", "FAQ link", "actions"),
  f("ctaEyebrow", "برچسب کارت پایانی", "Closing card label", "meta"),
  f("ctaBody", "متن کارت پایانی", "Closing card text", "head", "area"),
  f("ctaPrimary", "دکمهٔ اصلی کارت", "Closing card main button", "actions"),
  f("ctaSecondary", "دکمهٔ دوم کارت", "Closing card second button", "actions"),
];

const headerFields: SiteFieldMeta[] = [
  f("brand", "نام برند", "Brand name", "meta"),
  f("slogan", "شعار برند", "Brand slogan", "meta"),
  f("shop", "لینک فروشگاه", "Shop link", "actions"),
  f("all", "لینک همهٔ محصولات", "All products link", "actions"),
  f("guide", "لینک راهنمای خرید", "Buying guide link", "actions"),
  f("about", "لینک دربارهٔ لارا", "About link", "actions"),
  f("faq", "لینک پرسش‌ها", "FAQ link", "actions"),
  f("contact", "لینک تماس", "Contact link", "actions"),
  f("account", "حساب من", "Account", "actions"),
  f("login", "ورود", "Sign in", "actions"),
  f("register", "ثبت‌نام", "Sign up", "actions"),
  f("admin", "مدیریت فروشگاه", "Store operations", "actions"),
  f("menu", "دکمهٔ منو", "Menu button", "meta"),
  f("search", "دکمهٔ جست‌وجو", "Search button", "meta"),
  f("bag", "سبد خرید", "Bag", "meta"),
];

const footerFields: SiteFieldMeta[] = [
  f("brand", "نام برند", "Brand name", "meta"),
  f("tagline", "معرفی کوتاه", "Short description", "head", "area"),
  f("newsletter", "عنوان خبرنامه", "Newsletter heading", "meta"),
  f("shop", "عنوان ستون فروشگاه", "Shop column heading", "meta"),
  f("help", "عنوان ستون پشتیبانی", "Help column heading", "meta"),
  f("company", "عنوان ستون شرکت", "Company column heading", "meta"),
  f("allProducts", "لینک همهٔ محصولات", "All products link", "actions"),
  f("guide", "لینک راهنمای خرید", "Buying guide link", "actions"),
  f("faq", "لینک پرسش‌ها", "FAQ link", "actions"),
  f("shippingReturns", "لینک ارسال و بازگشت", "Delivery and returns link", "actions"),
  f("contactLink", "لینک تماس", "Contact link", "actions"),
  f("account", "لینک حساب من", "Account link", "actions"),
  f("about", "لینک دربارهٔ لارا", "About link", "actions"),
  f("howWeChoose", "لینک چطور انتخاب می‌کنیم", "How we choose link", "actions"),
  f("operations", "لینک مدیریت فروشگاه", "Store operations link", "actions"),
  f("contact", "نشانی", "Address", "meta", "area"),
  f("phone", "شمارهٔ تماس", "Phone", "meta"),
  f("hours", "ساعت کاری", "Opening hours", "meta"),
  f("rights", "متن حق نشر", "Copyright line", "meta"),
  f("concept", "یادداشت پایین صفحه", "Footer note", "head", "area"),
  f("tickerShipping", "نوار پایین · ارسال", "Bottom strip · delivery", "items"),
  f("tickerReturns", "نوار پایین · بازگشت", "Bottom strip · returns", "items"),
  f("tickerSupport", "نوار پایین · پشتیبانی", "Bottom strip · support", "items"),
];

export interface SitePageMeta {
  id: PageId;
  title: { fa: string; en: string };
  hint: { fa: string; en: string };
  fields: SiteFieldMeta[];
}

export const SITE_PAGES: SitePageMeta[] = [
  {
    id: "about",
    title: { fa: "دربارهٔ لارا", en: "About page" },
    hint: {
      fa: "متن کامل صفحهٔ دربارهٔ لارا: تیتر، داستان، آمار، چهار اصل و جملهٔ پایانی.",
      en: "Everything on the About page: heading, story, numbers, the four principles and the closing line.",
    },
    fields: aboutFields,
  },
  {
    id: "faq",
    title: { fa: "پرسش‌های پرتکرار", en: "FAQ page" },
    hint: {
      fa: "تیتر صفحه، ایمیل پاسخ‌گویی، سه گروه پرسش و کارت کنار صفحه.",
      en: "Page heading, reply email, three question groups and the side card.",
    },
    fields: faqFields,
  },
  {
    id: "guide",
    title: { fa: "راهنمای خرید", en: "Buying guide" },
    hint: {
      fa: "متن چهار بخش راهنما، سه چیزی که کنار می‌گذاریم و کارت پایانی.",
      en: "The four guide sections, the three things to skip and the closing card.",
    },
    fields: guideFields,
  },
  {
    id: "header",
    title: { fa: "هدر سایت", en: "Site header" },
    hint: {
      fa: "نام برند و متن لینک‌های نوار بالای همهٔ صفحه‌ها. لینک‌ها ثابت‌اند، فقط متنشان عوض می‌شود.",
      en: "Brand name and the link labels in the top bar on every page. The links stay fixed; only the text changes.",
    },
    fields: headerFields,
  },
  {
    id: "footer",
    title: { fa: "فوتر سایت", en: "Site footer" },
    hint: {
      fa: "معرفی، عنوان ستون‌ها، لینک‌ها، نشانی و متن پایین همهٔ صفحه‌ها.",
      en: "Intro, column headings, links, address and the bottom lines on every page.",
    },
    fields: footerFields,
  },
];
