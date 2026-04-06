const COOKIE_NAME = 'cookie_consent';
const MAX_AGE = 60 * 60 * 24 * 365 * 10; // 10 лет
let analyticsInitialized = false;
let consentInitialized = false;

function getCookie(name) {
    const match = document.cookie.match(
        new RegExp('(?:^|; )' + name + '=([^;]*)')
    );
    return match ? decodeURIComponent(match[1]) : null;
}

function setCookie(name, value, maxAge = MAX_AGE) {
    document.cookie = `${name}=${value}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function hasConsentCookies() {
    return getCookie(COOKIE_NAME) === 'true';
}

function hasRefusedCookies() {
    return getCookie(COOKIE_NAME) === 'false';
}

function initAfterConsent() {
    if (consentInitialized) return;
    consentInitialized = true;

    initAnalytics();
    initUtmCookies();
    initYandexCampaignCookie();
    applyYandexDomChanges();
    initYandexAppLinks();
}

(function initCookieConsent() {    
    const consentEl = document.querySelector('[data-cookie-consent]');
    const acceptBtn = document.querySelector('[data-cookie-accept]');
    // const refuseBtn = document.querySelector('[data-cookie-refuse]');

    // if (!consentEl || !acceptBtn || !refuseBtn) return;
    if (!consentEl || !acceptBtn) return;

    // // Если уже был выбор — просто скрываем баннер
    // if (hasConsentCookies()) {
    //     initAfterConsent();
    //     return;
    // }

    if (hasConsentCookies() || hasRefusedCookies()) {
        consentEl.classList.remove('cookie-consent--visible');
        return;
    }

    initAfterConsent();

    // Показываем баннер только если выбора не было
    consentEl.classList.add('cookie-consent--visible');

    acceptBtn.addEventListener('click', () => {
        setCookie(COOKIE_NAME, 'true');
        consentEl.classList.remove('cookie-consent--visible');
        // initAfterConsent();
    });

    // refuseBtn.addEventListener('click', () => {
    //     setCookie(COOKIE_NAME, 'false');
    //     consentEl.classList.remove('cookie-consent--visible');
    // });
})();

function initAnalytics() {
    if (analyticsInitialized) return;
    analyticsInitialized = true;

    // ===== YANDEX METRIKA =====
    (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        k=e.createElement(t); a=e.getElementsByTagName(t)[0];
        k.async=1; k.src=r;
        a.parentNode.insertBefore(k,a);
    })(window, document, "script",
        "https://mc.yandex.ru/metrika/tag.js",
        "ym"
    );

    ym(105384492, "init", {
        webvisor:true,
        clickmap:true,
        ecommerce:"dataLayer",
        accurateTrackBounce:true,
        trackLinks:true,
        triggerEvent:true
    });

    // ===== TOP.MAIL.RU =====
    var _tmr = window._tmr || (window._tmr = []);
    _tmr.push({id: "3725293", type: "pageView", start: (new Date()).getTime()});

    var ts = document.createElement("script");
    ts.async = true;
    ts.src = "https://top-fwz1.mail.ru/js/code.js";
    document.head.appendChild(ts);
}

// UTM LOGIC

function initUtmCookies() {
    const params = new URLSearchParams(window.location.search);

    const UTM_KEYS = [
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'utm_content',
        'utm_term'
    ];

    const maxAge = 60 * 60 * 24 * 365 * 10;

    UTM_KEYS.forEach(key => {
        const value = params.get(key);
        if (value) {
            document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}`;
        }
    });
};

function matchCookie(name) {
    if (!hasConsentCookies()) return null;

    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
}

function getUtmFromCookies() {
    if (!hasConsentCookies()) return;

    const UTM_KEYS = [
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'utm_content',
        'utm_term'
    ];

    const utmMarks = {};

    UTM_KEYS.forEach(key => {
        const value = matchCookie(key);
        if (value) {
            utmMarks[key] = value;
        }
    });

    return utmMarks;
}

document.addEventListener('yacounter105384492inited', function () {
    if (!hasConsentCookies()) return;

    let clid = yaCounter105384492.getClientID(),
        fields = document.querySelectorAll('input[name="yaid"]');
    fields.forEach((el, i) => el.value = clid);
});

function getYandexClientId() {
    if (!hasConsentCookies()) return;

    try {
        if (typeof yaCounter105384492 !== 'undefined') {
            return yaCounter105384492.getClientID();
        }
    } catch (e) { }
    return null;
}

function initYandexCampaignCookie() {
    const params = new URLSearchParams(window.location.search);
    const campaign = params.get('utm_campaign');

    if (campaign && /yandex/i.test(campaign)) {
        const maxAge = 60 * 60 * 24 * 365 * 10;
        document.cookie = `from_yandex=1; path=/; max-age=${maxAge}`;
    }
};

function hasYandexCookie() {
    return getCookie('from_yandex') === '1';
}

function applyYandexDomChanges() {
    if (!hasYandexCookie()) return;

    const apply = () => {
        const elements = document.querySelectorAll('.js-app-text');
        elements.forEach(el => {
            el.textContent = 'Получай заказы в Telegram!';
        });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', apply);
    } else {
        apply();
    }
}

function initYandexAppLinks() {
    if (!hasYandexCookie()) return;

    const qrYandexLink = "assets/images/app__qr-yandex-metrica.svg"

    const yandexLink =
        'https://redirect.appmetrica.yandex.com/serve/894281499199748195' +
        '?google_aid_sha1={GOOGLE_AID_LC_SH1}' +
        '&android_id_sha1={ANDROID_ID_LC_SH1}' +
        '&rnd=%aw_random%' +
        '&device_type={device_type}' +
        '&source_type={source_type}' +
        '&source={source}' +
        '&google_aid={GOOGLEAID}' +
        '&click_id={LOGID}' +
        '&search_term={keyword}' +
        '&region_name={region_name}' +
        '&phrase_id={phrase_id}' +
        '&android_id={ANDROIDID}' +
        '&position_type={position_type}' +
        '&campaign_id={campaign_id}';

    const iosLink = document.querySelector('.js-app-link-ios');
    const androidLink = document.querySelector('.js-app-link-android');
    const mobileLink = document.querySelector('.js-app-link-mobile');
    const appQr = document.querySelector('.js-app-qr');

    if (iosLink) {
        iosLink.href = yandexLink;
    }

    if (androidLink) {
        androidLink.href = yandexLink;
    }

    if (mobileLink) {
        mobileLink.href = yandexLink;
    }

    if (appQr) {
        appQr.src = qrYandexLink;
    }
};

// ======================
// CHANGE PASSWORD SCRIPT
// ======================

