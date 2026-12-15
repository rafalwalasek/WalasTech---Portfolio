const contactForm = document.querySelector(".contact-form");
const formSteps = contactForm.querySelectorAll(".form-step");
const progressSteps = document.querySelectorAll(".progress-step");
const prevButton = contactForm.querySelector(".form-prev");
const nextButton = contactForm.querySelector(".form-next");
const submitButton = contactForm.querySelector(".form-submit");
const priceNote = contactForm.querySelector(".form-price-note");
const categorySelect = contactForm.querySelector("#category");
const priceInput = contactForm.querySelector("#price");
const budgetSelect = contactForm.querySelector("#budget");
const deadlineSelect = contactForm.querySelector("#deadline");
const subjectInput = contactForm.querySelector("#subject");
const messageField = contactForm.querySelector("#message");
const serviceGroup = contactForm.querySelector(".service-options");
const priceStatus = document.querySelector("#price-status");
const serviceLinks = document.querySelectorAll("a[data-service]");

const DETAILS_STEP = 1; // kroki liczymy od 0
let currentStep = 0;
let activeService = null;

/* =========================
   KONFIGURACJA – tu zmieniasz rodzaje usług, ceny i budżety
   ========================= */
const formConfig = {
    deadlines: ["Jak najszybciej", "W ciągu miesiąca", "Do ustalenia"],
    services: {
        website: {
            categoryLabel: "Rodzaj strony",
            deadlineLabel: "Preferowany termin realizacji",
            messageLabel: "Opis projektu",
            hasPrice: true,
            categories: {
                "Strona wizytówkowa": { price: "Od 500 zł" },
                "Landing page": { price: "Od 700 zł" },
                "Strona firmowa": { price: "Od 1000 zł" },
                "Rozbudowana strona": { price: "Od 2000 zł" },
                "Inna": { price: "Wycena indywidualna" }
            }
        },
        computer: {
            categoryLabel: "Przeznaczenie komputera",
            budgetLabel: "Budżet na podzespoły",
            deadlineLabel: "Preferowany termin realizacji",
            messageLabel: "Opis projektu",
            categories: {
                "Gaming": { budgets: ["2000–2500 zł", "2500–3000 zł", "powyżej 3000 zł"] },
                "Praca biurowa": { budgets: ["1000–2000 zł", "2000–3000 zł", "powyżej 3000 zł"] },
                "Praca specjalistyczna": { budgets: ["2000–2500 zł", "2500–3000 zł", "powyżej 3000 zł"] },
                "Nauka": { budgets: ["1000–2000 zł", "2000–3000 zł", "powyżej 3000 zł"] },
                "Uniwersalne": { budgets: ["1500–2000 zł", "2000–3000 zł", "powyżej 3000 zł"] },
                "Inne": { budgets: ["Wycena indywidualna"] }
            }
        },
        cooperation: {
            categoryLabel: "Rodzaj współpracy",
            budgetLabel: "Orientacyjny budżet",
            deadlineLabel: "Preferowany termin rozpoczęcia",
            messageLabel: "Opis współpracy",
            categories: {
                "Jednorazowa": { budgets: ["200–500 zł", "500–1000 zł", "1000–3000 zł"] },
                "Projektowa": { budgets: ["500–1000 zł", "1000–2000 zł", "2000–3000 zł"] },
                "Stała": { budgets: ["300–500 zł/mies.", "500–1000 zł/mies.", "1000–3000 zł/mies."] },
                "Inna": { budgets: ["Wycena indywidualna"] }
            }
        },
        other: {
            messageLabel: "Treść wiadomości",
            hasSubject: true
        }
    }
};

/* =========================
   POLA ZALEŻNE OD USŁUGI
   ========================= */
function getSelectedService() {
    const checkedOption = contactForm.querySelector('input[name="service"]:checked');
    return checkedOption ? checkedOption.value : "";
}

// przed wyborem usługi przygotowujemy pola jak dla strony internetowej
function getServiceConfig() {
    return formConfig.services[activeService] || formConfig.services.website;
}

// Wyłączone pole (disabled) nie jest sprawdzane i nie trafia do FormData.
function setFieldVisible(field, isVisible) {
    field.closest(".form-group").hidden = !isVisible;
    field.disabled = !isVisible;
}

// pierwsza pozycja to nazwa pola – nie da się jej wybrać jako odpowiedzi
function setLabel(field, text) {
    contactForm.querySelector(`label[for="${field.id}"]`).textContent = text;
}

function fillSelect(select, label = "", options) {
    const placeholder = new Option("Wybierz", "", true, true);
    placeholder.disabled = true;

    select.replaceChildren(placeholder, ...options.map((text) => new Option(text)));
    setLabel(select, `${label} *`);
}

// cena i budżet zależą od wybranego rodzaju (strony, komputera, współpracy)
function updateCategoryFields() {
    const config = getServiceConfig();
    const category = config.categories?.[categorySelect.value];
    const budgets = category?.budgets || [];

    priceInput.value = category?.price || "";
    priceStatus.textContent = category?.price ? `Orientacyjna cena: ${category.price}` : "";
    fillSelect(budgetSelect, config.budgetLabel, budgets);
    budgetSelect.disabled = budgets.length === 0;
    // jedyna opcja (wycena indywidualna) wybiera się sama
    if (budgets.length === 1) {
        budgetSelect.selectedIndex = 1;
    }
    clearFieldError(budgetSelect);
}

// termin zostaje przy zmianie usługi, bo lista terminów jest wspólna
function updateDeadlineField(config) {
    const previousValue = deadlineSelect.value;

    fillSelect(deadlineSelect, config.deadlineLabel, formConfig.deadlines);
    if (config.categories && previousValue) {
        deadlineSelect.value = previousValue;
    }
}

function updateServiceFields() {
    const service = getSelectedService();

    // bez zmiany usługi niczego nie czyścimy
    if (service === activeService) {
        return;
    }
    activeService = service;
    const config = getServiceConfig();

    fillSelect(categorySelect, config.categoryLabel, Object.keys(config.categories || {}));
    updateCategoryFields();
    updateDeadlineField(config);

    setFieldVisible(categorySelect, Boolean(config.categories));
    setFieldVisible(priceInput, Boolean(config.hasPrice));
    setFieldVisible(budgetSelect, Boolean(config.budgetLabel));
    setFieldVisible(deadlineSelect, Boolean(config.categories));
    setFieldVisible(subjectInput, Boolean(config.hasSubject));
    budgetSelect.disabled = true; // aktywuje się po wyborze rodzaju

    priceNote.classList.toggle("is-invisible", !config.hasPrice);
    messageField.placeholder = `${config.messageLabel} *`;
    setLabel(messageField, `${config.messageLabel} *`);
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
        return field.tagName === "SELECT" ? "Wybierz opcję z listy." : "Uzupełnij to pole.";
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
    submitButton.disabled = !isLastStep() || !areAllStepsValid();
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
function handleSubmit(event) {
    event.preventDefault();

    if (!areAllStepsValid()) {
        return;
    }
    // Wysyłanie nie jest jeszcze wdrożone. Dane do wysłania
    // będzie można pobrać przez: new FormData(contactForm)
    alert(
        "Wysyłanie formularza nie jest jeszcze uruchomione – " +
        "wiadomość NIE została wysłana.\n" +
        "Napisz proszę na adres: rafal_walasek@interia.pl"
    );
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
    if (event.target === categorySelect) {
        updateCategoryFields();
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

createErrorElements();
updateServiceFields();
showStep(currentStep);
