(function ($) {
    'use strict';

    var STORAGE_VIEW_KEY = 'inf_fcm_view_mode';
    var STORAGE_SORT_KEY = 'inf_fcm_sort_az';

    var activeBackdrop = null;
    var activeBeforeLayout = null;
    var activeKeyHandler = null;

    function getConfig() {
        return window.infFcmConfig || {};
    }

    function getSettings() {
        return getConfig().settings || {};
    }

    function getI18n(key, fallback) {
        var cfg = getConfig();
        if (cfg.i18n && typeof cfg.i18n[key] === 'string' && cfg.i18n[key] !== '') {
            return cfg.i18n[key];
        }
        return fallback;
    }

    function readStorage(key, fallback) {
        try {
            var val = window.localStorage ? window.localStorage.getItem(key) : null;
            return val !== null ? val : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            if (window.localStorage) {
                window.localStorage.setItem(key, value);
            }
        } catch (e) {
            // Ignore storage restrictions
        }
    }

    function svgWrap(inner) {
        return (
            '<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">' +
                '<rect width="320" height="180" fill="#F8F6F1"/>' +
                inner +
            '</svg>'
        );
    }

    function navArrows(y) {
        return (
            '<path d="M150 ' + y + 'l-5 4 5 4" fill="none" stroke="#9A968E" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<line x1="160" y1="' + (y - 2) + '" x2="160" y2="' + (y + 10) + '" stroke="#D9D3C7" stroke-width="1"/>' +
            '<path d="M170 ' + y + 'l5 4-5 4" fill="none" stroke="#2C3338" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
        );
    }

    var SVG_TEMPLATES = {
        founder_leadership: function () {
            return svgWrap(
                '<rect x="100" y="18" width="120" height="10" rx="2" fill="#2C3338"/>' +
                '<rect x="85" y="34" width="150" height="4" rx="2" fill="#B5AFA3"/>' +
                '<rect x="108" y="42" width="104" height="4" rx="2" fill="#C9C3B8"/>' +
                '<rect x="96" y="58" width="128" height="46" rx="2" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<circle cx="115" cy="79" r="8" fill="none" stroke="#2C3338" stroke-width="1.4"/>' +
                '<path d="M112 87l-2 7 5-3 5 3-2-7" fill="none" stroke="#D63638" stroke-width="1.3"/>' +
                '<rect x="131" y="72" width="70" height="6" rx="1.5" fill="#2C3338"/>' +
                '<rect x="131" y="83" width="54" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="26" y="114" width="128" height="46" rx="2" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<circle cx="45" cy="135" r="8" fill="none" stroke="#2C3338" stroke-width="1.4"/>' +
                '<path d="M42 143l-2 7 5-3 5 3-2-7" fill="none" stroke="#D63638" stroke-width="1.3"/>' +
                '<rect x="61" y="128" width="70" height="6" rx="1.5" fill="#2C3338"/>' +
                '<rect x="61" y="139" width="54" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="166" y="114" width="128" height="46" rx="2" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<circle cx="185" cy="135" r="8" fill="none" stroke="#2C3338" stroke-width="1.4"/>' +
                '<path d="M182 143l-2 7 5-3 5 3-2-7" fill="none" stroke="#D63638" stroke-width="1.3"/>' +
                '<rect x="201" y="128" width="70" height="6" rx="1.5" fill="#2C3338"/>' +
                '<rect x="201" y="139" width="54" height="4" rx="1.5" fill="#9A968E"/>'
            );
        },
        ethical_farming_carousel: function () {
            return svgWrap(
                '<rect x="108" y="14" width="104" height="9" rx="2" fill="#2C3338"/>' +
                '<rect x="26" y="34" width="128" height="114" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="42" y="48" width="16" height="16" rx="2" fill="none" stroke="#2271B1" stroke-width="1.5"/>' +
                '<rect x="42" y="74" width="74" height="8" rx="1.5" fill="#2C3338"/>' +
                '<rect x="42" y="85" width="56" height="8" rx="1.5" fill="#2C3338"/>' +
                '<rect x="42" y="102" width="94" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="42" y="110" width="88" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="42" y="118" width="70" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="166" y="34" width="128" height="114" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<circle cx="190" cy="56" r="8" fill="none" stroke="#2271B1" stroke-width="1.5"/>' +
                '<rect x="182" y="74" width="74" height="8" rx="1.5" fill="#2C3338"/>' +
                '<rect x="182" y="85" width="56" height="8" rx="1.5" fill="#2C3338"/>' +
                '<rect x="182" y="102" width="94" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="182" y="110" width="88" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="182" y="118" width="70" height="4" rx="1.5" fill="#9A968E"/>' +
                navArrows(160)
            );
        },
        product_listing: function () {
            var tabs =
                '<rect x="78" y="16" width="38" height="5" rx="1.5" fill="#2C3338"/>' +
                '<rect x="78" y="24" width="38" height="2" fill="#2271B1"/>' +
                '<rect x="128" y="16" width="38" height="5" rx="1.5" fill="#BDB7AC"/>' +
                '<rect x="178" y="16" width="38" height="5" rx="1.5" fill="#BDB7AC"/>' +
                '<rect x="228" y="16" width="24" height="5" rx="1.5" fill="#BDB7AC"/>';
            var cards = '';
            for (var i = 0; i < 4; i++) {
                var x = 18 + i * 73;
                cards +=
                    '<rect x="' + x + '" y="38" width="65" height="124" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                    '<rect x="' + x + '" y="38" width="65" height="58" fill="#EAE6DD"/>' +
                    '<circle cx="' + (x + 32.5) + '" cy="67" r="14" fill="#D5CFC2"/>' +
                    '<rect x="' + (x + 8) + '" y="104" width="46" height="6" rx="1.5" fill="#2C3338"/>' +
                    '<rect x="' + (x + 8) + '" y="114" width="34" height="5" rx="1.5" fill="#7D7A72"/>' +
                    '<rect x="' + (x + 8) + '" y="146" width="32" height="4" rx="1" fill="#2271B1"/>';
            }
            return svgWrap(tabs + cards);
        },
        board_of_director: function () {
            var cards =
                '<rect x="104" y="14" width="112" height="9" rx="2" fill="#2C3338"/>' +
                '<rect x="86" y="28" width="148" height="4" rx="2" fill="#B5AFA3"/>';
            for (var i = 0; i < 3; i++) {
                var x = 28 + i * 92;
                cards +=
                    '<rect x="' + x + '" y="44" width="80" height="118" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                    '<rect x="' + x + '" y="44" width="80" height="72" fill="#DFD8CA"/>' +
                    '<circle cx="' + (x + 40) + '" cy="70" r="13" fill="#B8B0A0"/>' +
                    '<path d="M' + (x + 18) + ' 116c0-13 44-13 44 0" fill="#B8B0A0"/>' +
                    '<rect x="' + (x + 10) + '" y="128" width="52" height="6" rx="1.5" fill="#2C3338"/>' +
                    '<rect x="' + (x + 10) + '" y="140" width="38" height="4" rx="1.5" fill="#9A968E"/>';
            }
            return svgWrap(cards);
        },
        leadership_single_card: function () {
            return svgWrap(
                '<rect x="96" y="14" width="128" height="10" rx="2" fill="#2C3338"/>' +
                '<rect x="84" y="30" width="152" height="4" rx="2" fill="#B5AFA3"/>' +
                '<rect x="132" y="42" width="56" height="5" rx="1.5" fill="#2271B1"/>' +
                '<rect x="24" y="58" width="272" height="106" rx="2" fill="#D8D1C3" stroke="#C9C1B2"/>' +
                '<circle cx="160" cy="96" r="18" fill="#A9A090"/>' +
                '<path d="M126 164c0-20 68-20 68 0" fill="#A9A090"/>'
            );
        },
        quote_card: function () {
            return svgWrap(
                '<rect x="24" y="24" width="272" height="122" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="24" y="24" width="112" height="122" fill="#D8D1C3"/>' +
                '<circle cx="80" cy="68" r="16" fill="#A9A090"/>' +
                '<path d="M52 146c0-20 56-20 56 0" fill="#A9A090"/>' +
                '<text x="154" y="54" font-family="Georgia,serif" font-size="22" fill="#2C3338">&ldquo;</text>' +
                '<rect x="154" y="64" width="120" height="5" rx="1.5" fill="#6F6C65"/>' +
                '<rect x="154" y="75" width="112" height="5" rx="1.5" fill="#6F6C65"/>' +
                '<rect x="154" y="86" width="96" height="5" rx="1.5" fill="#6F6C65"/>' +
                '<rect x="154" y="108" width="64" height="6" rx="1.5" fill="#2C3338"/>' +
                '<rect x="154" y="120" width="48" height="4" rx="1.5" fill="#9A968E"/>' +
                '<circle cx="148" cy="160" r="3" fill="#2271B1"/>' +
                '<circle cx="160" cy="160" r="3" fill="#CFC8BA"/>' +
                '<circle cx="172" cy="160" r="3" fill="#CFC8BA"/>'
            );
        },
        growing_through_the_years: function () {
            return svgWrap(
                '<rect x="88" y="14" width="144" height="9" rx="2" fill="#2C3338"/>' +
                '<line x1="40" y1="44" x2="280" y2="44" stroke="#D2CBBE" stroke-width="2"/>' +
                '<circle cx="64" cy="44" r="5" fill="#CFC8BA"/>' +
                '<circle cx="128" cy="44" r="7" fill="#2271B1"/>' +
                '<circle cx="192" cy="44" r="5" fill="#CFC8BA"/>' +
                '<circle cx="256" cy="44" r="5" fill="#CFC8BA"/>' +
                '<rect x="44" y="64" width="232" height="98" rx="2" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="56" y="76" width="90" height="74" fill="#DED7C8"/>' +
                '<rect x="160" y="82" width="44" height="10" rx="1.5" fill="#2271B1"/>' +
                '<rect x="160" y="100" width="96" height="6" rx="1.5" fill="#2C3338"/>' +
                '<rect x="160" y="112" width="92" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="160" y="122" width="76" height="4" rx="1.5" fill="#9A968E"/>'
            );
        },
        our_values_purpose: function () {
            return svgWrap(
                '<rect x="96" y="12" width="128" height="9" rx="2" fill="#2C3338"/>' +
                '<rect x="26" y="32" width="128" height="52" fill="#2C3338"/>' +
                '<rect x="38" y="44" width="52" height="6" rx="1.5" fill="#FFFFFF"/>' +
                '<rect x="38" y="56" width="96" height="4" rx="1.5" fill="#BDB7AC"/>' +
                '<rect x="166" y="32" width="128" height="52" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="178" y="44" width="52" height="6" rx="1.5" fill="#2271B1"/>' +
                '<rect x="178" y="56" width="96" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="26" y="96" width="84" height="66" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="118" y="96" width="84" height="66" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="210" y="96" width="84" height="66" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<circle cx="42" cy="114" r="6" fill="#2271B1"/>' +
                '<circle cx="134" cy="114" r="6" fill="#2271B1"/>' +
                '<circle cx="226" cy="114" r="6" fill="#2271B1"/>' +
                '<rect x="36" y="128" width="60" height="5" rx="1.5" fill="#2C3338"/>' +
                '<rect x="128" y="128" width="60" height="5" rx="1.5" fill="#2C3338"/>' +
                '<rect x="220" y="128" width="60" height="5" rx="1.5" fill="#2C3338"/>'
            );
        },
        branch_network_map: function () {
            return svgWrap(
                '<rect x="24" y="16" width="110" height="16" rx="2" fill="#FFFFFF" stroke="#D5CFC2"/>' +
                '<rect x="24" y="42" width="110" height="36" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="32" y="50" width="60" height="5" rx="1.5" fill="#2C3338"/>' +
                '<rect x="32" y="60" width="82" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="24" y="84" width="110" height="36" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="32" y="92" width="60" height="5" rx="1.5" fill="#2C3338"/>' +
                '<rect x="32" y="102" width="82" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="24" y="126" width="110" height="36" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="146" y="16" width="150" height="146" fill="#E6E1D6" stroke="#D5CFC2"/>' +
                '<path d="M150 60 L290 95 M200 20 L225 158" stroke="#FFFFFF" stroke-width="2"/>' +
                '<circle cx="210" cy="68" r="6" fill="#D63638"/>' +
                '<circle cx="248" cy="108" r="6" fill="#D63638"/>' +
                '<circle cx="185" cy="122" r="5" fill="#2C3338"/>'
            );
        },
        contact: function () {
            return svgWrap(
                '<rect x="24" y="22" width="112" height="136" fill="#2C3338"/>' +
                '<rect x="38" y="40" width="68" height="8" rx="1.5" fill="#FFFFFF"/>' +
                '<rect x="38" y="60" width="82" height="4" rx="1.5" fill="#BDB7AC"/>' +
                '<rect x="38" y="72" width="70" height="4" rx="1.5" fill="#BDB7AC"/>' +
                '<rect x="38" y="96" width="76" height="4" rx="1.5" fill="#BDB7AC"/>' +
                '<rect x="148" y="22" width="148" height="136" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="162" y="38" width="120" height="16" rx="2" fill="#F8F6F1" stroke="#DCD8CE"/>' +
                '<rect x="162" y="62" width="120" height="16" rx="2" fill="#F8F6F1" stroke="#DCD8CE"/>' +
                '<rect x="162" y="86" width="120" height="32" rx="2" fill="#F8F6F1" stroke="#DCD8CE"/>' +
                '<rect x="162" y="128" width="64" height="18" rx="2" fill="#2271B1"/>'
            );
        },
        banner: function () {
            return svgWrap(
                '<rect x="0" y="0" width="320" height="180" fill="#2C3338"/>' +
                '<rect x="0" y="126" width="320" height="54" fill="#1D2327" opacity="0.65"/>' +
                '<rect x="128" y="54" width="64" height="5" rx="1.5" fill="#72AEE6"/>' +
                '<rect x="64" y="70" width="192" height="14" rx="2" fill="#FFFFFF"/>' +
                '<rect x="88" y="94" width="144" height="5" rx="1.5" fill="#CFCAC0"/>' +
                '<rect x="116" y="106" width="88" height="5" rx="1.5" fill="#CFCAC0"/>'
            );
        },
        awards_recognition: function () {
            return svgWrap(
                '<rect x="104" y="14" width="112" height="9" rx="2" fill="#2C3338"/>' +
                '<rect x="24" y="42" width="82" height="106" fill="#F8F6F1" stroke="#DCD8CE"/>' +
                '<rect x="119" y="36" width="82" height="114" fill="#FFFFFF" stroke="#C5C0B6"/>' +
                '<rect x="214" y="42" width="82" height="106" fill="#F8F6F1" stroke="#DCD8CE"/>' +
                '<circle cx="65" cy="74" r="14" fill="#D8D1C3"/>' +
                '<circle cx="160" cy="70" r="16" fill="#2271B1"/>' +
                '<circle cx="255" cy="74" r="14" fill="#D8D1C3"/>' +
                '<rect x="40" y="104" width="50" height="6" rx="1.5" fill="#2C3338"/>' +
                '<rect x="132" y="102" width="56" height="6" rx="1.5" fill="#2C3338"/>' +
                '<rect x="230" y="104" width="50" height="6" rx="1.5" fill="#2C3338"/>' +
                navArrows(160)
            );
        },
        full_slider: function () {
            return svgWrap(
                '<rect x="20" y="20" width="280" height="126" fill="#D8D1C3" stroke="#C9C1B2"/>' +
                '<rect x="48" y="64" width="132" height="11" rx="2" fill="#2C3338"/>' +
                '<rect x="48" y="84" width="108" height="5" rx="1.5" fill="#6F6C65"/>' +
                '<rect x="48" y="100" width="52" height="5" rx="1.5" fill="#2271B1"/>' +
                navArrows(158)
            );
        },
        welcome_content: function () {
            return svgWrap(
                '<rect x="86" y="40" width="148" height="12" rx="2" fill="#2C3338"/>' +
                '<path d="M120 60 Q160 66 200 60" fill="none" stroke="#2271B1" stroke-width="2.5" stroke-linecap="round"/>' +
                '<rect x="64" y="80" width="192" height="5" rx="1.5" fill="#8C877D"/>' +
                '<rect x="76" y="92" width="168" height="5" rx="1.5" fill="#8C877D"/>' +
                '<rect x="96" y="104" width="128" height="5" rx="1.5" fill="#8C877D"/>' +
                '<rect x="128" y="126" width="64" height="6" rx="1.5" fill="#2271B1"/>'
            );
        },
        welcome_cards: function () {
            var html = '';
            for (var i = 0; i < 4; i++) {
                var x = 18 + i * 73;
                var dark = i === 1 || i === 2;
                html +=
                    '<rect x="' + x + '" y="28" width="65" height="124" fill="' + (dark ? '#2C3338' : '#FFFFFF') + '" stroke="#DCD8CE"/>' +
                    '<circle cx="' + (x + 20) + '" cy="50" r="7" fill="' + (dark ? '#72AEE6' : '#2C3338') + '"/>' +
                    '<rect x="' + (x + 12) + '" y="70" width="34" height="12" rx="2" fill="' + (dark ? '#FFFFFF' : '#2C3338') + '"/>' +
                    '<rect x="' + (x + 12) + '" y="94" width="42" height="5" rx="1.5" fill="' + (dark ? '#CFCAC0' : '#6F6C65') + '"/>' +
                    '<rect x="' + (x + 12) + '" y="104" width="36" height="4" rx="1.5" fill="#9A968E"/>';
            }
            return svgWrap(html);
        },
        video_mask: function () {
            return svgWrap(
                '<rect x="18" y="20" width="284" height="140" rx="4" fill="#2C3338"/>' +
                '<circle cx="160" cy="90" r="24" fill="#2271B1"/>' +
                '<polygon points="154,79 154,101 174,90" fill="#FFFFFF"/>'
            );
        },
        divisions_grid: function () {
            var html = '<rect x="104" y="12" width="112" height="9" rx="2" fill="#2C3338"/>';
            for (var i = 0; i < 4; i++) {
                var x = 18 + i * 73;
                html +=
                    '<rect x="' + x + '" y="34" width="65" height="128" fill="#D5CEC0"/>' +
                    '<rect x="' + x + '" y="114" width="65" height="48" fill="#2C3338" opacity="0.84"/>' +
                    '<rect x="' + (x + 8) + '" y="126" width="46" height="6" rx="1.5" fill="#FFFFFF"/>' +
                    '<rect x="' + (x + 8) + '" y="142" width="30" height="4" rx="1" fill="#72AEE6"/>';
            }
            return svgWrap(html);
        },
        brands_grid: function () {
            var html =
                '<rect x="96" y="14" width="128" height="9" rx="2" fill="#2C3338"/>' +
                '<rect x="96" y="32" width="56" height="5" rx="1.5" fill="#2271B1"/>' +
                '<rect x="168" y="32" width="56" height="5" rx="1.5" fill="#BDB7AC"/>';
            for (var r = 0; r < 2; r++) {
                for (var c = 0; c < 4; c++) {
                    var x = 24 + c * 70;
                    var y = 52 + r * 54;
                    html +=
                        '<rect x="' + x + '" y="' + y + '" width="60" height="44" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                        '<circle cx="' + (x + 30) + '" cy="' + (y + 22) + '" r="11" fill="#DED7C8"/>';
                }
            }
            return svgWrap(html);
        },
        editorial_cards: function () {
            var html =
                '<rect x="24" y="14" width="96" height="9" rx="2" fill="#2C3338"/>' +
                '<rect x="248" y="16" width="48" height="5" rx="1.5" fill="#2271B1"/>';
            for (var i = 0; i < 3; i++) {
                var x = 24 + i * 94;
                html +=
                    '<rect x="' + x + '" y="34" width="84" height="128" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                    '<rect x="' + x + '" y="34" width="84" height="62" fill="#DAD3C5"/>' +
                    '<rect x="' + (x + 10) + '" y="106" width="32" height="4" rx="1" fill="#2271B1"/>' +
                    '<rect x="' + (x + 10) + '" y="116" width="64" height="6" rx="1.5" fill="#2C3338"/>' +
                    '<rect x="' + (x + 10) + '" y="128" width="56" height="4" rx="1.5" fill="#9A968E"/>' +
                    '<rect x="' + (x + 10) + '" y="144" width="38" height="4" rx="1" fill="#2C3338"/>';
            }
            return svgWrap(html);
        },
        carousel_cards: function () {
            var html = '<rect x="104" y="14" width="112" height="9" rx="2" fill="#2C3338"/>';
            for (var i = 0; i < 3; i++) {
                var x = 24 + i * 94;
                html +=
                    '<rect x="' + x + '" y="34" width="84" height="114" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                    '<rect x="' + x + '" y="34" width="84" height="66" fill="#DAD3C5"/>' +
                    '<rect x="' + (x + 10) + '" y="110" width="60" height="6" rx="1.5" fill="#2C3338"/>' +
                    '<rect x="' + (x + 10) + '" y="124" width="42" height="4" rx="1.5" fill="#2271B1"/>';
            }
            return svgWrap(html + navArrows(160));
        },
        two_cards: function () {
            return svgWrap(
                '<rect x="96" y="14" width="128" height="9" rx="2" fill="#2C3338"/>' +
                '<rect x="26" y="34" width="128" height="128" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="26" y="34" width="128" height="76" fill="#DAD3C5"/>' +
                '<rect x="38" y="120" width="84" height="6" rx="1.5" fill="#2C3338"/>' +
                '<rect x="38" y="132" width="102" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="38" y="146" width="42" height="4" rx="1" fill="#2271B1"/>' +
                '<rect x="166" y="34" width="128" height="128" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="166" y="34" width="128" height="76" fill="#DAD3C5"/>' +
                '<rect x="178" y="120" width="84" height="6" rx="1.5" fill="#2C3338"/>' +
                '<rect x="178" y="132" width="102" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="178" y="146" width="42" height="4" rx="1" fill="#2271B1"/>'
            );
        },
        image_gallery: function () {
            return svgWrap(
                '<rect x="20" y="28" width="86" height="124" fill="#D5CEC0"/>' +
                '<rect x="117" y="18" width="86" height="144" fill="#C9C1B2"/>' +
                '<rect x="214" y="28" width="86" height="124" fill="#D5CEC0"/>'
            );
        },
        split_content: function () {
            return svgWrap(
                '<rect x="24" y="24" width="128" height="132" fill="#D8D1C3"/>' +
                '<rect x="170" y="32" width="112" height="10" rx="2" fill="#2C3338"/>' +
                '<rect x="170" y="54" width="120" height="4" rx="1.5" fill="#9A968E"/>' +
                '<circle cx="175" cy="74" r="3" fill="#2271B1"/><rect x="184" y="72" width="96" height="4" rx="1.5" fill="#6F6C65"/>' +
                '<circle cx="175" cy="90" r="3" fill="#2271B1"/><rect x="184" y="88" width="88" height="4" rx="1.5" fill="#6F6C65"/>' +
                '<circle cx="175" cy="106" r="3" fill="#2271B1"/><rect x="184" y="104" width="100" height="4" rx="1.5" fill="#6F6C65"/>' +
                '<rect x="170" y="130" width="56" height="6" rx="1.5" fill="#2271B1"/>'
            );
        },
        locations: function () {
            var html = '<rect x="104" y="14" width="112" height="9" rx="2" fill="#2C3338"/>';
            for (var i = 0; i < 3; i++) {
                var x = 24 + i * 94;
                html +=
                    '<rect x="' + x + '" y="38" width="84" height="122" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                    '<circle cx="' + (x + 20) + '" cy="58" r="7" fill="#D63638"/>' +
                    '<rect x="' + (x + 12) + '" y="78" width="58" height="6" rx="1.5" fill="#2C3338"/>' +
                    '<rect x="' + (x + 12) + '" y="92" width="60" height="4" rx="1.5" fill="#9A968E"/>' +
                    '<rect x="' + (x + 12) + '" y="102" width="48" height="4" rx="1.5" fill="#9A968E"/>' +
                    '<rect x="' + (x + 12) + '" y="138" width="40" height="4" rx="1" fill="#2271B1"/>';
            }
            return svgWrap(html);
        },
        positions_list: function () {
            var html = '<rect x="104" y="14" width="112" height="9" rx="2" fill="#2C3338"/>';
            for (var i = 0; i < 3; i++) {
                var y = 36 + i * 42;
                html +=
                    '<rect x="28" y="' + y + '" width="264" height="34" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                    '<rect x="42" y="' + (y + 10) + '" width="112" height="6" rx="1.5" fill="#2C3338"/>' +
                    '<rect x="42" y="' + (y + 21) + '" width="72" height="4" rx="1.5" fill="#9A968E"/>' +
                    '<rect x="234" y="' + (y + 13) + '" width="44" height="6" rx="1.5" fill="#2271B1"/>';
            }
            return svgWrap(html);
        },
        accordion_faq: function () {
            var html = '<rect x="96" y="14" width="128" height="9" rx="2" fill="#2C3338"/>';
            html +=
                '<rect x="34" y="34" width="252" height="44" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="48" y="46" width="120" height="6" rx="1.5" fill="#2C3338"/>' +
                '<rect x="48" y="59" width="190" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="48" y="67" width="140" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="34" y="86" width="252" height="28" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="48" y="97" width="140" height="6" rx="1.5" fill="#2C3338"/>' +
                '<rect x="34" y="122" width="252" height="28" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="48" y="133" width="126" height="6" rx="1.5" fill="#2C3338"/>';
            return svgWrap(html);
        },
        pricing: function () {
            var html = '<rect x="104" y="14" width="112" height="9" rx="2" fill="#2C3338"/>';
            for (var i = 0; i < 3; i++) {
                var x = 24 + i * 94;
                var featured = i === 1;
                html +=
                    '<rect x="' + x + '" y="' + (featured ? 32 : 40) + '" width="84" height="' + (featured ? 130 : 118) + '" fill="#FFFFFF" stroke="' + (featured ? '#2271B1' : '#DCD8CE') + '"/>' +
                    '<rect x="' + (x + 18) + '" y="48" width="48" height="10" rx="1.5" fill="#2C3338"/>' +
                    '<rect x="' + (x + 14) + '" y="70" width="56" height="4" rx="1.5" fill="#9A968E"/>' +
                    '<rect x="' + (x + 14) + '" y="82" width="56" height="4" rx="1.5" fill="#9A968E"/>' +
                    '<rect x="' + (x + 14) + '" y="94" width="46" height="4" rx="1.5" fill="#9A968E"/>' +
                    '<rect x="' + (x + 14) + '" y="130" width="56" height="14" rx="2" fill="' + (featured ? '#2271B1' : '#2C3338') + '"/>';
            }
            return svgWrap(html);
        },
        product_description: function () {
            return svgWrap(
                '<rect x="24" y="22" width="124" height="114" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<circle cx="86" cy="79" r="32" fill="#DED7C8"/>' +
                '<rect x="24" y="142" width="36" height="20" fill="#DAD3C5"/>' +
                '<rect x="68" y="142" width="36" height="20" fill="#DAD3C5"/>' +
                '<rect x="112" y="142" width="36" height="20" fill="#DAD3C5"/>' +
                '<rect x="164" y="26" width="124" height="11" rx="2" fill="#2C3338"/>' +
                '<rect x="164" y="48" width="132" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="164" y="58" width="118" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="164" y="76" width="44" height="14" fill="#2C3338"/>' +
                '<rect x="212" y="76" width="44" height="14" fill="#EAE6DD"/>' +
                '<rect x="164" y="96" width="132" height="64" fill="#FFFFFF" stroke="#DCD8CE"/>'
            );
        },
        exit_link: function () {
            return svgWrap(
                '<rect x="24" y="28" width="272" height="124" fill="#2C3338"/>' +
                '<rect x="86" y="66" width="148" height="12" rx="2" fill="#FFFFFF"/>' +
                '<rect x="104" y="88" width="112" height="5" rx="1.5" fill="#BDB7AC"/>' +
                '<rect x="126" y="108" width="68" height="16" rx="2" fill="#2271B1"/>'
            );
        },
        generic: function () {
            return svgWrap(
                '<rect x="88" y="22" width="144" height="10" rx="2" fill="#2C3338"/>' +
                '<rect x="32" y="46" width="256" height="110" rx="2" fill="#FFFFFF" stroke="#DCD8CE"/>' +
                '<rect x="48" y="64" width="104" height="72" fill="#E5DFD3"/>' +
                '<rect x="168" y="68" width="96" height="7" rx="1.5" fill="#2C3338"/>' +
                '<rect x="168" y="84" width="104" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="168" y="94" width="92" height="4" rx="1.5" fill="#9A968E"/>' +
                '<rect x="168" y="114" width="52" height="5" rx="1.5" fill="#2271B1"/>'
            );
        }
    };

    var KEYWORD_RULES = [
        { re: /founder/, tpl: 'founder_leadership' },
        { re: /ethical_farming/, tpl: 'ethical_farming_carousel' },
        { re: /product_description/, tpl: 'product_description' },
        { re: /product_listing|shop|catalog/, tpl: 'product_listing' },
        { re: /board_of_director|team|member|staff/, tpl: 'board_of_director' },
        { re: /leadership_single/, tpl: 'leadership_single_card' },
        { re: /quote|testimonial|review/, tpl: 'quote_card' },
        { re: /growing|timeline|history|milestone/, tpl: 'growing_through_the_years' },
        { re: /values|purpose|mission|vision/, tpl: 'our_values_purpose' },
        { re: /branch_network|google_map|\bmap\b/, tpl: 'branch_network_map' },
        { re: /contact|job_post|inquiry|form/, tpl: 'contact' },
        { re: /\bbanner\b|\bhero\b/, tpl: 'banner' },
        { re: /award|trophy/, tpl: 'awards_recognition' },
        { re: /full_width_slider|global_recognition|\bslider\b/, tpl: 'full_slider' },
        { re: /welcome_card|highlighted_card|stats|metric/, tpl: 'welcome_cards' },
        { re: /welcome|intro/, tpl: 'welcome_content' },
        { re: /video/, tpl: 'video_mask' },
        { re: /division|portfolio/, tpl: 'divisions_grid' },
        { re: /brand|partner|client|who_we_serve|logo/, tpl: 'brands_grid' },
        { re: /news|event|article|blog|offer|sustainab/, tpl: 'editorial_cards' },
        { re: /carousel|meals|impact/, tpl: 'carousel_cards' },
        { re: /two_image|solutions_card/, tpl: 'two_cards' },
        { re: /image_row|shuffle_image|gallery/, tpl: 'image_gallery' },
        { re: /bullet_point|supporting_planet|excellence/, tpl: 'split_content' },
        { re: /location/, tpl: 'locations' },
        { re: /open_position|career/, tpl: 'positions_list' },
        { re: /faq|accordion/, tpl: 'accordion_faq' },
        { re: /pricing|plan|tier/, tpl: 'pricing' },
        { re: /exit_link|\bcta\b/, tpl: 'exit_link' }
    ];

    function inferTemplateFromClone(field, layoutName) {
        if (!field || typeof field.$clone !== 'function') {
            return 'generic';
        }
        var $clone = field.$clone(layoutName);
        if (!$clone || !$clone.length) {
            return 'generic';
        }

        var $fields = $clone.find('.acf-field[data-type]');
        var types = {};
        var repeaterHasImage = false;
        var hasRepeater = false;

        $fields.each(function () {
            var $f = $(this);
            var t = ($f.attr('data-type') || '').toString();
            types[t] = (types[t] || 0) + 1;
            if (t === 'repeater') {
                hasRepeater = true;
                if ($f.find('.acf-field[data-type="image"]').length) {
                    repeaterHasImage = true;
                }
            }
        });

        if (types.google_map) {
            return 'branch_network_map';
        }
        if (types.oembed) {
            return 'video_mask';
        }
        if (types.gallery) {
            return 'image_gallery';
        }
        if (hasRepeater && repeaterHasImage) {
            return 'editorial_cards';
        }
        if (hasRepeater) {
            return 'positions_list';
        }
        if (types.image && (types.wysiwyg || types.textarea)) {
            return 'split_content';
        }
        if (types.image) {
            return 'banner';
        }
        if (types.wysiwyg || types.textarea || types.text) {
            return 'welcome_content';
        }
        return 'generic';
    }

    function resolveTemplateKey(field, layoutName, layoutLabel) {
        var combined = (layoutName + ' ' + layoutLabel).toLowerCase();
        for (var i = 0; i < KEYWORD_RULES.length; i++) {
            if (KEYWORD_RULES[i].re.test(combined)) {
                return KEYWORD_RULES[i].tpl;
            }
        }
        return inferTemplateFromClone(field, layoutName);
    }

    function getPreviewMarkup(field, layoutName, layoutLabel, showWireframes) {
        var previews = getConfig().previews || {};
        var dashedName = layoutName.replace(/_/g, '-');
        var customUrl = previews[layoutName] || previews[dashedName];

        if (customUrl) {
            return $('<img>').attr('src', customUrl).attr('alt', '').attr('loading', 'lazy');
        }

        if (!showWireframes) {
            return null;
        }

        var templateKey = resolveTemplateKey(field, layoutName, layoutLabel);
        var renderer = SVG_TEMPLATES[templateKey] || SVG_TEMPLATES.generic;
        return renderer();
    }

    function formatCounter(visible, total) {
        if (visible === total) {
            return getI18n('showingAll', 'Showing all %d components').replace('%d', '<strong>' + total + '</strong>');
        }
        if (visible === 0) {
            return '<span class="is-empty">' + getI18n('showingNone', '0 components match your search') + '</span>';
        }
        return getI18n('showingSome', 'Showing %1$d of %2$d components')
            .replace('%1$d', '<strong>' + visible + '</strong>')
            .replace('%2$d', String(total));
    }

    function closeModal() {
        if (activeKeyHandler) {
            document.removeEventListener('keydown', activeKeyHandler, true);
            activeKeyHandler = null;
        }
        if (activeBeforeLayout && activeBeforeLayout.length) {
            activeBeforeLayout.removeClass('-hover');
            activeBeforeLayout = null;
        }
        if (activeBackdrop) {
            activeBackdrop.remove();
            activeBackdrop = null;
        }
        $('body').removeClass('inf-fcm-modal-open');
    }

    function parseLayoutsFromPopupHTML(popupHtml) {
        var $parsed = $('<div>').append(popupHtml);
        var items = [];

        $parsed.find('[data-layout]').each(function () {
            var $a = $(this);
            var $clone = $a.clone();
            var $badge = $clone.find('.badge').detach();
            var label = $.trim($clone.text());
            var name = ($a.data('layout') || '').toString();

            items.push({
                name: name,
                label: label || name,
                badgeHtml: $badge.length ? $badge.prop('outerHTML') : '',
                disabled: $a.hasClass('disabled'),
                title: $a.attr('title') || ''
            });
        });

        return items;
    }

    function resolveModalTitle($trigger, $fieldEl) {
        if ($trigger && !$trigger.hasClass('acf-icon')) {
            var btnText = $.trim($trigger.text());
            if (btnText) {
                return btnText;
            }
        }
        if ($fieldEl && $fieldEl.length) {
            var mainBtnText = $.trim($fieldEl.find('.acf-fc-actions [data-name="add-layout"]').first().text());
            if (mainBtnText) {
                return mainBtnText;
            }
        }
        return getI18n('defaultTitle', 'Add Component');
    }

    function openComponentModal(field, $beforeLayout, modalTitle) {
        closeModal();

        var items = parseLayoutsFromPopupHTML(field.getPopupHTML());
        if (!items.length) {
            return;
        }

        if ($beforeLayout && $beforeLayout.length) {
            activeBeforeLayout = $beforeLayout;
            activeBeforeLayout.addClass('-hover');
        }

        var cfg            = getConfig();
        var settings       = getSettings();
        var defaultView    = settings.defaultView === 'list' ? 'list' : 'grid';
        var defaultSort    = settings.defaultSort === 'az' ? '1' : '0';
        var showSlugs      = settings.showSlugs !== false;
        var showWireframes = settings.showWireframes !== false;
        var showBranding   = settings.showBranding !== false;
        var accentColor    = typeof settings.accentColor === 'string' && settings.accentColor ? settings.accentColor : '';

        var viewMode = readStorage(STORAGE_VIEW_KEY, defaultView) === 'list' ? 'list' : 'grid';
        var sortAZ   = readStorage(STORAGE_SORT_KEY, defaultSort) === '1';

        var $backdrop = $('<div class="inf-fcm-backdrop" role="presentation"></div>');
        if (accentColor) {
            $backdrop.get(0).style.setProperty('--inf-fcm-accent', accentColor);
        }

        var $modal = $('<div class="inf-fcm-modal" role="dialog" aria-modal="true" aria-labelledby="inf-fcm-modal-title"></div>');

        var $header = $('<div class="inf-fcm-modal__header"></div>');
        var $titleEl = $('<h2 id="inf-fcm-modal-title" class="inf-fcm-modal__title"></h2>').text(modalTitle);
        var $closeBtn = $('<button type="button" class="inf-fcm-modal__close"></button>')
            .attr('aria-label', getI18n('closeLabel', 'Close'))
            .html('&times;');
        $header.append($titleEl).append($closeBtn);

        var $toolbar = $('<div class="inf-fcm-modal__toolbar"></div>');
        var $controls = $('<div class="inf-fcm-modal__controls"></div>');
        var $searchInput = $('<input type="search" class="inf-fcm-modal__search" autocomplete="off">')
            .attr('placeholder', getI18n('searchLabel', 'Search components...'));

        var $actions = $('<div class="inf-fcm-modal__actions"></div>');
        var $gridBtn = $('<button type="button" class="inf-fcm-modal__toggle"></button>')
            .attr('data-view', 'grid')
            .text(getI18n('gridView', 'Grid'));
        var $listBtn = $('<button type="button" class="inf-fcm-modal__toggle"></button>')
            .attr('data-view', 'list')
            .text(getI18n('listView', 'List'));
        var $sortBtn = $('<button type="button" class="inf-fcm-modal__toggle"></button>')
            .attr('data-sort', 'az')
            .text(getI18n('sortAZ', 'A-Z'));

        $actions.append($gridBtn).append($listBtn).append($sortBtn);
        $controls.append($searchInput).append($actions);

        var $counter = $('<div class="inf-fcm-modal__counter"></div>');
        $toolbar.append($controls).append($counter);

        var $body = $('<div class="inf-fcm-modal__body"></div>');
        var $grid = $('<div class="inf-fcm-modal__grid"></div>');
        var $emptyState = $('<div class="inf-fcm-modal__empty" hidden></div>')
            .text(getI18n('emptyMessage', 'No matching components found.'));

        var defaultButtons = [];
        $.each(items, function (idx, item) {
            var $btn = $('<button type="button"></button>')
                .addClass('inf-fcm-modal__item' + (item.disabled ? ' is-disabled' : ''))
                .attr('data-layout', item.name)
                .attr('data-label-lower', item.label.toLowerCase())
                .attr('data-index', String(idx))
                .attr('data-search', (item.label + ' ' + item.name).toLowerCase());

            if (item.disabled) {
                $btn.prop('disabled', true);
            }
            if (item.title) {
                $btn.attr('title', item.title);
            }

            var previewMarkup = getPreviewMarkup(field, item.name, item.label, showWireframes);
            if (previewMarkup) {
                var $preview = $('<div class="inf-fcm-modal__preview" aria-hidden="true"></div>').append(previewMarkup);
                $btn.append($preview);
            }

            var $meta = $('<div class="inf-fcm-modal__item-meta"></div>');
            var $labelRow = $('<span class="inf-fcm-modal__item-label"></span>').text(item.label);
            if (item.badgeHtml) {
                $labelRow.append($(item.badgeHtml));
            }
            $meta.append($labelRow);

            if (showSlugs) {
                var $slug = $('<span class="inf-fcm-modal__item-slug"></span>').text(item.name);
                $meta.append($slug);
            }

            $btn.append($meta);
            defaultButtons.push($btn.get(0));
            $grid.append($btn);
        });

        $body.append($grid).append($emptyState);

        var $footer = $('<div class="inf-fcm-modal__footer"></div>');
        var $hint = $('<span class="inf-fcm-modal__hint"></span>')
            .text(getI18n('keyboardHint', 'Esc to clear or close · Enter to select first match'));
        $footer.append($hint);

        if (showBranding && cfg.logoUrl) {
            var $brand = $('<a class="inf-fcm-modal__brand" target="_blank" rel="noopener noreferrer"></a>')
                .attr('href', cfg.brandUrl || 'https://infinitude.lk')
                .attr('aria-label', 'Infinitude')
                .attr('title', 'Infinitude (infinitude.lk)');
            var $brandImg = $('<img class="inf-fcm-modal__brand-logo" alt="Infinitude">').attr('src', cfg.logoUrl);
            $brand.append($brandImg);
            $footer.append($brand);
        }

        $modal.append($header).append($toolbar).append($body).append($footer);
        $backdrop.append($modal);
        $('body').addClass('inf-fcm-modal-open').append($backdrop);
        activeBackdrop = $backdrop;

        var totalCount = defaultButtons.length;

        function applyViewMode() {
            var isList = viewMode === 'list';
            $grid.toggleClass('is-list-view', isList);
            $gridBtn.toggleClass('is-active', !isList).attr('aria-pressed', !isList ? 'true' : 'false');
            $listBtn.toggleClass('is-active', isList).attr('aria-pressed', isList ? 'true' : 'false');
        }

        function applySortOrder() {
            var ordered = defaultButtons.slice();
            if (sortAZ) {
                ordered.sort(function (a, b) {
                    var la = a.getAttribute('data-label-lower') || '';
                    var lb = b.getAttribute('data-label-lower') || '';
                    return la.localeCompare(lb);
                });
            }
            $.each(ordered, function (_, node) {
                $grid.append(node);
            });
            $sortBtn.toggleClass('is-active', sortAZ).attr('aria-pressed', sortAZ ? 'true' : 'false');
        }

        function updateCounter(visible) {
            $counter.html(formatCounter(visible, totalCount));
            $emptyState.prop('hidden', visible > 0);
            $grid.prop('hidden', visible === 0);
        }

        applyViewMode();
        applySortOrder();
        updateCounter(totalCount);

        function addSelectedLayout(layoutName) {
            var beforeTarget = activeBeforeLayout && activeBeforeLayout.length ? activeBeforeLayout : false;
            closeModal();
            field.add({
                layout: layoutName,
                before: beforeTarget
            });
        }

        $searchInput.on('input', function () {
            var raw = $(this).val().toLowerCase().trim();
            var terms = raw === '' ? [] : raw.split(/\s+/);
            var visible = 0;

            for (var i = 0; i < defaultButtons.length; i++) {
                var btn = defaultButtons[i];
                var haystack = btn.getAttribute('data-search') || '';
                var match = true;
                for (var t = 0; t < terms.length; t++) {
                    if (haystack.indexOf(terms[t]) === -1) {
                        match = false;
                        break;
                    }
                }
                btn.hidden = !match;
                if (match) {
                    visible++;
                }
            }

            updateCounter(visible);
        });

        $gridBtn.on('click', function () {
            viewMode = 'grid';
            writeStorage(STORAGE_VIEW_KEY, viewMode);
            applyViewMode();
        });

        $listBtn.on('click', function () {
            viewMode = 'list';
            writeStorage(STORAGE_VIEW_KEY, viewMode);
            applyViewMode();
        });

        $sortBtn.on('click', function () {
            sortAZ = !sortAZ;
            writeStorage(STORAGE_SORT_KEY, sortAZ ? '1' : '0');
            applySortOrder();
        });

        $grid.on('click', '.inf-fcm-modal__item', function () {
            var $btn = $(this);
            if ($btn.prop('disabled') || $btn.hasClass('is-disabled')) {
                return;
            }
            var layoutName = $btn.attr('data-layout');
            if (layoutName) {
                addSelectedLayout(layoutName);
            }
        });

        $closeBtn.on('click', function () {
            closeModal();
        });

        $backdrop.on('mousedown', function (e) {
            if (e.target === $backdrop.get(0)) {
                closeModal();
            }
        });

        activeKeyHandler = function (e) {
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                if ($searchInput.val() !== '') {
                    $searchInput.val('').trigger('input').trigger('focus');
                } else {
                    closeModal();
                }
            } else if (e.key === 'Enter' && document.activeElement === $searchInput.get(0)) {
                var $firstEnabled = $grid.find('.inf-fcm-modal__item:not([hidden]):not(:disabled)').first();
                if ($firstEnabled.length && $searchInput.val().trim() !== '') {
                    e.preventDefault();
                    addSelectedLayout($firstEnabled.attr('data-layout'));
                }
            }
        };
        document.addEventListener('keydown', activeKeyHandler, true);

        setTimeout(function () {
            $searchInput.trigger('focus');
        }, 10);
    }

    function handleAddComponentClick(e) {
        var trigger = e.target && e.target.closest ? e.target.closest('[data-name="add-layout"]') : null;
        if (!trigger) {
            return;
        }

        if (typeof acf === 'undefined' || typeof acf.getField !== 'function') {
            return;
        }

        var $trigger = $(trigger);
        var $fieldEl = $trigger.closest('.acf-field-flexible-content');
        if (!$fieldEl.length) {
            return;
        }

        var field = acf.getField($fieldEl);
        if (!field || typeof field.getPopupHTML !== 'function' || typeof field.add !== 'function') {
            return;
        }

        e.preventDefault();
        e.stopImmediatePropagation();

        if (typeof field.validateAdd === 'function' && !field.validateAdd()) {
            return;
        }

        var $beforeLayout = false;
        if ($trigger.hasClass('acf-icon')) {
            $beforeLayout = $trigger.closest('.layout');
        }

        var modalTitle = resolveModalTitle($trigger, $fieldEl);
        openComponentModal(field, $beforeLayout, modalTitle);
    }

    document.addEventListener('click', handleAddComponentClick, true);
})(jQuery);
