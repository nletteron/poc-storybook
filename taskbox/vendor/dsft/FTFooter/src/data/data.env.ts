import { FOOTER_APPS_CANDIDAT } from "./candidat/apps";
import { FOOTER_CATEGORIES_CANDIDAT } from "./candidat/categories";
import { FOOTER_SOCIALS_CANDIDAT } from "./candidat/socials";

import { FOOTER_APPS_PRO } from "./pro/apps";
import { FOOTER_CATEGORIES_PRO } from "./pro/categories";
import { FOOTER_SOCIALS_PRO } from "./pro/socials";

const FOOTER_APPS = {
  candidat: FOOTER_APPS_CANDIDAT,
  pro: FOOTER_APPS_PRO,
};

const FOOTER_CATEGORIES = {
  candidat: FOOTER_CATEGORIES_CANDIDAT,
  pro: FOOTER_CATEGORIES_PRO,
};

const FOOTER_SOCIALS = {
  candidat: FOOTER_SOCIALS_CANDIDAT,
  pro: FOOTER_SOCIALS_PRO,
};

export { FOOTER_APPS, FOOTER_CATEGORIES, FOOTER_SOCIALS };
export { FOOTER_MENTIONS } from "./common/mentions";
