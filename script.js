document.addEventListener("DOMContentLoaded", () => {
  /* =========================================
     1. Mobile Hamburger Menu Toggle
     ========================================= */
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".nav-link, .nav-cta");

  hamburger.addEventListener("click", () => {
    const isExpanded = hamburger.classList.toggle("active");
    navMenu.classList.toggle("active");
    hamburger.setAttribute("aria-expanded", String(isExpanded));
  });

  // Close mobile menu when a link is clicked
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("active");
      navMenu.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
    });
  });

  /* =========================================
     2. Quick Delivery Price Estimator (Naira)
     ========================================= */
  const routeSelect = document.getElementById("routeType");
  const weightInput = document.getElementById("packageWeight");
  const speedSelect = document.getElementById("deliverySpeed");
  const estimatedPriceEl = document.getElementById("estimatedPrice");
  const rateBreakdownEl = document.getElementById("rateBreakdown");
  const whatsappBookBtn = document.getElementById("bookViaWhatsapp");

  // Pricing table in Nigerian Naira (NGN)
  const ROUTE_RATES = {
    "abuja-intra": { label: "Within Abuja", base: 2000, perKg: 250 },
    "lagos-mainland": { label: "Lagos Mainland", base: 2500, perKg: 300 },
    "lagos-island": { label: "Lagos Island / Cross-Bridge", base: 3500, perKg: 350 },
    "interstate": { label: "Inter-City (Abuja ⇄ Lagos)", base: 7500, perKg: 1200 },
  };

  const WHATSAPP_NUMBER = "2348007943837";

  function formatNaira(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function calculateDeliveryEstimate() {
    const routeKey = routeSelect.value;
    const route = ROUTE_RATES[routeKey];
    let weight = parseFloat(weightInput.value);

    // Guard against empty or negative weight values
    if (isNaN(weight) || weight < 0.5) {
      weight = 0.5;
    }

    // First 2kg included in base fare; surcharge applies above 2kg
    const extraWeight = Math.max(0, weight - 2);
    let total = route.base + extraWeight * route.perKg;

    // 35% priority express multiplier
    const isExpress = speedSelect.value === "express";
    if (isExpress) {
      total *= 1.35;
    }

    // Round up to nearest ₦100 for clean Naira pricing
    const finalTotal = Math.ceil(total / 100) * 100;
    const formattedPrice = formatNaira(finalTotal);

    estimatedPriceEl.textContent = formattedPrice;
    rateBreakdownEl.textContent = `${route.label} • ${weight}kg • ${
      isExpress ? "Priority Express" : "Same-Day"
    }`;

    // Dynamically update WhatsApp booking link with quote details
    const bookingMessage = encodeURIComponent(
      `Hello SwiftDrop Logistics! I'd like to book a dispatch:\n` +
        `• Route: ${route.label}\n` +
        `• Weight: ${weight}kg\n` +
        `• Tier: ${isExpress ? "Priority Express" : "Standard Same-Day"}\n` +
        `• Estimated Fee: ${formattedPrice}`
    );
    whatsappBookBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${bookingMessage}`;
  }

  routeSelect.addEventListener("change", calculateDeliveryEstimate);
  weightInput.addEventListener("input", calculateDeliveryEstimate);
  speedSelect.addEventListener("change", calculateDeliveryEstimate);

  // Initialize estimator on page load
  calculateDeliveryEstimate();

  /* =========================================
     3. Contact Form Validation
     ========================================= */
  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");

  const fields = {
    fullName: {
      input: document.getElementById("fullName"),
      error: document.getElementById("nameError"),
      validate: (val) =>
        val.trim().length >= 3 ? "" : "Please enter your full name or business name.",
    },
    phone: {
      input: document.getElementById("phone"),
      error: document.getElementById("phoneError"),
      // Supports Nigerian formats: 0803..., +234803..., 234803...
      validate: (val) => {
        const cleaned = val.replace(/[\s()-]/g, "");
        const ngPhoneRegex = /^(?:\+?234|0)[789][01]\d{8}$/;
        return ngPhoneRegex.test(cleaned)
          ? ""
          : "Enter a valid Nigerian phone number (e.g., 0803 123 4567).";
      },
    },
    city: {
      input: document.getElementById("city"),
      error: document.getElementById("cityError"),
      validate: (val) => (val !== "" ? "" : "Please select either Abuja or Lagos."),
    },
    email: {
      input: document.getElementById("email"),
      error: document.getElementById("emailError"),
      validate: (val) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(val.trim()) ? "" : "Please enter a valid email address.";
      },
    },
    message: {
      input: document.getElementById("message"),
      error: document.getElementById("messageError"),
      validate: (val) =>
        val.trim().length >= 10
          ? ""
          : "Please provide pickup and drop-off details (min. 10 characters).",
    },
  };

  function validateField(fieldKey) {
    const { input, error, validate } = fields[fieldKey];
    const errorMessage = validate(input.value);

    error.textContent = errorMessage;
    input.classList.toggle("invalid", Boolean(errorMessage));
    return !errorMessage;
  }

  // Real-time validation on blur/input
  Object.keys(fields).forEach((key) => {
    fields[key].input.addEventListener("blur", () => validateField(key));
    fields[key].input.addEventListener("input", () => {
      if (fields[key].input.classList.contains("invalid")) {
        validateField(key);
      }
    });
  });

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    formFeedback.className = "form-feedback";
    formFeedback.textContent = "";

    const isFormValid = Object.keys(fields)
      .map((key) => validateField(key))
      .every(Boolean);

    if (!isFormValid) return;

    const clientName = fields.fullName.input.value.trim();
    const selectedCity = fields.city.input.value;

    formFeedback.classList.add("success");
    formFeedback.textContent = `Thank you, ${clientName}! Your dispatch request has been routed to our ${selectedCity} control desk. A coordinator will call you within 10 minutes.`;

    contactForm.reset();
  });

  /* =========================================
     4. Dynamic Footer Year
     ========================================= */
  document.getElementById("currentYear").textContent = new Date().getFullYear();
});
