const FORM_ENDPOINT = "https://formspree.io/f/mpprrowo"; // publiczny adres Formspree
const SUBMIT_LABEL = "Wyślij wiadomość";
const SUBMIT_LABEL_SENDING = "Wysyłanie…";

const contactForm = document.querySelector(".contact-form");
const formProgress = document.querySelector(".form-progress");
const formError = document.querySelector(".form-error");
const formSuccess = document.querySelector(".form-success");
let isSending = false;
const formSteps = contactForm.querySelectorAll(".form-step");
const progressSteps = document.querySelectorAll(".progress-step");
const prevButton = contactForm.querySelector(".form-prev");
const nextButton = contactForm.querySelector(".form-next");
const submitButton = contactForm.querySelector(".form-submit");
const purposeInput = contactForm.querySelector("#purpose");
const purposeLabel = contactForm.querySelector('label[for="purpose"]');
const messageField = contactForm.querySelector("#message");
const serviceGroup = contactForm.querySelector(".service-options");
const serviceLinks = document.querySelectorAll("a[data-service]");

const DETAILS_STEP = 1; // kroki liczymy od 0
let currentStep = 0;
let activeService = null;

/* =========================
   KONFIGURACJA – podpowiedzi w opisie projektu dla każdej usługi
   ========================= */
const messagePlaceholders = {
    website: "Opisz, jaką stronę potrzebujesz",
    computer: "Opisz swoje oczekiwania i orientacyjny budżet, jeśli chcesz",
    cooperation: "Napisz, jaką współpracę masz na myśli",
    other: "W czym mogę pomóc?"
};

// pole "purpose" istnieje tylko dla usług wymienionych tutaj
const purposeConfig = {
    website: {
        label: "Dla jakiej branży lub do czego ma służyć strona? *",
        placeholder: "np. warsztat samochodowy, firma budowlana, portfolio"
    },
    computer: {
        label: "Do czego ma służyć komputer? *",
        placeholder: "np. gry, nauka, praca biurowa"
    }
};

/* =========================
   POLA ZALEŻNE OD USŁUGI
   ========================= */
function getSelectedService() {
    const checkedOption = contactForm.querySelector('input[name="service"]:checked');
    return checkedOption ? checkedOption.value : "";
}

// Wyłączone pole (disabled) nie jest sprawdzane i nie trafia do FormData.
function setFieldVisible(field, isVisible) {
    field.closest(".form-group").hidden = !isVisible;
    field.disabled = !isVisible;
}

function updateServiceFields() {
    const service = getSelectedService();

    // bez zmiany usługi niczego nie czyścimy
    if (service === activeService) {
        return;
    }
    activeService = service;

    // przed wyborem usługi podpowiedź jak dla strony internetowej
    messageField.placeholder = messagePlaceholders[service] || messagePlaceholders.website;
    const purpose = purposeConfig[service];
    if (purpose) {
        purposeLabel.textContent = purpose.label;
        purposeInput.placeholder = purpose.placeholder;
    }
    setFieldVisible(purposeInput, Boolean(purpose));
    formSteps[DETAILS_STEP].querySelectorAll("input, select, textarea").forEach(clearFieldError);
}

/* =========================
   KOMUNIKATY O BŁĘDACH
   ========================= */
// dla grupy radio błąd dotyczy całej grupy, nie pojedynczej opcji
function getErrorTarget(field) {
    return field.type === "radio" ? serviceGroup : field;
}

// pod każdym wymaganym polem tworzymy miejsce na komunikat
function createErrorElements() {
    const fields = [
        serviceGroup,
        ...contactForm.querySelectorAll("[required]:not([type='radio'])")
    ];

    fields.forEach((field) => {
        const error = document.createElement("p");
        error.className = "field-error";
        error.id = `${field.id || "service"}-error`;
        error.setAttribute("aria-live", "polite");

        if (field === serviceGroup) {
            field.after(error);
        } else {
            field.closest(".form-group").append(error);
        }
        field.dataset.errorId = error.id;
    });
}

