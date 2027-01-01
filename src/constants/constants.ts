
import {
  InstagramIcon,
  WhatsappIcon,
  FacebookIcon,
  PinterestIcon,
  LinkedInIcon,
} from "@/components/common/SocialIcons";
import { ROUTES } from "./routes";
import { translate } from "@/lib/translate";
import { ChevronLeft, ClipboardList, CreditCard, Edit, FolderOpen, Home, LayoutDashboard, LayoutGrid, Package, PackageCheck, ShoppingBag, Sparkles, Star, Tag, TriangleAlert, Truck, User, Users } from "lucide-react";
import { type MetadataRoute } from "next";
import type { ShippingAddress } from "@/types";

export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export const WHATSAPP_BUSINESS_NUMBER = "917878904555";

export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=Hi%20Culture%20Signature%2C%20I%20would%20like%20to%20know%20more%20about%20your%20products.`;

export const INSTAGRAM_URL = "https://www.instagram.com/culture_signature_jalpathakkar/";

export const socialLinks = [
  {
    icon: InstagramIcon,
    href: INSTAGRAM_URL,
    label: translate("social.instagram"),
  },
  {
    icon: WhatsappIcon,
    href: WHATSAPP_URL,
    label: translate("social.whatsapp"),
  },
  {
    icon: FacebookIcon,
    href: "https://www.facebook.com/culturesignaturejalpathakkar/",
    label: translate("social.facebook"),
  },
  {
    icon: PinterestIcon,
    href: "https://in.pinterest.com/culturesignature/",
    label: translate("social.pinterest"),
  },
  {
    icon: LinkedInIcon,
    href: "https://in.linkedin.com/in/culture-signature-by-jalpa-thakkar-855302272",
    label: translate("social.linkedin"),
  },
];

export const navigationLinks = [
  { name: translate("nav.links.home"), href: ROUTES.HOME },
  { name: translate("nav.links.newArrivals"), href: ROUTES.NEW_ARRIVALS },
  { name: translate("nav.links.collections"), href: ROUTES.COLLECTIONS },
  { name: translate("common.categories"), href: ROUTES.CATEGORIES },
];

// How long a user check is remembered before asking the database again.
export const FRESHNESS_TTL_MS = 60 * 1000;

// Global per-IP API limits, enforced in apiHandler (fixed window).
export const API_RATE_WINDOW_MS = 60 * 1000;
export const API_RATE_LIMIT_READ = 120; // GET/HEAD per window
export const API_RATE_LIMIT_WRITE = 30; // POST/PUT/PATCH/DELETE per window
export const ADMIN_BULK_RATE_LIMIT = 200; // image uploads / product creates per window, for bulk upload

// Reverse proxies in front of the app (e.g. Nginx = 1, Cloudflare + Nginx = 2).
export const TRUSTED_PROXY_COUNT = Math.max(1, Number(process.env.TRUSTED_PROXY_COUNT) || 1);

export const LOGIN_RATE_WINDOW_MS = 15 * 60 * 1000;
export const LOGIN_RATE_LIMIT_PER_ACCOUNT = 10; // per IP + email
export const LOGIN_RATE_LIMIT_PER_IP = 50; // high enough for shared mobile/office IPs

export const PAYMENT_ORDER_RATE_LIMIT = 10;
export const PAYMENT_ORDER_RATE_WINDOW_MS = 10 * 60 * 1000;

export const STORE_CACHE_MS = 5 * 60 * 1000;
export const WISHLIST_CACHE_MS = 60 * 1000;
export const CART_SYNC_DELAY_MS = 400; // rapid +/- clicks become one request
export const SEARCH_DEBOUNCE_MS = 300;
export const ORDER_REFRESH_MS = 60 * 1000; // orders page, only while the tab is visible

/** How long the public product lists stay cached. */
export const CATALOG_TAG = "catalog";

export const CATALOG_REVALIDATE_SECONDS = 60;

// Home-page "New Arrivals": the 12 newest in-stock, non-featured products.
export const NEW_ARRIVALS_LIMIT = 12;

// Same easing for all home page animations.
export const LUXURY_EASE = [0.25, 0.46, 0.45, 0.94] as const;

export const MIN_PASSWORD_LENGTH = 8;

export const MAX_PASSWORD_LENGTH = 15;

export const SHOP_PAGE_SIZE = 12;

export const SHOP_CLIENT_CACHE_MS = 60_000;

// Divides by 2, 3, 4 and 6, so every grid layout ends on a full row.
export const COLLECTIONS_PAGE_SIZE = 24;

// 2 satellites per side, per page.
export const FEATURED_PAGE_SIZE = 4;

export const FEATURED_DISPLAY_LIMIT = 25;

export const DOUBLE_CLICK_WINDOW_MS = 280;

// Cards slide in and out in the direction of travel.
export const FEATURED_CARD_VARIANTS = {
  enter: (dir: number) => ({ opacity: 0, x: dir >= 0 ? 24 : -24 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir >= 0 ? -24 : 24 }),
};

export const DEFAULT_PRICE_MAX = 100000;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PRODUCT_NAME_MAX_LENGTH = 50;
export const PRODUCT_DESCRIPTION_MAX_LENGTH = 255;
export const MAX_PRODUCT_IMAGES = 4;
export const MAX_DISCOUNT_PERCENT = 70;
export const PRODUCT_DETAIL_FIELDS = ["material", "size", "weight", "care"] as const;
export const PRODUCT_DETAIL_MAX_LENGTH = 255;

export const CONTACT_NAME_MAX_LENGTH = 100;
export const CONTACT_SUBJECT_MAX_LENGTH = 150;
export const CONTACT_MESSAGE_MAX_LENGTH = 1000;
export const CONTACT_RATE_LIMIT = 5;
export const CONTACT_RATE_WINDOW_MS = 10 * 60 * 1000;

export const PENDING_GUEST_MERGE_KEY = "cs_pending_guest_merge";

export const STOCK_NOTIFY_CHANGE_EVENT = "stock-notify-change";

export const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

export const HERO_IMAGE_POOL = [
  "/hero/hero_image1.png",
  "/hero/hero_image2.png",
  "/hero/hero_image3.png",
  "/hero/hero_image5.png",
  "/hero/hero_image6.png",
  "/hero/hero_image7.png",
  "/hero/hero_image8.png",
  "/hero/hero_image9.png",
  "/hero/hero_image10.png",
  "/hero/hero_image11.png",
  "/hero/hero_image12.png",
  "/hero/hero_image13.png",
  "/hero/hero_image14.png",
];

export const HERO_FLOAT_COUNT = 6;

// Two mirrored columns of photos, sized by the hero's height.
const HERO_TOP_SIZE = "h-[clamp(6.5rem,24%,13rem)] sm:h-[clamp(8rem,34%,14rem)] aspect-[5/7] lg:aspect-auto";
const HERO_BOTTOM_SIZE = "h-[clamp(6.5rem,24%,13rem)] sm:h-[clamp(7.5rem,30%,13rem)] aspect-[11/16] lg:aspect-auto";
const HERO_SIZE = "lg:h-[32%] lg:w-28 xl:w-36";
const HERO_MID_SIZE = "lg:h-[38%] lg:w-32 xl:w-40";
const HERO_EXTRA = "hidden lg:block";

export const HERO_SLOTS = [
  { position: "top-2 left-0 sm:left-4 lg:top-[3%] lg:left-3 xl:left-8", size: `${HERO_TOP_SIZE} ${HERO_SIZE}`, rotate: "-rotate-6 lg:-rotate-[5deg]", sequence: 0 },
  { position: "top-0 right-0 sm:right-4 lg:top-[3%] lg:right-3 xl:right-8", size: `${HERO_TOP_SIZE} ${HERO_SIZE}`, rotate: "rotate-6 lg:rotate-[5deg]", sequence: 1 },
  { position: "bottom-[5%] left-4 sm:left-12 lg:bottom-auto lg:top-[64%] lg:left-3 xl:left-8 lg:z-[11]", size: `${HERO_BOTTOM_SIZE} ${HERO_SIZE}`, rotate: "rotate-3 lg:-rotate-[3deg]", sequence: 4 },
  { position: "bottom-[7%] right-3 sm:right-16 lg:bottom-auto lg:top-[64%] lg:right-3 xl:right-8 lg:z-[11]", size: `${HERO_BOTTOM_SIZE} ${HERO_SIZE}`, rotate: "-rotate-3 lg:rotate-[3deg]", sequence: 5 },
  { position: `${HERO_EXTRA} lg:top-[30%] lg:left-6 xl:left-36`, size: HERO_MID_SIZE, rotate: "rotate-[8deg]", sequence: 2 },
  { position: `${HERO_EXTRA} lg:top-[30%] lg:right-6 xl:right-36`, size: HERO_MID_SIZE, rotate: "-rotate-[8deg]", sequence: 3 },
];

// The excluded two-digit prefixes are not assigned to any Indian postal circle.
export const INDIAN_PINCODE_REGEX = /^(?!10|29|35|54|55|8[6-9])[1-9]\d{5}$/;

export const PINCODE_STORAGE_KEY = "cs_last_pincode";

export const WAITLIST_DISCOUNT_PERCENT = 10;

export const COUPON_VALID_DAYS = 30;

// Unambiguous alphabet (no O/0, I/1) for a readable, uppercase code.
export const COUPON_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const NETWORK_ERROR = translate("errors.network");
export const TIMEOUT_ERROR = translate("errors.timeout");

export const READ_TIMEOUT_MS = 15000;
export const WRITE_TIMEOUT_MS = 20000;
export const UPLOAD_TIMEOUT_MS = 60000;
export const PAYMENT_TIMEOUT_MS = 30000;
export const SERVICE_TIMEOUT_MS = 10000;
export const RETRY_DELAY_MS = 400;
export const BREAKER_MAX_FAILURES = 5;
export const BREAKER_COOLDOWN_MS = 10000;
export const ORDER_CONFIRM_TRIES = 3;
export const ORDER_CONFIRM_DELAY_MS = 2000;

export const OFFLINE_ERROR = translate("errors.offline");

export const SESSION_EXPIRED = translate("errors.sessionExpired");

export const SERVER_ERROR = translate("errors.server");

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.culturesignatureindia.com";

export const STOCK_NOTIFY_BATCH_SIZE = 5;

export const PUSH_BATCH_SIZE = 50;
export const PUSH_TTL_SECONDS = 24 * 60 * 60;
export const PUSH_MAX_PRODUCTS = 50;
export const PUSH_BODY_MAX_LENGTH = 500;
export const PUSH_IMAGE_WIDTH = 720;
export const PUSH_TOPICS_KEY = "cs_push_topics";
// Only real browser push services, so the server can't be pointed at other addresses.
export const PUSH_HOSTS = ["fcm.googleapis.com", "push.services.mozilla.com", "push.apple.com", "notify.windows.com"];

export const EMAIL_FROM = process.env.RESEND_FROM || "Culture Signature <onboarding@resend.dev>";

export const CONTACT_PHONE = "+917878904555";
export const CONTACT_MAP_URL = "https://maps.app.goo.gl/85jT37mVLypnXgnS7";
export const CONTACT_PHONE_DISPLAY = "+91 78789 04555";
export const CONTACT_EMAIL = "contact@culturesignatureindia.com";
export const EMAIL_FROM_CONTACT = `Culture Signature <${CONTACT_EMAIL}>`;

export const FIRST_INVOICE_NO = 48;
export const INVOICE_SELLER = {
  name: "Jalpa Thakkar",
  address: ["G 9, Ground Floor, Sanskruti App,", "Karimabad Society, Near Dishant Studio,", "Ram Chowk, Ghod Dod Road,", "Surat - 395007"],
  place: "Surat, Gujarat",
  gstin: "24AFCPT6406N1Z5",
};

/** Shown in email footers as "write to …"; the line is left out when unset. */
export const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL || CONTACT_EMAIL;

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@culturesignatureindia.com";

export const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes

export const OTP_MAX_ATTEMPTS = 5;

export const FREE_SHIPPING_THRESHOLD = 2000;

export const SHIPPING_COST = 100;

export const BAG_SUGGESTIONS_COUNT = 4;

export const AMOUNT_TOLERANCE = 1;
export const PAYMENT_WINDOW_SECONDS = 10 * 60;
// Two minutes longer than the payment window, for payments that finish right at the end.
export const STOCK_HOLD_MS = (PAYMENT_WINDOW_SECONDS + 120) * 1000;
export const UNPAID_CHECKOUT_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const PAYMENT_CAPTURED_EVENTS = ["payment.captured", "order.paid"];

export const OFFLINE_TOAST_ID = "offline";


export const LOCATION_SELECT_CLASS =
  "h-10 w-full rounded-md border border-muted-foreground/20 bg-transparent px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 appearance-none";

export const AUTH_PATHS = ["/login", "/signup"];

export const PASSWORD_BAR_COLORS = ["bg-muted", "bg-destructive", "bg-amber-500", "bg-amber-400", "bg-success"];

export const PWA_DISMISS_KEY = "pwa_install_dismissed";

export const PWA_DISMISS_TTL_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

export const PWA_PATH_LABELS: { prefix: string; labelKey: string }[] = [
  { prefix: "/account/orders", labelKey: "account.orders.heading" },
  { prefix: "/account", labelKey: "common.myAccount" },
  { prefix: "/new-arrivals", labelKey: "nav.links.newArrivals" },
  { prefix: "/collections", labelKey: "nav.links.collections" },
  { prefix: "/categories", labelKey: "common.categories" },
  { prefix: "/bag", labelKey: "pwa.titles.bag" },
  { prefix: "/product", labelKey: "pwa.titles.product" },
  { prefix: "/wishlist", labelKey: "pwa.titles.wishlist" },
  { prefix: "/about-us", labelKey: "about.breadcrumb" },
  { prefix: "/contact-us", labelKey: "pwa.titles.contact" },
  { prefix: "/faq", labelKey: "home.faq.breadcrumb" },
];

export const PWA_MAIN_TABS = [
  { labelKey: "nav.links.home", href: ROUTES.HOME, icon: Home },
  { labelKey: "pwa.newIn", href: ROUTES.NEW_ARRIVALS, icon: Sparkles },
  { labelKey: "nav.links.collections", href: ROUTES.COLLECTIONS, icon: LayoutGrid },
  { labelKey: "nav.links.bag", href: ROUTES.SHOPPING_BAG, icon: ShoppingBag, showBadge: true },
  { labelKey: "nav.account.label", href: ROUTES.ACCOUNT.DASHBOARD, icon: User, authRequired: true },

];

export const PWA_ACCOUNT_TABS = [
  { labelKey: "common.back", href: ROUTES.HOME, icon: ChevronLeft, isBack: true },
  { labelKey: "nav.account.label", href: ROUTES.ACCOUNT.DASHBOARD, icon: User },
  { labelKey: "admin.sidebar.orders", href: ROUTES.ACCOUNT.ORDERS, icon: Package },
];

export const PWA_ADMIN_TABS = [
  { labelKey: "admin.sidebar.overview", href: ROUTES.ADMIN.DASHBOARD, icon: LayoutDashboard },
  { labelKey: "admin.sidebar.orders", href: ROUTES.ADMIN.ORDERS, icon: ShoppingBag },
  { labelKey: "common.products", href: ROUTES.ADMIN.PRODUCTS, icon: Package },
  { labelKey: "common.categories", href: ROUTES.ADMIN.CATEGORIES, icon: FolderOpen },
  { labelKey: "admin.sidebar.damageReports", href: ROUTES.ADMIN.DAMAGE_REPORTS, icon: TriangleAlert },
  { labelKey: "admin.sidebar.discounts", href: ROUTES.ADMIN.DISCOUNTS, icon: Tag },
  { labelKey: "common.reviews", href: ROUTES.ADMIN.REVIEWS, icon: Star },
  { labelKey: "admin.sidebar.customers", href: ROUTES.ADMIN.CUSTOMERS, icon: Users },
  { labelKey: "admin.sidebar.content", href: ROUTES.ADMIN.CONTENT, icon: Edit },
  { labelKey: "admin.sidebar.store", href: ROUTES.HOME, icon: Home, isBack: true },
];

export const ACCOUNT_NAV_ITEMS = [
  { id: "overview", labelKey: "common.myAccount", href: "/account", icon: User },
  { id: "orders", labelKey: "account.orders.heading", href: "/account/orders", icon: Package },
];

export const ACCOUNT_HELP_LINKS = [
  { labelKey: "seo.pages.shipping", href: ROUTES.SHIPPING },
  { labelKey: "seo.pages.refund", href: ROUTES.REFUND },
  { labelKey: "seo.pages.faq", href: ROUTES.FAQ },
  { labelKey: "seo.pages.contactUs", href: ROUTES.CONTACT_US },
];

export const ACCOUNT_WISHLIST_COUNT = 6;

export const ACCOUNT_HOME_NAV_ITEM = { id: "home", labelKey: "nav.links.home", href: ROUTES.HOME, icon: Home };

export const ORDER_TRACKER_STEPS = [
  { status: "PENDING",   labelKey: "account.orders.tracker.placed",    icon: ClipboardList },
  { status: "PAID",      labelKey: "account.orders.tracker.paid",      icon: CreditCard },
  { status: "SHIPPED",   labelKey: "account.orders.status.shipped",   icon: Truck },
  { status: "DELIVERED", labelKey: "account.orders.status.delivered", icon: PackageCheck },
];

export const ORDER_STATUS_FLOW = ["PENDING", "PAID", "SHIPPED", "DELIVERED"];

export const SITEMAP_STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/new-arrivals", priority: 0.9, changeFrequency: "daily" },
  { path: "/collections", priority: 0.8, changeFrequency: "daily" },
  { path: "/categories", priority: 0.8, changeFrequency: "weekly" },
  { path: "/about-us", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact-us", priority: 0.5, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.4, changeFrequency: "monthly" },
  { path: "/shipping", priority: 0.3, changeFrequency: "monthly" },
  { path: "/refund", priority: 0.3, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.3, changeFrequency: "monthly" },
];

export type CelebImage = { src: string; name: string; instagram: string };

export const CELEB_IMAGES: CelebImage[] = [
  { src: "/celebs/celeb-1.jpg", name: "Geeta Ben Rabari", instagram: "https://www.instagram.com/geetabenrabariofficial/" },
  { src: "/celebs/celeb-2.jpg", name: "Rishab Rikhiram Sharma", instagram: "https://www.instagram.com/rishabsmusic/" },
  { src: "/celebs/celeb-3.jpg", name: "Rashmika Mandanna", instagram: "https://www.instagram.com/rashmika_mandanna/" },
  { src: "/celebs/celeb-4.jpg", name: "Roppal Shah", instagram: "https://www.instagram.com/roopalshahshah/" },
  { src: "/celebs/celeb-5.jpg", name: "Geeta Kapoor", instagram: "https://www.instagram.com/geeta_kapurofficial/" },
  { src: "/celebs/celeb-7.jpg", name: "Alpa Patel", instagram: "https://www.instagram.com/alpapatel.official/" },
  { src: "/celebs/celeb-8.jpg", name: "Sunny Leone", instagram: "https://www.instagram.com/sunnyleone/" },
  { src: "/celebs/celeb-9.jpg", name: "Jigardan Gadhavi", instagram: "https://www.instagram.com/jigrra/" },
  { src: "/celebs/celeb-10.jpg", name: "Kinjal Dave", instagram: "https://www.instagram.com/thekinjaldave/" },
  { src: "/celebs/celeb-11.jpg", name: "Vivek Sanchla", instagram: "https://www.instagram.com/vivek.sanchla/" },
  { src: "/celebs/celeb-12.jpg", name: "Dhara Shah", instagram: "https://www.instagram.com/dharashah.official/" },
  { src: "/celebs/celeb-13.jpg", name: "Pooja Kalyani", instagram: "https://www.instagram.com/poojakalyani_official/" },
  { src: "/celebs/celeb-14.jpg", name: "Urvashi Radadiya", instagram: "https://www.instagram.com/urvashiradadiya_official" },
  { src: "/celebs/celeb-15.jpg", name: "Aditya Gadhvi", instagram: "https://www.instagram.com/adityagadhviofficial/" },
];

export const UPLOAD_ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

export const UPLOAD_MAX_FILE_BYTES = 8 * 1024 * 1024; // 8MB

export const DAMAGE_REPORT_WINDOW_HOURS = 48;

/** Days after shipping to ask if the parcel arrived. Very old orders are not asked. */
export const DELIVERY_CHECK_AFTER_DAYS = 5;
export const DELIVERY_CHECK_MAX_DAYS = 30;
export const DELIVERY_CHECK_BATCH_SIZE = 40;
export const DAMAGE_REPORT_MAX_PHOTOS = 4;
export const DAMAGE_REPORT_DESCRIPTION_MAX_LENGTH = 500;
export const DAMAGE_REPORT_RATE_LIMIT = 3;
export const DAMAGE_UPLOAD_RATE_LIMIT = 10;
export const DAMAGE_REPORT_RATE_WINDOW_MS = 60 * 60 * 1000;
export const DAMAGE_PHOTO_ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);
export const DAMAGE_PHOTO_MAX_AGE_MS = 30 * 60 * 1000;
export const DAMAGE_PHOTO_MIN_DIMENSION = 600;
export const DAMAGE_EDITING_SOFTWARE_RE = /midjourney|dall[-\s·]?e|stable\s?diffusion|firefly|imagen|gemini|openai|ai[-\s]generated|photoshop|gimp|canva|lightroom/i;

export const DAMAGE_FLAGS = {
  NO_CAMERA_INFO: "NO_CAMERA_INFO",
  OLD_PHOTO: "OLD_PHOTO",
  EDITING_SOFTWARE: "EDITING_SOFTWARE",
  DUPLICATE_IMAGE: "DUPLICATE_IMAGE",
  LOW_RESOLUTION: "LOW_RESOLUTION",
} as const;

// Same reply for every email, so nobody can find out who has an account.
export const OTP_SEND_GENERIC_MESSAGE = "If the email is valid, a verification code has been sent.";

export const OTP_RESEND_COOLDOWN_SECONDS = 30;

export const PASSWORD_RESET_TTL_MS = 30 * 60 * 1000; // 30 minutes

// Same reply for every email, so nobody can find out who has an account.
export const PASSWORD_RESET_GENERIC_MESSAGE = "If an account exists for this email, a password reset link has been sent.";

export const ADMIN_INPUT_CLASS = "h-12 border-border/50";

export const INITIAL_SHIPPING_ADDRESS: ShippingAddress = {
  firstName: "",
  lastName: "",
  street: "",
  city: "",
  state: "",
  zipCode: "",
  country: "India",
  phone: "",
};
