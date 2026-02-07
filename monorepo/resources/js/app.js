import { setMask, formatToNumber } from "simple-mask-money";

import clientIlustration from "/resources/images/client-ilustration.png";
import constructionCompanyIlustration from "/resources/images/construction-company-ilustration.png";
import favicon from "/resources/images/favicon.png";
import logo_white from "/resources/images/logo_white.png";
import trilha_white from "/resources/images/trilha-white.png";
import card1 from "/resources/images/cta-cards/card1.webp";
import infoIcon from "/resources/icons/info.svg";
import plusIcon from "/resources/icons/plus.svg";
import questionIcon from "/resources/icons/question.svg";
import moneyIcon from "/resources/icons/money.svg";
import pinIcon from "/resources/icons/pin.svg";
import emailIcon from "/resources/icons/socials/email.svg";
import facebookIcon from "/resources/icons/socials/facebook.svg";
import instagramIcon from "/resources/icons/socials/instagram.svg";
import spotifyIcon from "/resources/icons/socials/spotify.svg";
import whatsappIcon from "/resources/icons/socials/whatsapp.svg";
import youtubeIcon from "/resources/icons/socials/youtube.svg";
import menuIcon from "/resources/icons/menu.svg";
import bookIcon from "/resources/icons/book.svg";
import SofaIcon from "/resources/icons/sofa.svg";
import sunriseIcon from "/resources/icons/sunrise-home.svg";
import slidersIcon from "/resources/icons/sliders.svg";
import arrowUpRight from "/resources/icons/arrow-up-right.svg";
import home from "/resources/icons/home.svg";
import houseCircleCheck from "/resources/icons/house-circle-check.svg";
import whatsGreenIcon from "/resources/icons/whats-green.svg";
import share from "/resources/icons/share.svg";

setMask("#money-mask-gross");
setMask("#money-mask-act-value");
setMask(".property-simulator-1");
setMask(".property-simulator-2");
setMask("#square_meter", {
    decimalSeparator: ".",
    thousandsSeparator: "",
});

import * as Popper from "@popperjs/core";
import * as Bootstrap from "bootstrap/dist/js/bootstrap.bundle";

window.Popper = Popper;
window.bootstrap = Bootstrap;

var tooltipTriggerList = [].slice.call(
    document.querySelectorAll('[data-bs-toggle="tooltip"]')
);
var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
});

import { swiffyslider } from "swiffy-slider";
window.swiffyslider = swiffyslider;

window.addEventListener("load", () => {
    window.swiffyslider.init();
});