document.addEventListener('DOMContentLoaded', function () {
    // ======= Элементы формы =======
    const eyeButtons = document.querySelectorAll('.change-password__field-eye');
    const passwordInput = document.querySelector('input[name="password"]');
    const confirmInput = document.querySelector('input[name="password_confirmation"]');
    const saveButton = document.querySelector('.change-password__button');

    // Agar sahifada change-password formasi bo'lmasa, handler ishlashini to'xtatamiz.
    if (!passwordInput || !confirmInput || !saveButton) return;

    const passwordField = passwordInput.closest('.change-password__field');
    if (!passwordField) return;

    const tagsWrapper = passwordField.querySelector('.change-password__field-tags');
    const lengthTag = tagsWrapper?.children?.[0];
    const specialCharTag = tagsWrapper?.children?.[1];
    if (!tagsWrapper || !lengthTag || !specialCharTag) return;

    const confirmField = confirmInput.closest('.change-password__field');
    if (!confirmField) return;
    const confirmError = confirmField.querySelector('.change-password__field-error');

    const wrappers = document.querySelectorAll('.change-password__field-wrapper');

    const formBlock = document.querySelector('.change-password__block');
    const successBlock = document.querySelector('#change-password-success');
    const failBlock = document.querySelector('#change-password-fail');

    const loadingIcon = saveButton.querySelector('.change-password__button-loading');

    const failErrorText = document.querySelector('#change-password-error');
    const failRetryButton = document.querySelector('#change-password-retry');
    const endButton = document.querySelector('#change-password-end');

    if (!confirmError || !formBlock || !successBlock || !failBlock) return;
    if (!loadingIcon || !failErrorText || !failRetryButton) return;

    // ======= Инициализация =======
    tagsWrapper.style.display = 'none';
    saveButton.disabled = true;
    confirmError.style.display = 'none';

    // ======= Логика для глазика =======
    eyeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const wrapper = button.closest('.change-password__field-wrapper');
            const input = wrapper.querySelector('.change-password__field-input');
            const use = button.querySelector('use');

            const isHidden = input.type === 'password';
            input.type = isHidden ? 'text' : 'password';
            use.setAttribute(
                'xlink:href',
                `assets/images/sprite.svg#eye-${isHidden ? 'open' : 'close'}`
            );

            button.classList.toggle('is-active', isHidden);
        });
    });

    // ======= Проверка пароля (теги) =======
    function checkPassword() {
        const value = passwordInput.value;

        // Показываем/скрываем теги
        tagsWrapper.style.display = value.length ? 'flex' : 'none';

        // Проверка длины >=8
        lengthTag.classList.toggle('change-password__field-tag--correct', value.length >= 8);

        // Проверка наличия спецсимвола
        const specialCharsRegex = /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~№]/;
        const hasSpecialChar = specialCharsRegex.test(value);
        specialCharTag.classList.toggle('change-password__field-tag--correct', hasSpecialChar);
    }

    // ======= Проверка кнопки Сохранить =======
    function checkSaveButton() {
        const tagsCorrect = lengthTag.classList.contains('change-password__field-tag--correct') && specialCharTag.classList.contains('change-password__field-tag--correct');
        saveButton.disabled = !(passwordInput.value && confirmInput.value && tagsCorrect);
    }

    // ======= Управление фокусом wrapper =======
    wrappers.forEach(wrapper => {
        const input = wrapper.querySelector('.change-password__field-input');

        input.addEventListener('focus', () => wrapper.classList.add('change-password__field-wrapper--focused'));
        input.addEventListener('blur', () => wrapper.classList.remove('change-password__field-wrapper--focused'));
    });

    // ======= Клик по retry возвращает форму =======
    failRetryButton.addEventListener('click', () => {
        failBlock.style.display = 'none';
        formBlock.style.display = 'flex';

        // сбрасываем поля и состояние кнопки
        passwordInput.value = '';
        confirmInput.value = '';
        checkPassword();
        checkSaveButton();
    });

    // ======= Проверка совпадения паролей при отправке =======
    saveButton.addEventListener('click', async (e) => {
        e.preventDefault(); // предотвращаем реальную отправку для демо

        // Скрываем предыдущую ошибку
        confirmError.style.display = 'none';
        confirmField.querySelector('.change-password__field-wrapper').classList.remove('change-password__field-wrapper--error');
        confirmField.classList.remove('change-password__field--error');

        // Валидация
        if (passwordInput.value !== confirmInput.value) {
            // Показываем ошибку
            confirmError.style.display = 'block';
            confirmField.querySelector('.change-password__field-wrapper').classList.add('change-password__field-wrapper--error');
            confirmField.classList.add('change-password__field--error');
            return
        }

        // ======= Получение токена из URL =======
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');

        if (!token) {
            formBlock.style.display = 'none';
            failBlock.style.display = 'flex';
            failErrorText.textContent = 'Токен не найден в ссылке';
            failRetryButton.style.display = 'none';
            return;
        }

        // ======= Отправка запроса =======
        setLoading(true);

        try {
            const response = await fetch(`proxy.php?path=/auth/v2/ChangePasswordConfirmation/Email`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    token,
                    password: passwordInput.value,
                    serviceName: 'MasterMobile'
                }),
            });

            setLoading(false);

            if (response.ok) {
                formBlock.style.display = 'none';
                successBlock.style.display = 'flex';
                return;
            }

            // ======= Ошибки 400 и 404 =======
            const data = await response.json().catch(() => null);

            formBlock.style.display = 'none';
            failBlock.style.display = 'flex';

            if (response.status === 400 && data?.error) {
                failErrorText.textContent = data.error;

                if (data.error === 'Не найден запрос на смену пароля или срок действия ссылки истёк') {
                    failRetryButton.style.display = 'none';
                } else {
                    failRetryButton.style.display = 'block';
                }
            } else if (response.status === 404) {
                failErrorText.textContent = 'Проверьте интернет и попробуйте ещё раз';
                failRetryButton.style.display = 'block';
            } else {
                failErrorText.textContent = 'Произошла ошибка';
                failRetryButton.style.display = 'block';
            }
        } catch (err) {
            console.error(err);
            setLoading(false);
            formBlock.style.display = 'none';
            failBlock.style.display = 'flex';
            failErrorText.textContent = 'Произошла ошибка';
            failRetryButton.style.display = 'block';
        }
    });

    // ======= Скрытие ошибки при вводе в любом из полей =======
    function hideErrorOnInput() {
        if (confirmError.style.display === 'block') {
            confirmError.style.display = 'none';
            confirmField.querySelector('.change-password__field-wrapper').classList.remove('change-password__field-wrapper--error');
            confirmField.classList.remove('change-password__field--error');
        }
    }

    passwordInput.addEventListener('input', () => {
        checkPassword();
        checkSaveButton();
        hideErrorOnInput();
    });

    confirmInput.addEventListener('input', () => {
        checkSaveButton();
        hideErrorOnInput();
    });

    // ======= Добавление loading состояния =======
    function setLoading(isLoading) {
        saveButton.classList.toggle('change-password__button--loading', isLoading);
        saveButton.disabled = isLoading;

        loadingIcon.style.display = isLoading ? 'block' : 'none';

        passwordInput.disabled = isLoading;
        confirmInput.disabled = isLoading;

        wrappers.forEach(wrapper => {
            wrapper.classList.toggle('change-password__field-wrapper--disabled', isLoading);
        });
    }


    // ======= Кнопка "Отлично" после успешной смены пароля =======
    if (endButton) {
        endButton.addEventListener('click', () => {
            window.location.href = '/';
        });
    }
});

// ======================
// RESET PASSWORD SCRIPT
// ======================