function getErrorMessage(field) {
    if (field.type === "radio") {
        return getSelectedService() ? "" : "Wybierz rodzaj usługi.";
    }
    if (field.value.trim() === "") {
        return "Uzupełnij to pole.";
    }
    if (field.type === "email" && !field.checkValidity()) {
        return "Wpisz poprawny adres e-mail.";
    }
    return "";
}

function setFieldError(field, message) {
    const target = getErrorTarget(field);
    const error = document.getElementById(target.dataset.errorId);
    if (!error) {
        return;
    }
    error.textContent = message;

    if (message) {
        target.setAttribute("aria-invalid", "true");
        target.setAttribute("aria-describedby", error.id);
    } else {
        target.removeAttribute("aria-invalid");
        target.removeAttribute("aria-describedby");
    }
}

function clearFieldError(field) {
    setFieldError(field, "");
}

// po opuszczeniu pola pokazujemy błąd
function handleFocusOut(event) {
    const field = event.target;
    const isRadio = field.type === "radio";

    // przejście między opcjami radio to nadal to samo pole
    if (isRadio && serviceGroup.contains(event.relatedTarget)) {
        return;
    }
    if (isRadio || (field.required && !field.disabled)) {
        setFieldError(field, getErrorMessage(field));
    }
}

// poprawiona wartość usuwa komunikat
function updateShownError(field) {
    if (getErrorTarget(field).getAttribute("aria-invalid") === "true") {
        setFieldError(field, getErrorMessage(field));
    }
}

/* =========================
   WALIDACJA
   ========================= */
function isStepValid(stepIndex) {
    const fields = formSteps[stepIndex].querySelectorAll(
        "input, select, textarea"
    );

    return Array.from(fields).every((field) => {
        if (field.disabled) {
            return true;
        }
        // same spacje nie liczą się jako wypełnienie pola
        if (field.required && field.value.trim() === "") {
            return false;
        }
        return field.checkValidity();
    });
}

function areAllStepsValid() {
    return Array.from(formSteps).every((_, index) => isStepValid(index));
}

/* =========================
   KROKI I PRZYCISKI
   ========================= */
function isLastStep() {
    return currentStep === formSteps.length - 1;
}

function updateButtons() {
    prevButton.disabled = currentStep === 0;
    nextButton.hidden = isLastStep();
    nextButton.disabled = !isStepValid(currentStep);
    submitButton.hidden = !isLastStep();
    submitButton.disabled = isSending || !isLastStep() || !areAllStepsValid();
}

function updateProgress() {
    progressSteps.forEach((step, index) => {
        step.classList.toggle("active", index === currentStep);
        step.classList.toggle("completed", index < currentStep);
        if (index === currentStep) {
            step.setAttribute("aria-current", "step");
        } else {
            step.removeAttribute("aria-current");
        }
    });
}

// tytuł kroku dostaje fokus, żeby klawiatura i czytnik nie "gubiły" miejsca
function focusStepTitle(options) {
    formSteps[currentStep].querySelector(".form-step-title").focus(options);
}

function showStep(stepIndex) {
    currentStep = stepIndex;
    formSteps.forEach((step, index) => {
        step.classList.toggle("active", index === currentStep);
    });
    updateProgress();
    updateButtons();
}

// przycisk w sekcji Oferta: zaznacza usługę i otwiera krok ze szczegółami
function openDetailsForService(service) {
    contactForm.querySelector(`input[name="service"][value="${service}"]`).checked = true;
    updateServiceFields();
    showStep(DETAILS_STEP);
}

/* =========================
   WYSYŁANIE
   ========================= */
