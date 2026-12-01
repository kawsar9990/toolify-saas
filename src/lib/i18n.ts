import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import enCommon from "../locales/en/common.json";
import bnCommon from "../locales/bn/common.json";
import enFaq from "../locales/en/faq.json";
import bnFaq from "../locales/bn/faq.json";
import encookie from "../locales/en/cookie-policy.json";
import bancookie from "../locales/bn/cookie-policy.json";
import enprivacypolicy from "../locales/en/privacypolicy.json";
import bnprivacypolicy from "../locales/bn/privacypolicy.json";
import entermsservices from "../locales/en/terms.json";
import bntermsservices from "../locales/bn/terms.json";
import enrefundpolicy from "../locales/en/refund-policy.json";
import bnrefundpolicy from "../locales/bn/refund-policy.json";
import enhelpcenter from "../locales/en/help-center.json";
import bnhelpcenter from "../locales/bn/help-center.json";
import enabout from "../locales/en/about.json";
import bnabout from "../locales/bn/about.json";
import enshowus from "../locales/en/showcase.json";
import bnshowus from "../locales/bn/showcase.json";
import entoolslid from "../locales/en/toolSlider.json";
import bntoolslid from "../locales/bn/toolSlider.json";
import entoolcategory from "../locales/en/tool-categories.json";
import bntoolcategory from "../locales/bn/tool-categories.json";
import enauth from "../locales/en/auth/auth.json";
import bnauth from "../locales/bn/auth/auth.json";
import ensignupone from "../locales/en/auth/signup-step-one.json";
import bnsignupone from "../locales/bn/auth/signup-step-one.json";
import ensignuptwo from "../locales/en/auth/signup-step-two.json";
import bnsignuptwo from "../locales/bn/auth/signup-step-two.json";
import ensignupOtp from "../locales/en/auth/signup-otp.json";
import bnsignupOtp from "../locales/bn/auth/signup-otp.json";
import enauthblock from "../locales/en/auth/auth-blocked.json";
import bnauthblock from "../locales/bn/auth/auth-blocked.json";
import enlogin from "../locales/en/auth/login.json";
import bnlogin from "../locales/bn/auth/login.json";
import encontact from "../locales/en/contact.json";
import bncontact from "../locales/bn/contact.json";
import enforgotcap from "../locales/en/auth/forgotCaptcha.json";
import bnforgotcap from "../locales/bn/auth/forgotCaptcha.json";
import enforgotreset from "../locales/en/auth/forgotReset.en.json";
import bnforgotreset from "../locales/bn/auth/forgotReset.bn.json";
import enforgototp from "../locales/en/auth/forgotOtp.en.json";
import bnforgototp from "../locales/bn/auth/forgotOtp.bn.json";


if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      en: {
        translation: enCommon,
        common: enCommon,
        faq: enFaq,
        cookiepolicy: encookie,
        privacypolicy: enprivacypolicy,
        terms: entermsservices,
        refundpolicy: enrefundpolicy, 
        helpcenter: enhelpcenter,
        about: enabout,
        showus: enshowus,
        toolslider: entoolslid,
        toolcategory: entoolcategory,
        auth: enauth,
        signupone: ensignupone,
        signuptwo: ensignuptwo,
        signupOtp: ensignupOtp,
        authblock: enauthblock,
        login: enlogin,
        contact: encontact,
        forgotcaptcha: enforgotcap,
        forgotreset: enforgotreset,
        forgototp: enforgototp,
      },
      bn: {
        translation: bnCommon,
        common: bnCommon,
        faq: bnFaq,
        cookiepolicy: bancookie,
        privacypolicy: bnprivacypolicy,
        terms: bntermsservices,
        refundpolicy: bnrefundpolicy,
        helpcenter: bnhelpcenter,
        about: bnabout,
        showus: bnshowus,
        toolslider: bntoolslid,
        toolcategory: bntoolcategory,
        auth: bnauth,
        signupone: bnsignupone,
        signuptwo: bnsignuptwo,
        signupOtp: bnsignupOtp,
        authblock: bnauthblock,
        login: bnlogin,
        contact: bncontact,
        forgotcaptcha: bnforgotcap,
        forgotreset: bnforgotreset,
        forgototp: bnforgototp,
      },
    },
    defaultNS: "translation",
    ns: ["translation", "common", "faq", "toolslider", "toolcategory",
       "cookiepolicy", "privacypolicy", "terms", "refundpolicy", "about",
        "showus", "auth", "signupone", "signuptwo", "signupOtp",
        "authblock", "login", "contact", "forgotcaptcha", "forgotreset", "forgototp"],
    lng: "en",
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
  });
}

export default i18n;