document.addEventListener('DOMContentLoaded', async function () {
    if (window.location.pathname !== '/resetPassword.html') {
        return;
    }

    const successBlock = document.querySelector('#reset-password-success');
    const failBlock = document.querySelector('#reset-password-fail');
    
    if (!successBlock || !failBlock) return;
    
    const titleEl = document.querySelector('#reset-password-title');
    const descriptionEl = document.querySelector('#reset-password-description');
    const errorEl = document.querySelector('#reset-password-error');
    const retryButton = document.querySelector('#reset-password-retry');
    const endButton = document.querySelector('#reset-password-end');

    // Сразу скрываем оба блока
    successBlock.style.display = 'none';
    failBlock.style.display = 'none';

    // ======= Получение токена =======
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    // ======= Если токена нет =======
    if (!token) {
        failBlock.style.display = 'flex';
        errorEl.textContent = 'Токен не найден в ссылке';
        retryButton.style.display = 'none';
        return;
    }

    // ======= Токен есть — показываем состояние загрузки =======
    successBlock.style.display = 'flex';
    titleEl.textContent = 'Пароль сбрасывается...';
    descriptionEl.style.display = 'none';
    endButton.style.display = 'none';

    try {
        const response = await fetch(`proxy.php?path=/auth/v2/ResetPasswordRequest/Email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                token,
                serviceName: 'MasterMobile'
            }),
        });

        // ======= Успех =======
        if (response.ok) {
            titleEl.textContent = 'Пароль успешно сброшен';
            descriptionEl.style.display = 'block';
            endButton.style.display = 'block';
            descriptionEl.textContent = 'Новый пароль отправлен Вам на почту';

            return;
        }

        // ======= Ошибки =======
        const data = await response.json().catch(() => null);

        successBlock.style.display = 'none';
        failBlock.style.display = 'flex';

        if (response.status === 400 && data?.error) {
            errorEl.textContent = data.error;

            if (data.error === 'Не найден запрос на сброс пароля или срок действия ссылки истёк') {
                retryButton.style.display = 'none';
            } else {
                retryButton.style.display = 'block';
            }
        } else if (response.status === 404) {
            errorEl.textContent = 'Проверьте интернет и попробуйте ещё раз';
            retryButton.style.display = 'block';
        } else {
            errorEl.textContent = 'Произошла ошибка';
            retryButton.style.display = 'block';
        }
    } catch (err) {
        console.error(err);
        successBlock.style.display = 'none';
        failBlock.style.display = 'flex';
        errorEl.textContent = 'Произошла ошибка';
        retryButton.style.display = 'block';
    }

    // ======= Кнопка "Попробовать снова" =======
    if (retryButton) {
        retryButton.addEventListener('click', () => {
            window.location.reload();
        });
    }

    // ======= Кнопка "Отлично" =======
    if (endButton) {
        endButton.addEventListener('click', () => {
            window.location.href = '/';
        });
    }
});

let scrollWidth = (function () {
    let div = document.createElement('div');
    let scrollWidth;
    div.style.overflowY = 'scroll';
    div.style.width = '50px';
    div.style.height = '50px';
    document.body.append(div);
    scrollWidth = div.offsetWidth - div.clientWidth;
    div.remove();
    return scrollWidth;
}());

// INFO: все писал codex, так что соре

let redirectAfterPopupClose = "/";

function TogglePopup(type) {
    if (type === 'hide') {
        const redirectTarget = redirectAfterPopupClose;
        const shouldRedirectHome = !!redirectTarget && (document.documentElement.classList.contains('success') || document.documentElement.classList.contains('success2'));
        $('html').removeClass().css('padding-right', 0);
        $('.popup-wrap').css('padding-left', scrollWidth);

        if (shouldRedirectHome && redirectTarget) {
            window.location.href = redirectTarget;
        }
    } else {
        $('.popup').hide().filter(`.${type}`).show().parents('html').addClass(`popup ${type}`);
        $('html').css('padding-right', scrollWidth);
        $('.popup-wrap').css('padding-left', 0);
    }
}

function normalizePhoneNumber(raw) {
    if (!raw) return '';
    const digitsOnly = String(raw).replace(/\D/g, '');
    if (digitsOnly.length === 11 && digitsOnly.startsWith('7')) {
        return digitsOnly.slice(1);
    }
    return digitsOnly;
}


function scrollToFirstInvalid(form) {
    if (!form) return;

    // Все невалидные элементы HTML5
    const invalidEls = form.querySelectorAll(':invalid');

    if (!invalidEls.length) return;

    // Берём самый верхний по странице
    let firstInvalid = invalidEls[0];
    let minTop = firstInvalid.getBoundingClientRect().top;

    invalidEls.forEach(el => {
        const top = el.getBoundingClientRect().top;
        if (top < minTop) {
            minTop = top;
            firstInvalid = el;
        }
    });

    const yOffset = 20; // отступ от верха
    const y =
        window.pageYOffset +
        firstInvalid.getBoundingClientRect().top -
        yOffset;

    window.scrollTo({
        top: y,
        behavior: 'smooth'
    });

    // Фокус для accessibility
    if (typeof firstInvalid.focus === 'function') {
        firstInvalid.focus({ preventScroll: true });
    }
}

$(async () => {
    const IS_YANDEX = hasYandexCookie();

    if (IS_YANDEX) {
        document.documentElement.classList.add('is-yandex');
    }

    $('[data-popup]').click(function (e) {
        let $this = $(e.currentTarget),
            popup = $this.data('popup');
        if (e.currentTarget === e.target || e.currentTarget.tagName == 'A') {
            TogglePopup(popup);
            return false;
        }
    });

    // Removed strict phone mask to allow KZ (+7 (7xx)) and BY (+375) phone numbers
    // $.mask.definitions.z = '[89]';
    // $('input[name="phone"]').mask('+7 (z99) 999-99-99', {
    //     autoclear: true
    // });

    const $innInput = $('#inn');
    if ($innInput.length) {
        $innInput.mask('999999999999');

        const innEl = $innInput.get(0);
        const getInnDigits = () => (
            typeof $innInput.cleanVal === 'function'
                ? $innInput.cleanVal()
                : $innInput.val().replace(/\D/g, '')
        );
        const syncInnValidity = () => {
            const digits = getInnDigits();
            const isEmpty = digits.length === 0;
            const isValid = digits.length === 10 || digits.length === 12;

            innEl.setCustomValidity(isValid || isEmpty ? '' : 'ИНН должен содержать 10 или 12 цифр');

            if (!isEmpty && !isValid) {
                innEl.style.borderColor = 'rgb(255, 132.6, 83.8)';
            } else {
                innEl.style.borderColor = '';
            }
        };

        $innInput.on('blur', () => {
            innEl.classList.add('was-validated');
            syncInnValidity();
        });

        $innInput.on('input', () => {
            syncInnValidity();
        });
    }

    new Swiper('.orders__slider', {
        slidesPerView: 'auto',
        spaceBetween: 12,
        autoHeight: true,
        navigation: {
            prevEl: '.orders .slider-nav__btn--left',
            nextEl: '.orders .slider-nav__btn--right'
        },
        pagination: {
            el: '.swiper-pagination',
            type: 'bullets'
        },
        breakpoints: {
            1200: {
                slidesPerView: 3
            },
            768: {
                slidesPerView: 2,
                spaceBetween: 24
            }
        }
    });

    new Swiper('.hiring__slider', {
        slidesPerView: 'auto',
        spaceBetween: 12,
        navigation: {
            prevEl: '.hiring .slider-nav__btn--left',
            nextEl: '.hiring .slider-nav__btn--right'
        }
    });

    $('.faq__item').click(e => {
        let $this = $(e.currentTarget);
        $this.toggleClass('faq__item--opened')
            .siblings().removeClass('faq__item--opened');
    });

    $('.profile__back-btn').click(e => {
        let $currStep = $(e.currentTarget).parents('.profile__step');
        $currStep.fadeOut(() => {
            const $prevStep = $currStep.prev();
            $prevStep.fadeIn();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });

    // === SPEC SELECT (delegated; works for dynamically inserted checkboxes) ===
    const $specSelect = $('.spec-select');
    const $specDD = $('.spec-select__dd');
    const $specText = $('.spec-select__text');

    // Скрываем выпадающий список по умолчанию
    $specDD.hide();

    // Тоггл по клику на .spec-select
    $specSelect.on('click', function (e) {
        e.stopPropagation();
        $specDD.toggle();
    });

    // Скрываем при клике вне элемента
    $(document).on('click', function (e) {
        if (!$(e.target).closest('.spec-select__wrap').length) {
            $specDD.hide();
        }
    });

    // Предотвращаем закрытие при клике внутри выпадающего списка
    $specDD.on('click', function (e) {
        e.stopPropagation();
    });

    // Функция для обновления отображаемых выбранных элементов
    function updateSelectedItems() {
        const selected = [];

        $specDD.find('input[type="checkbox"]').each(function () {
            if (this.checked) {
                // Берем только текстовый узел из label (без иконки)
                const text = $(this)
                    .closest('label')
                    .contents()
                    .filter(function () { return this.nodeType === 3; })
                    .text()
                    .trim();
                selected.push({ text, value: this.value });
            }
        });

        // Удаляем все существующие .spec-select__item
        $specSelect.find('.spec-select__item').remove();

        if (selected.length > 0) {
            // Скрываем стандартный текст
            $specText.hide();

            // Добавляем выбранные элементы прямо в .spec-select
            selected.forEach(function ({ text, value }) {
                const $item = $('<div class="spec-select__item"></div>')
                    .text(text)
                    .attr('data-value', value)
                    .appendTo($specSelect);

                // Добавляем иконку закрытия
                $('<img src="assets/images/x.svg" alt="Удалить" class="spec-select__item-remove">')
                    .appendTo($item);
            });
        } else {
            // Показываем стандартный текст
            $specText.show();
        }
    }

    function updateSpecErrorState() {
        const checked =
            document.querySelectorAll(
                'input[name="spec[]"]:checked, input[name="specializations[]"]:checked'
            ).length > 0;
        const errorMessage = document.querySelector('.spec-error-message');
        const specWrap = document.querySelector('.spec-select__wrap');
        const specRequiredInput = document.querySelector('.spec-required');

        if (checked) {
            if (errorMessage) errorMessage.style.display = 'none';
            specWrap?.classList.remove('error', 'was-validated');
            if (specRequiredInput) specRequiredInput.value = '1';
        } else {
            if (specRequiredInput) specRequiredInput.value = '';
        }
    }

    // Делегируем изменение чекбоксов (работает для динамически добавленных)
    $specDD.on('change', 'input[type="checkbox"]', function () {
        updateSelectedItems();
        updateSpecErrorState();
    });

    // Делегируем клик по тегам-выбранным элементам, чтобы снимать чекбокс
    $specSelect.on('click', '.spec-select__item', function (e) {
        e.stopPropagation();
        const val = $(this).attr('data-value');
        const $cb = $specDD.find('input[type="checkbox"]').filter(function () { return this.value === val; });
        if ($cb.length) {
            $cb.prop('checked', false).trigger('change');
        }
    });

    $('.file-select__select').click(function (e) {
        if (e.target === e.currentTarget) {
            $(this).find('input[type="file"]').click();
        }
    });

    // Обработчик изменения файла
    $('.file-select input[type="file"]').change(function () {
        const file = this.files[0];
        if (file) {
            const $fileSelect = $(this).closest('.file-select');
            const $fileName = $fileSelect.find('.file-select__file-name');

            // Проверка типа файла (только JPG)
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
            if (!allowedTypes.includes(file.type)) {
                alert('Ошибка: Можно загружать только файлы в формате JPG и PNG');
                $(this).val(''); // Очищаем input
                return;
            }

            // Проверка размера файла (максимум 5 МБ)
            const maxSizeMb = 5;
            const maxSize = maxSizeMb * 1024 * 1024; // 5 МБ в байтах
            if (file.size > maxSize) {
                alert(`Ошибка: Размер файла не должен превышать ${maxSizeMb} МБ`);
                $(this).val(''); // Очищаем input
                return;
            }

            // Устанавливаем имя файла
            $fileName.text(file.name);

            // Переключаем видимость элементов
            $fileSelect.find('.file-select__select').hide();
            $fileSelect.find('.file-select__file').css('display', 'flex');
        }
    });

    // Обработчик удаления файла (клик на корзину)
    $('.file-select__file-icon-2').click(function (e) {
        e.stopPropagation();

        const $fileSelect = $(this).closest('.file-select');
        const $fileInput = $fileSelect.find('input[type="file"]');

        // Сбрасываем значение input файла
        $fileInput.val('');

        // Переключаем видимость элементов
        $fileSelect.find('.file-select__file').hide();
        $fileSelect.find('.file-select__select').show();
    });

    // Изначально скрываем все блоки с файлами
    $('.file-select__file').hide();





    const form = document.querySelector('.questionnaire__form:not(.profile__form)');
    if (form) {
        const requiredSelector = '.field__control[required], .select__control[required]';
        const controls = form.querySelectorAll(requiredSelector);

        // Первая неудачная отправка — включаем подсветку у всех невалидных
        form.addEventListener('submit', async (e) => {
            const checkboxes = e.currentTarget.querySelectorAll(
                'input[name="spec[]"], input[name="specializations[]"]'
            );
            const fioErrorMessage = e.currentTarget.querySelector('.fio-error-message');
            const specErrorMessage = e.currentTarget.querySelector('.spec-error-message');
            const phoneErrorMessage = e.currentTarget.querySelector('.phone-error-message');
            const isChecked = Array.from(checkboxes).some((checkbox) => checkbox.checked);

            const specWrap = form.querySelector('.spec-select__wrap');
            const fioInput = form.querySelector('#fio');
            const phoneInput = form.querySelector('#phone');
            let hasError = false;

            fioInput.value = fioInput.value.trim();
            fioInput.addEventListener('input', () => {
                if (fioInput.checkValidity()) {
                    fioErrorMessage.style.display = 'none';
                }
            });

            if (phoneInput) {
                phoneInput.value = phoneInput.value.trim();
                phoneInput.addEventListener('input', () => {
                    if (phoneInput.checkValidity()) {
                        phoneErrorMessage.style.display = 'none';
                    }
                });
            }

            // Проверка ФИО
            if (!fioInput.checkValidity()) {
                fioErrorMessage.style.display = 'block';
                hasError = true;
            } else {
                fioErrorMessage.style.display = 'none';
            }
            
            // Проверка ТЕЛЕФОНА
            if (phoneInput && !phoneInput.checkValidity()) {
                if(phoneErrorMessage) phoneErrorMessage.style.display = 'block';
                hasError = true;
            } else if (phoneInput && phoneErrorMessage) {
                phoneErrorMessage.style.display = 'none';
            }

            if (!isChecked) {
                specErrorMessage.style.display = 'block';
                // Добавляем класс ошибки к группе чекбоксов
                if (specWrap) specWrap.classList.add('error');
                hasError = true;
            } else {
                specErrorMessage.style.display = 'none';
                if (specWrap) specWrap.classList.remove('error');
            }

            if (hasError || !form.checkValidity()) {
                e.preventDefault();

                // Подсветка всех обычных полей
                controls.forEach(el => el.classList.add('was-validated'));

                // Подсветка блока специализаций
                const specWrap = form.querySelector('.field.spec-field');
                if (specWrap) specWrap.classList.add('was-validated');

                scrollToFirstInvalid(form);
                return;
            } else {
                e.preventDefault();

                const currForm = e.currentTarget,
                    formData = new FormData(currForm);

                const siteRegionEl = currForm.querySelector('#siteRegion');
                if (siteRegionEl) {
                    try {
                        siteRegionEl.value = localStorage.getItem('techx_countryCode') || 'RU';
                    } catch (_) {
                        siteRegionEl.value = 'RU';
                    }
                }

                const specialties = formData.getAll('spec[]')
                    .map(v => parseInt(v, 10))
                    .filter(Number.isFinite);

                const clientId = getYandexClientId();
                const utmMarks = getUtmFromCookies();
                const metricaData = {
                    clientId
                };
                if (Object.keys(utmMarks).length > 0) {
                    metricaData.utmMarks = utmMarks;
                }

                try {
                    const response = await fetch('server/apply.php', {
                        method: 'POST',
                        body: formData,
                    });

                    const payload = await response.json().catch(() => null);
                    if (!response.ok || !payload || payload.ok !== true) {
                        const message = payload?.error || `HTTP ${response.status}`;
                        throw new Error(message);
                    }

                    if (typeof ym === 'function') {
                        ym(105384492, 'reachGoal', 'forma');
                    }

                    redirectAfterPopupClose = 'index.html';
                    TogglePopup('success');
                    currForm.reset();
                    $('.field__control, .select__control').removeClass('was-validated');
                } catch (error) {
                    console.error(error);
                    alert(error?.message || String(error));
                }

                // $.ajax({
                //     url: 'send.php',
                //     type: 'POST',
                //     data: formData,
                //     processData: false, // важно для FormData
                //     contentType: false, // важно для FormData
                //     success: function(response) {
                //         console.log('Успех:', response);
                //         TogglePopup('success');
                //         currForm.reset();
                //         $('.field__control, .select__control').removeClass('was-validated');
                //     }
                // });
            }
        });

        ['input', 'change', 'keyup', 'blur'].forEach(ev => {
            form.addEventListener(ev, (e) => {
                const el = e.target.closest(requiredSelector);
                if (el && !el.classList.contains('was-validated')) el.classList.add('was-validated');
            }, true); // capture = true
        });
    }

    const profileForm = document.querySelector('.profile__form-first');

    if (profileForm && profileForm.querySelector('button.submit')) {
        const profileFormSubmit = profileForm.querySelector('button.submit');
        const requiredSelector = '.field__control[required], .select__control[required]';
        const controls = profileForm.querySelectorAll(requiredSelector);

        const params = new URLSearchParams(location.search);
        const uid = params.get('uid');

        // Первая неудачная отправка — включаем подсветку у всех невалидных
        profileForm.addEventListener('submit', async (e) => {
            if (!profileForm.checkValidity()) {
                e.preventDefault();
                controls.forEach(el => el.classList.add('was-validated'));
            } else {
                e.preventDefault();

                profileFormSubmit.classList.add('loading');

                const formObj = Object.fromEntries(new FormData(profileForm).entries());

                try {
                    let $currStep = $(e.currentTarget).parents('.profile__step');

                    const response = await fetch(`proxy.php?path=/crm/v1/Masters/UpdateCandidateDocumentsData/${uid}`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify(formObj)
                    })

                    const hasBody = response.headers.get('content-length') !== '0';

                    if (hasBody) {
                        const { error } = await response.json();

                        alert(error)

                        if (error) {
                            throw new Error(`HTTP ${response.status}`);
                        }
                    }

                    $currStep.fadeOut(() => {
                        const $nextStep = $currStep.next();
                        $nextStep.fadeIn();
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    });
                } catch (error) {
                    console.error('Ошибка:', error);
                }

                finally {
                    profileFormSubmit.classList.remove('loading');
                }
            }
        });

        ['input', 'change', 'keyup', 'blur'].forEach(ev => {
            profileForm.addEventListener(ev, (e) => {
                const el = e.target.closest(requiredSelector);
                if (!el.classList.contains('was-validated')) el.classList.add('was-validated');
            }, true); // capture = true
        });
    }

    const profileForm2 = document.querySelector('.profile__form-second');
    if (profileForm2 && profileForm2.querySelector('button.submit')) {
        const profileForm2Submit = profileForm2.querySelector('button.submit');
        const params = new URLSearchParams(location.search);
        const uid = params.get('uid');

        const requiredSelector = '*[required]';
        const controls = profileForm2.querySelectorAll(requiredSelector);

        profileForm2.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!profileForm2.checkValidity()) {
                controls.forEach(el => {
                    if (el.value || el.checked) {
                        return;
                    }

                    const parent = el.closest('.j-validate') || el.parentElement;
                    (parent || el).classList.add('was-validated');
                });
                return;
            }

            profileForm2Submit.classList.add('loading');

            // Собираем все файлы из всех инпутов формы в photos[]
            const body = new FormData();
            profileForm2.querySelectorAll('input[type="file"]').forEach(input => {
                Array.from(input.files).forEach(file => {
                    body.append('photos[]', file, file.name);
                });
            });

            try {
                const response = await fetch(`proxy.php?path=/crm/v1/Masters/AddCandidatePhoto/${uid}`, {
                    method: 'POST',
                    body
                })

                if (!response.ok) throw new Error(`HTTP ${response.status}`);

                TogglePopup('success2');
            }

            catch (error) {
                alert('Ошибка: документы не отправлены')
                console.error('Ошибка:', error);
            }

            finally {
                profileForm2Submit.classList.remove('loading');
            }
        });

        ['input', 'change', 'keyup', 'blur'].forEach(ev => {
            profileForm2.addEventListener(ev, (e) => {
                const el = e.target.closest(requiredSelector);
                if (el && !el.classList.contains('was-validated')) {
                    el.classList.add('was-validated');
                }
            }, true);
        });
    }

    {
        const form2 = document.querySelector('.questionnaire2__form'); // <-- переименовано
        if (!form2) return;

        const uploader = form2.querySelector('.uploader');
        const btn = uploader?.querySelector('.uploader__btn');
        const input = uploader?.querySelector('.uploader__input');
        const list = form2.querySelector('.uploaded__list');
        if (!uploader || !btn || !input || !list) return;

        uploader.setAttribute('tabindex', '0'); // <-- добавлено, чтобы работал :focus-visible

        const MAX_SIZE = 5 * 1024 * 1024;
        const ALLOWED = new Set(['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']);
        /** @type {File[]} */
        let filesState = [];

        const fmtSize = (bytes) => `${Math.round((bytes / 1048576) * 10) / 10} Мб`;
        const isAllowed = (f) => ALLOWED.has(f.type) || /\.(jpe?g|png|pdf)$/i.test(f.name);

        const syncInput = () => {
            const dt = new DataTransfer();
            filesState.forEach(f => dt.items.add(f));
            input.files = dt.files;
        };

        const renderList = () => {
            list.innerHTML = '';
            filesState.forEach((f, idx) => {
                const li = document.createElement('li');
                li.className = 'uploaded-item';

                const ico = document.createElement('span');
                ico.className = 'uploaded-item__ico';

                const name = document.createElement('span');
                name.className = 'uploaded-item__name';
                name.title = f.name;
                name.textContent = f.name;

                const size = document.createElement('span');
                size.className = 'uploaded-item__size';
                size.textContent = fmtSize(f.size);

                const remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'uploaded-item__remove';
                remove.setAttribute('aria-label', 'Удалить');
                remove.textContent = '␡';
                remove.addEventListener('click', () => {
                    filesState.splice(idx, 1);
                    syncInput();
                    renderList();
                });

                li.append(ico, name, size, remove);
                list.appendChild(li);
            });
        };

        const addFiles = (fileList) => {
            const incoming = Array.from(fileList).filter(f => isAllowed(f) && f.size <= MAX_SIZE);
            if (!incoming.length) return;
            filesState = filesState.concat(incoming);
            syncInput();
            renderList();
        };

        btn.addEventListener('click', () => input.click());
        input.addEventListener('change', () => addFiles(input.files));

        const stop = (e) => { e.preventDefault(); e.stopPropagation(); };

        ['dragenter', 'dragover'].forEach(type => {
            uploader.addEventListener(type, (e) => {
                stop(e);
                uploader.classList.add('is-dragover');
            });
        });
        ['dragleave', 'dragend', 'drop'].forEach(type => {
            uploader.addEventListener(type, (e) => {
                stop(e);
                if (type !== 'dragover') uploader.classList.remove('is-dragover');
            });
        });
        uploader.addEventListener('drop', (e) => {
            const dropped = e.dataTransfer?.files;
            if (dropped && dropped.length) addFiles(dropped);
        });

        form2.addEventListener('submit', (e) => {
            const okFiles = filesState.length > 0;
            const agreeSecure = form2.querySelector('input[name="secure"]')?.checked;
            const agreePersonal = form2.querySelector('input[name="personal"]')?.checked;
            if (!okFiles || !agreeSecure || !agreePersonal) {
                e.preventDefault();
                if (!okFiles) uploader.focus();
            }
        });
    }
});

// Убираем ошибку при выборе любого чекбокса
document
    .querySelectorAll('input[name="spec[]"], input[name="specializations[]"]')
    .forEach((checkbox) => {
        checkbox.addEventListener('change', function () {
            const errorMessage = document.querySelector('.spec-error-message');
            if (this.checked && errorMessage) {
                errorMessage.style.display = 'none';
            }
        });
    });

async function getMasterSpecialties() {
    // Локальный список специализаций (без внешнего API)
    return [
        { id: 1, name: 'Компьютеры' },
        { id: 2, name: 'Телевизоры' },
        { id: 3, name: 'Стиральные и посудомоечные машинки' },
        { id: 4, name: 'Холодильники и морозильники' },
        { id: 5, name: 'Кофе машины' },
        { id: 6, name: 'Варочные поверхности' },
        { id: 7, name: 'Мастер на час' },
        { id: 8, name: 'Ремонт квартир' },
        { id: 9, name: 'Сборка мебели' }
    ];
}

$(async () => {
    const feedbackForm = document.getElementById('specializationFormFeedback');
    if (!feedbackForm) return;

    const specialties = await getMasterSpecialties();
    if (!Array.isArray(specialties) || !specialties.length) return;

    const $container = $('.spec-select__dd');

    if (!$container.length) return

    // Построение списка чекбоксов по данным API
    const frag = document.createDocumentFragment();
    specialties.forEach(item => {
        const label = document.createElement('label');
        label.className = 'checkbox-wrap';

        const input = document.createElement('input');
        input.type = 'checkbox';
        input.name = 'spec[]';
        input.value = String(item.id);

        const icon = document.createElement('div');
        icon.className = 'checkbox-wrap__icon';
        icon.innerHTML = '<svg class="icon check"><use xlink:href="assets/images/sprite.svg#check"></use></svg>';

        label.appendChild(input);
        label.appendChild(icon);
        label.appendChild(document.createTextNode(item.name));

        frag.appendChild(label);
    });

    // Очищаем контейнер и вставляем новые элементы
    $container.empty()[0].appendChild(frag);


    // Синхронизируем отображение выбранных пунктов, если уже есть значения
});

document.addEventListener('DOMContentLoaded', function () {
    const params = new URLSearchParams(location.search);
    const uid = params.get('uid');

    const profileSection = document.querySelector('.profile');
    if (!profileSection) return;

    const pageTitle = profileSection.querySelector('.section__title');
    if (!pageTitle) return;

    if (!uid) {
        location.replace('index.html');
        return;
    }

    async function checkCandidateStatus() {
        try {
            const response = await fetch(`proxy.php?path=/crm/v1/Masters/CheckCandidateStatus?guid=${uid}`, {
                method: 'GET',
            });

            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const { data } = await response.json();

            profileSection.classList.add(`profile-status-${data}`)

            switch (data) {
                case 0:
                    pageTitle.innerText = 'Анкета не найдена'
                    break
                case 2:
                    pageTitle.innerText = 'Анкета подтверждена'
                    break
                case 3:
                    pageTitle.innerText = 'Анкета отклонена'
                    break
            }

        } catch (error) {
            profileSection.classList.add(`profile-status--error`)
            pageTitle.innerText = 'Ошибка';
        }
    }

    checkCandidateStatus()
})

$(async () => {
    const inputCity = document.querySelector('input[id="city"]')

    if (!inputCity) return

    async function loadCities() {
        const response = await fetch('cities.json', {
            method: 'GET',
            headers: {
                'content-type': 'application/json',
                'accept': 'application/json'
            },
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        let cities = await response.json();

        const countryKey = getCityListCountryKey();
        cities = cities
            .filter((item) => item.active && item.country === countryKey)
            .sort((a, b) => a.name.localeCompare(b.name, 'ru', { sensitivity: 'base' }));

        if (!Array.isArray(cities) || !cities.length) return;

        // Контейнер для списка городов
        const $list = $('.city-select__list');
        if (!$list.length) return;

        // Строим элементы списка одним фрагментом
        const frag = document.createDocumentFragment();
        cities.forEach(({ id, name }) => {
            const item = document.createElement('div');
            item.className = 'city-select__list-item';
            item.dataset.cityid = String(id);
            item.textContent = name;
            frag.appendChild(item);
        });

        // Очищаем существующие и вставляем новые
        $list.empty()[0].appendChild(frag);
    }

    // Дождаться загрузки городов перед следующим кодом ниже
    await loadCities();

    const cityListItemEl = document.querySelectorAll('.city-select__list-item')
    const cityListEl = document.querySelector('.city-select__list');
    const cityList = Array.from(cityListItemEl, el => (el.textContent || '').trim())

    cityListEl.style.display = 'none';

    cityListItemEl.forEach(item => {
        item.addEventListener('click', function () {
            const cityName = this.textContent;
            const cityId = this.getAttribute('data-cityid'); // Получаем ID

            inputCity.value = cityName;
            inputCity.style.borderColor = ''
            document.querySelector('input[name="cityid"]').value = cityId; // Записываем в hidden input
            cityListEl.style.display = 'none';
        });
    });

    // Вводим текст, если нет в дропе красим
    inputCity.addEventListener('input', (e) => {

        filterCities(e.target.value);

        if (!cityList.find((item) => item.includes(e.target.value))) {
            inputCity.style.borderColor = 'rgb(255, 132.6, 83.8)'
        } else {
            inputCity.style.borderColor = ''
        }
    })

    inputCity.addEventListener('focus', function () {
        cityListEl.style.display = 'flex';
        filterCities(this.value);
    });

    // Убрали фркус, если нет в дропе удаляем ввеленное
    inputCity.addEventListener('blur', (e) => {
        setTimeout(() => {
            cityListEl.style.display = 'none';
        }, 300);
        const v = (e.target.value || '').trim();
        if (!cityList.find((item) => item.includes(v))) {
            const hid = document.querySelector('input[name="cityid"]');
            if (hid) hid.value = '';
        }
    });

    function filterCities(searchText) {
        const searchLower = searchText.toLowerCase().trim();
        let visibleCount = 0;

        cityListItemEl.forEach(item => {
            const cityName = item.textContent.toLowerCase();

            if (cityName.includes(searchLower)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }
})

document.addEventListener('DOMContentLoaded', function () {
    function setupCheckboxSubmitById(formId, buttonSelector) {
        const form = document.getElementById(formId);
        if (!form) return;

        const submitBtn = form.querySelector(buttonSelector);
        const checkboxes = form.querySelectorAll('input[type="checkbox"][name="personal"]');

        if (!submitBtn || !checkboxes.length) return;

        // Изначально дизейблим кнопку
        submitBtn.disabled = true;

        function updateSubmitState() {
            const allChecked = Array.from(checkboxes).every(ch => ch.checked);
            submitBtn.disabled = !allChecked;
        }

        // Слушаем изменения чекбоксов
        checkboxes.forEach(ch => ch.addEventListener('change', updateSubmitState));
    }

    // Профиль — шаг 1
    setupCheckboxSubmitById('specializationFormStep1', '.profile__btn.submit');

    // Профиль — шаг 2
    setupCheckboxSubmitById('specializationFormStep2', '.profile__send-btn.submit');

    // Feedback форма
    setupCheckboxSubmitById('specializationFormFeedback', '.questionnaire_btn-submit');
});

// === Yandex Metrika: goal on click ===
$(document).on('click', 'a[href="feedbackForm.html"], a[href="/feedbackForm.html"]', function () {
    if (typeof ym === 'function') {
        ym(105384492, 'reachGoal', 'klik_na_knopku_form');
    }
});

// document.addEventListener('DOMContentLoaded', function() {
//     const cityInput = document.getElementById('city');
//     const cityList = document.querySelector('.city-select__list');
//     const cityItems = document.querySelectorAll('.city-select__list-item');

//     // Скрываем список при загрузке страницы
//     cityList.style.display = 'none';

//     // Функция для фильтрации городов с ограничением до 5
//     function filterCities(searchText) {
//         const searchLower = searchText.toLowerCase().trim();
//         let visibleCount = 0;

//         cityItems.forEach(item => {
//             const cityName = item.textContent.toLowerCase();

//             if (cityName.includes(searchLower)) {
//                 if (visibleCount < 5) {
//                     item.style.display = 'block';
//                     visibleCount++;
//                 } else {
//                     item.style.display = 'none';
//                 }
//             } else {
//                 item.style.display = 'none';
//             }
//         });
//     }

//     // Обработчик ввода
//     cityInput.addEventListener('input', function() {
//         filterCities(this.value);
//         // Показываем список при вводе
//         cityList.style.display = 'flex';
//     });

//     // Обработчик клика по городу из списка
//     cityItems.forEach(item => {
//         item.addEventListener('click', function() {
//             const cityName = this.textContent;
//             const cityId = this.getAttribute('data-cityid'); // Получаем ID

//             cityInput.value = cityName;
//             document.querySelector('input[name="cityid"]').value = cityId; // Записываем в hidden input
//             cityList.style.display = 'none';
//         });
//     });

//     // Показать список при фокусе
//     cityInput.addEventListener('focus', function() {
//         cityList.style.display = 'flex';
//         filterCities(this.value);
//     });

//     // Скрыть список при потере фокуса
//     cityInput.addEventListener('blur', function() {
//         // Небольшая задержка чтобы клик по элементу успел обработаться
//         setTimeout(() => {
//             cityList.style.display = 'none';
//         }, 200);
//     });
// });

// ===============================
// Региональные цены + карта (BY/KZ/RU) + выбор страны в шапке
// ===============================
function ensureHeaderCountryBar() {
    const header = document.querySelector('.header');
    if (!header || header.querySelector('.header__region-bar')) return;

    const wrap = document.createElement('div');
    wrap.className = 'header__region-bar';
    wrap.innerHTML = `
    <div class="content-wrap header__region-inner">
      <span class="header__region-label">Страна</span>
      <div class="header__region-btns" role="group" aria-label="Выбор страны">
        <button type="button" class="header__region-btn" data-country="KZ">Казахстан</button>
        <button type="button" class="header__region-btn" data-country="RU">Россия</button>
        <button type="button" class="header__region-btn" data-country="BY">Беларусь</button>
      </div>
    </div>`;
    header.appendChild(wrap);

    wrap.querySelectorAll('[data-country]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const code = btn.getAttribute('data-country');
            try {
                localStorage.setItem('techx_countryCode', code);
            } catch (_) { /* ignore */ }
            location.reload();
        });
    });
}

function normalizeBarCountry(cc) {
    const u = String(cc || '').toUpperCase();
    if (u === 'KZ' || u === 'BY') return u;
    return 'RU';
}

/** Hero заголовок, шаг 3 (документы) и шаг 5 (QR) в «Как начать» по выбранной стране */
function applyLocalizedHeroAndGetStarted(countryCode) {
    const code = normalizeBarCountry(countryCode);

    const heroRegion = document.querySelector('.js-hero-region');
    if (heroRegion) {
        const regionPhrase = {
            RU: 'по\u00A0всей\u00A0России',
            BY: 'по\u00A0всей\u00A0Беларуси',
            KZ: 'по\u00A0всему\u00A0Казахстану'
        };
        heroRegion.textContent = regionPhrase[code] || regionPhrase.RU;
    }

    const step5Img = document.querySelector('.js-get-started-step5-img');
    if (step5Img) {
        step5Img.src = 'assets/images/tgqr.JPG';
    }

    const step3Img = document.querySelector('.js-get-started-step3-img');
    if (step3Img) {
        const step3Src = {
            RU: 'assets/images/get-started__img-2.png',
            BY: 'assets/images/belarus.png',
            KZ: 'assets/images/qozoq.jpeg'
        };
        step3Img.src = step3Src[code] || step3Src.RU;
    }
}

function updateHeaderCountryBar(activeCode) {
    const bar = document.querySelector('.header__region-bar');
    if (!bar) return;
    const normalized = normalizeBarCountry(activeCode);
    bar.querySelectorAll('[data-country]').forEach((btn) => {
        const isOn = btn.getAttribute('data-country') === normalized;
        btn.classList.toggle('header__region-btn--active', isOn);
    });
}

function getCityListCountryKey() {
    try {
        const c = (localStorage.getItem('techx_countryCode') || 'RU').toUpperCase();
        if (c === 'KZ') return 'kaz';
        if (c === 'BY') return 'bel';
        return 'rus';
    } catch (_) {
        return 'rus';
    }
}

(function initRegionalPricing() {
    const COUNTRY_TO_CURRENCY = {
        BY: { key: 'BYN', symbol: 'Br' },
        KZ: { key: 'KZT', symbol: '₸' },
        RU: { key: 'RUB', symbol: '₽' }
    };

    // Fallback rates (если API не ответит). Значения можно обновить при необходимости.
    // RUB -> BYN / KZT
    const FALLBACK_RATES = { BYN: 0.034, KZT: 5.4 };
    // open.er-api.com: HTTPS + CORS *, RUB bazada BYN/KZT
    const RATES_URL = 'https://open.er-api.com/v6/latest/RUB';
    // ip-api.com bepul HTTPS 403; ipwho.is — HTTPS + CORS *
    const GEO_URL = 'https://ipwho.is/';

    const TEXT_NODE = 3;
    const RUB_PRICE_RE = /([\d\s]+)\s*₽/;

    function formatIntRu(value) {
        // toLocaleString('ru-RU') группирует цифры пробелами
        return Math.round(value).toLocaleString('ru-RU');
    }

    function parseRubAmount(amountStr) {
        return parseInt(String(amountStr).replace(/\s/g, ''), 10);
    }

    function replaceRubleInTextNode(textNode, rate, targetSymbol) {
        const m = textNode.textContent && textNode.textContent.match(RUB_PRICE_RE);
        if (!m) return false;

        const rubValue = parseRubAmount(m[1]);
        const targetValue = rubValue * rate;
        const formatted = formatIntRu(targetValue);

        textNode.textContent = textNode.textContent.replace(
            RUB_PRICE_RE,
            `${formatted} ${targetSymbol}`
        );
        return true;
    }

    function replaceRubleInElement(el, rate, targetSymbol) {
        if (!el) return;

        let replaced = false;
        for (const node of Array.from(el.childNodes)) {
            if (node && node.nodeType === TEXT_NODE && node.textContent && node.textContent.includes('₽')) {
                replaced = replaceRubleInTextNode(node, rate, targetSymbol) || replaced;
            }
        }

        // Фолбэк: если не нашлось отдельных text-node
        if (!replaced && el.textContent && el.textContent.includes('₽')) {
            const m = el.textContent.match(RUB_PRICE_RE);
            if (!m) return;
            const rubValue = parseRubAmount(m[1]);
            const targetValue = rubValue * rate;
            const formatted = formatIntRu(targetValue);
            el.textContent = el.textContent.replace(RUB_PRICE_RE, `${formatted} ${targetSymbol}`);
        }
    }

    function getPriceTargets() {
        return [
            ...document.querySelectorAll('.heroscreen__item-price'),
            ...document.querySelectorAll('.order-card__price-amount'),
            ...document.querySelectorAll('.hiring__item-price span')
        ];
    }

    function applyCountryUI(countryCode) {
        const cc = String(countryCode || '').toUpperCase();
        if (cc !== 'BY' && cc !== 'KZ') return;

        const mapImg = document.getElementById('hiringMap');
        const titleEl = document.querySelector('.hiring__right-title');
        const originalSrc = mapImg ? (mapImg.getAttribute('data-original-src') || mapImg.getAttribute('src')) : null;

        if (mapImg && originalSrc) {
            let targetSrc = originalSrc;
            if (cc === 'BY') targetSrc = 'assets/images/hiring__map_by.svg';
            if (cc === 'KZ') targetSrc = 'assets/images/hiring__map_kz.svg';

            if (targetSrc !== originalSrc) {
                mapImg.onerror = function () {
                    mapImg.onerror = null;
                    mapImg.src = originalSrc;
                };
                mapImg.src = targetSrc;
            }
        }

        if (titleEl) {
            if (cc === 'BY') titleEl.textContent = 'Работаем в городах Беларуси';
            if (cc === 'KZ') titleEl.textContent = 'Работаем в городах Казахстана';
        }

        const ext = cc.toLowerCase();
        document.querySelectorAll('a[href="privacy-policy.html"]').forEach((a) => {
            a.href = `privacy-policy-${ext}.html`;
        });
        document.querySelectorAll('a[href="terms-of-use.html"]').forEach((a) => {
            a.href = `terms-of-use-${ext}.html`;
        });
        document.querySelectorAll('a[href="consent.html"]').forEach((a) => {
            a.href = `consent-${ext}.html`;
        });
    }

    async function fetchRates() {
        try {
            const res = await fetch(RATES_URL, { cache: 'no-store' });
            if (!res.ok) throw new Error(`Rates HTTP ${res.status}`);
            const data = await res.json();
            const rates = data && data.result === 'success' && data.rates ? data.rates : {};

            return {
                BYN: typeof rates.BYN === 'number' ? rates.BYN : FALLBACK_RATES.BYN,
                KZT: typeof rates.KZT === 'number' ? rates.KZT : FALLBACK_RATES.KZT
            };
        } catch (e) {
            return FALLBACK_RATES;
        }
    }

    async function detectCountryCode() {
        // Опционально: переопределение для отладки
        try {
            const override = localStorage.getItem('techx_countryCode');
            if (override) return override;
        } catch (_) { }

        try {
            const res = await fetch(GEO_URL, { cache: 'no-store' });
            if (!res.ok) throw new Error(`Geo HTTP ${res.status}`);
            const data = await res.json();
            if (data && data.success && data.country_code) return String(data.country_code).toUpperCase();
        } catch (_) { }

        return 'RU';
    }

    document.addEventListener('DOMContentLoaded', async function () {
        ensureHeaderCountryBar();

        const cc = await detectCountryCode();
        updateHeaderCountryBar(cc);
        applyLocalizedHeroAndGetStarted(cc);

        const cfg = COUNTRY_TO_CURRENCY[String(cc || '').toUpperCase()];
        if (!cfg || cfg.key === 'RUB') return;

        const rates = await fetchRates();
        const rate = rates[cfg.key];
        if (!rate) return;

        getPriceTargets().forEach(el => replaceRubleInElement(el, rate, cfg.symbol));
        applyCountryUI(cc);
    });
})();