function showSuccess() {
    contactForm.reset();
    activeService = null; // wymusza odświeżenie pól zależnych od usługi
    updateServiceFields();
    showStep(0);

    contactForm.hidden = true;
    formProgress.hidden = true;
    formError.hidden = true;
    formSuccess.hidden = false;
    formSuccess.innerHTML = "";

    const text = document.createElement("p");
    text.textContent = "Dziękuję! Wiadomość została wysłana. Odpowiem najszybciej, jak to możliwe.";
    const again = document.createElement("button");
    again.type = "button";
    again.className = "form-button";
    again.textContent = "Wyślij kolejną wiadomość";
    again.addEventListener("click", () => {
        formSuccess.hidden = true;
        formSuccess.innerHTML = "";
        contactForm.hidden = false;
        formProgress.hidden = false;
        focusStepTitle();
    });
    formSuccess.append(text, again);
    formSuccess.focus();
}

async function handleSubmit(event) {
    event.preventDefault();

    if (isSending || !areAllStepsValid()) {
        return;
    }
    // pole-pułapka wypełnione = bot; udajemy sukces, nic nie wysyłamy
    if (contactForm.elements._gotcha.value !== "") {
        showSuccess();
        return;
    }

    isSending = true;
    formError.hidden = true;
    submitButton.disabled = true;
    submitButton.textContent = SUBMIT_LABEL_SENDING;

    const formData = new FormData(contactForm);
    const serviceLabel = contactForm
        .querySelector('input[name="service"]:checked')
        .closest("label")
        .querySelector("span").textContent.trim();
    formData.set("_subject", `WalasTech: zapytanie – ${serviceLabel}`);

    let isSent = false;
    try {
        const response = await fetch(FORM_ENDPOINT, {
            method: "POST",
            body: formData,
            headers: { Accept: "application/json" }
        });
        isSent = response.ok;
    } catch (error) {
        isSent = false;
    }

    isSending = false;
    submitButton.textContent = SUBMIT_LABEL;
    if (isSent) {
        showSuccess();
    } else {
        formError.textContent =
            "Nie udało się wysłać wiadomości. Spróbuj ponownie lub napisz na rafal_walasek@interia.pl.";
        formError.hidden = false;
        updateButtons();
    }
}

/* =========================
   ZDARZENIA
   ========================= */
nextButton.addEventListener("click", () => {
    if (!isLastStep() && isStepValid(currentStep)) {
        showStep(currentStep + 1);
        focusStepTitle();
    }
});

prevButton.addEventListener("click", () => {
    if (currentStep > 0) {
        showStep(currentStep - 1);
        focusStepTitle();
    }
});

contactForm.addEventListener("change", (event) => {
    if (event.target.name === "service") {
        updateServiceFields();
    }
    updateShownError(event.target);
    updateButtons();
});

contactForm.addEventListener("input", (event) => {
    updateShownError(event.target);
    updateButtons();
});
contactForm.addEventListener("focusout", handleFocusOut);
contactForm.addEventListener("submit", handleSubmit);

// link sam przewija do sekcji Kontakt, tu tylko ustawiamy formularz
serviceLinks.forEach((link) => {
    link.addEventListener("click", () => {
        openDetailsForService(link.dataset.service);
        // po przejściu do kotwicy przeglądarka resetuje fokus, więc ustawiamy go chwilę później
        setTimeout(focusStepTitle, 0, { preventScroll: true });
    });
});

// Rezerwuje wysokość najwyższego wariantu formularza (krok 2 z polem purpose),
// żeby przyciski nie przesuwały się po wyborze usługi.
function reserveFormHeight() {
    if (contactForm.hidden) {
        return; // ukryty formularz ma wysokość 0
    }
    const purposeGroup = purposeInput.closest(".form-group");
    const wasHidden = purposeGroup.hidden;

    contactForm.style.minHeight = "";
    purposeGroup.hidden = false;
    contactForm.style.minHeight = `${contactForm.getBoundingClientRect().height}px`;
    purposeGroup.hidden = wasHidden;
}

let reserveTimer;
window.addEventListener("resize", () => {
    clearTimeout(reserveTimer);
    reserveTimer = setTimeout(reserveFormHeight, 150);
});

createErrorElements();
updateServiceFields();
showStep(currentStep);
reserveFormHeight();
document.fonts.ready.then(reserveFormHeight);
