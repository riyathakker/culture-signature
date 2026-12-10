
import {
  InstagramIcon,
  WhatsappIcon,
  FacebookIcon,
  PinterestIcon,
  LinkedInIcon,
} from "@/components/common/SocialIcons";
import { ROUTES } from "./routes";

import { translate } from "@/lib/translate";
export const socialLinks = [
  {
    icon: InstagramIcon,
    href: "https://www.instagram.com/culture_signature_jalpathakkar/",
    label: translate("social.instagram"),
  },
  {
    icon: WhatsappIcon,
    href: "https://wa.me/917878904555?text=Hi%20Culture%20Signature%2C%20I%20would%20like%20to%20know%20more%20about%20your%20products.",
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
