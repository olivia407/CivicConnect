const CivicValidate = (() => {
    const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
    const TIME_PART_REGEX = /^(\d{1,2})(?::([0-5]\d))?\s*(am|pm)?$/i;
    const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
    const ALLOWED_IMAGE_EXT = /\.(jpe?g|png|webp)$/i;

    function getAnchor(input) {
        return input.closest(".password-wrap, .file-highlight-box, .upload-dropzone") || input;
    }

    function getErrorEl(input) {
        const errId = `err-${input.id}`;
        let el = document.getElementById(errId);
        if (!el) {
            el = document.createElement("small");
            el.id = errId;
            el.className = "field-error";
            el.setAttribute("role", "alert");
            getAnchor(input).insertAdjacentElement("afterend", el);
        }
        return el;
    }

    function setError(input, message) {
        const wrapper = input.closest(".file-highlight-box, .upload-dropzone");
        if (wrapper) {
            wrapper.classList.add("is-invalid");
            wrapper.classList.remove("has-file");
        } else {
            input.classList.add("input-invalid");
            input.classList.remove("input-valid");
        }
        input.setAttribute("aria-invalid", "true");

        const errEl = getErrorEl(input);
        errEl.textContent = message;
        errEl.classList.add("show");
        input.setAttribute("aria-describedby", errEl.id);
    }

    function clearError(input, markValid = false) {
        const wrapper = input.closest(".file-highlight-box, .upload-dropzone");
        if (wrapper) {
            wrapper.classList.remove("is-invalid");
        } else {
            input.classList.remove("input-invalid");
            input.classList.toggle("input-valid", markValid);
        }
        input.removeAttribute("aria-invalid");

        const errEl = document.getElementById(`err-${input.id}`);
        if (errEl) {
            errEl.textContent = "";
            errEl.classList.remove("show");
        }
    }

    function clearAll(form) {
        form.querySelectorAll("input, select, textarea").forEach(el => clearError(el, false));
    }

    function setSummary(el, message) {
        if (!el) return;
        el.textContent = message || "";
        el.classList.toggle("show", Boolean(message));
    }

    function letterCount(val) {
        const matches = val.match(/[A-Za-z]/g);
        return matches ? matches.length : 0;
    }

    // Person name: no numbers, no special symbols, starts with a letter
    function personName(val) {
        const v = String(val || "").trim();
        if (!v) return "Full name is required.";
        if (/\d/.test(v)) return "Name cannot contain numbers.";
        if (/[^A-Za-z\s.'-]/.test(v)) {
            return "Name can only contain letters, spaces, dots, apostrophes, or hyphens.";
        }
        if (!/^[A-Za-z]/.test(v)) return "Name must start with a letter.";
        if (v.length < 2) return "Name must be at least 2 characters.";
        if (v.length > 60) return "Name must be 60 characters or fewer.";
        return "";
    }

    // Email format validation
    function email(val) {
        const v = String(val || "").trim();
        if (!v) return "Email address is required.";
        if (/\s/.test(v)) return "Email address cannot contain spaces.";
        if (v.includes("..")) return "Email address cannot contain consecutive dots.";
        if (!EMAIL_REGEX.test(v)) {
            return "Enter a valid email address (e.g., name@example.com).";
        }
        return "";
    }

    // Password: minimum 8 chars; strong mode adds upper/lower/digit/symbol
    function password(val, { strong = false } = {}) {
        const v = String(val || "");
        if (!v) return "Password is required.";
        if (/\s/.test(v)) return "Password cannot contain spaces.";
        if (v.length < 8) return "Password must be at least 8 characters.";
        if (v.length > 64) return "Password must be 64 characters or fewer.";
        if (strong) {
            if (!/[A-Z]/.test(v)) return "Include at least one uppercase letter (A–Z).";
            if (!/[a-z]/.test(v)) return "Include at least one lowercase letter (a–z).";
            if (!/\d/.test(v)) return "Include at least one number (0–9).";
            if (!/[^A-Za-z0-9]/.test(v)) {
                return "Include at least one special character (e.g., @, #, !, $).";
            }
        }
        return "";
    }

    function confirmPassword(passVal, confirmVal) {
        const c = String(confirmVal || "");
        if (!c) return "Please confirm your password.";
        if (c !== String(passVal || "")) return "Passwords do not match.";
        return "";
    }

    // Ready for any mobile number field (10 digits starting with 6–9)
    function phone(val, { required = false } = {}) {
        const v = String(val || "").trim();
        if (!v) return required ? "Mobile number is required." : "";
        if (!INDIAN_PHONE_REGEX.test(v)) {
            return "Enter a valid 10-digit mobile number starting with 6–9.";
        }
        return "";
    }

    function text(val, { label, required = true, min = 0, max = 500, minLetters = 0 }) {
        const v = String(val || "").trim();
        if (!v) return required ? `${label} is required.` : "";
        if (v.length < min) return `${label} must be at least ${min} characters.`;
        if (v.length > max) return `${label} must be ${max} characters or fewer.`;
        if (v.length >= 3 && /^(.)\1+$/.test(v)) {
            return `${label} cannot be the same character repeated.`;
        }
        if (minLetters > 0) {
            const count = letterCount(v);
            if (count === 0) return `${label} cannot be only numbers or symbols.`;
            if (count < minLetters) return `${label} must include meaningful text.`;
        }
        return "";
    }

    function choice(val, allowedList, label) {
        if (!allowedList.includes(val)) return `Please select a valid ${label.toLowerCase()}.`;
        return "";
    }

    function isValidTimePart(part) {
        const match = part.trim().match(TIME_PART_REGEX);
        if (!match) return false;
        const hour = Number(match[1]);
        const meridiem = match[3];
        if (meridiem) return hour >= 1 && hour <= 12;
        return hour >= 0 && hour <= 23;
    }

    function openingHours(val) {
        const v = String(val || "").trim();
        if (!v) return "";
        if (/^(open\s+(all\s+day|24\s*hours?)|24\s*hours?|24\s*\/\s*7)$/i.test(v)) return "";

        const parts = v.split(/\s*(?:-|–|—|\bto\b)\s*/i);
        if (parts.length !== 2 || !isValidTimePart(parts[0]) || !isValidTimePart(parts[1])) {
            return "Use a valid range like '6:00 AM - 9:00 PM', '09:00 - 18:00', or 'Open All Day'.";
        }
        return "";
    }

    function imageFile(file, maxMB = 2) {
        if (!file) return "";
        const validType =
            ALLOWED_IMAGE_TYPES.includes(file.type) ||
            (!file.type && ALLOWED_IMAGE_EXT.test(file.name));
        if (!validType) return "Only JPG, PNG, or WebP images are allowed.";
        if (file.size === 0) return "The selected file appears to be empty.";
        if (file.size > maxMB * 1024 * 1024) return `Image must be ${maxMB} MB or smaller.`;
        return "";
    }

    function runField(rule) {
        if (rule.active && !rule.active()) {
            clearError(rule.input, false);
            return true;
        }
        const msg = rule.check();
        if (msg) {
            setError(rule.input, msg);
            return false;
        }
        const hasValue = rule.input.type === "file"
            ? rule.input.files.length > 0
            : String(rule.input.value || "").trim().length > 0;
        clearError(rule.input, hasValue && rule.input.type !== "file");
        return true;
    }

    function validateAll(rules) {
        let firstInvalid = null;
        let allValid = true;
        rules.forEach(rule => {
            if (!runField(rule)) {
                allValid = false;
                if (!firstInvalid) firstInvalid = rule.input;
            }
        });
        if (firstInvalid) {
            firstInvalid.focus({ preventScroll: true });
            firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return allValid;
    }

    function bindLive(rules) {
        rules.forEach(rule => {
            const eventName =
                rule.input.tagName === "SELECT" || rule.input.type === "file" ? "change" : "blur";
            rule.input.addEventListener(eventName, () => runField(rule));

            if (rule.input.tagName !== "SELECT" && rule.input.type !== "file") {
                rule.input.addEventListener("input", () => {
                    if (rule.input.classList.contains("input-invalid")) {
                        runField(rule);
                    }
                });
            }
        });
    }

    return {
        setError,
        clearError,
        clearAll,
        setSummary,
        personName,
        email,
        password,
        confirmPassword,
        phone,
        text,
        choice,
        openingHours,
        imageFile,
        runField,
        validateAll,
        bindLive
    };
})();