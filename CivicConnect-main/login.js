document.addEventListener("DOMContentLoaded", () => {
    let currentRole = "citizen";
    let authMode = "login";

    const form = document.getElementById("authForm");
    const roleTabs = document.querySelectorAll(".role-tab");
    const registerFields = document.getElementById("registerFields");
    const confirmPasswordGroup = document.getElementById("confirmPasswordGroup");
    const fullNameInput = document.getElementById("fullName");
    const neighbourhoodSelect = document.getElementById("neighbourhood");
    const authEmail = document.getElementById("authEmail");
    const authPassword = document.getElementById("authPassword");
    const confirmPasswordInput = document.getElementById("confirmPassword");
    const authTitle = document.getElementById("authTitle");
    const authSubtitle = document.getElementById("authSubtitle");
    const emailLabel = document.getElementById("emailLabel");
    const authSubmitBtn = document.getElementById("authSubmitBtn");
    const authSwitchRow = document.getElementById("authSwitchRow");
    const authError = document.getElementById("authError");

    const ALLOWED_WARDS = [
        "Sant Tukaram Nagar",
        "Pimpri Colony",
        "Pimpri Market",
        "Nigdi Pradhikaran",
        "Akurdi"
    ];

    const isCitizenRegister = () => currentRole === "citizen" && authMode === "register";

    const confirmRule = {
        input: confirmPasswordInput,
        active: isCitizenRegister,
        check: () => CivicValidate.confirmPassword(authPassword.value, confirmPasswordInput.value)
    };

    const rules = [
        {
            input: fullNameInput,
            active: isCitizenRegister,
            check: () => CivicValidate.personName(fullNameInput.value)
        },
        {
            input: neighbourhoodSelect,
            active: isCitizenRegister,
            check: () => CivicValidate.choice(neighbourhoodSelect.value, ALLOWED_WARDS, "neighbourhood")
        },
        {
            input: authEmail,
            check: () => {
                const msg = CivicValidate.email(authEmail.value);
                if (msg) return msg;
                if (isCitizenRegister() && CivicStore.emailExists(authEmail.value)) {
                    return "This email is already registered. Switch to Sign In instead.";
                }
                return "";
            }
        },
        {
            input: authPassword,
            check: () => CivicValidate.password(authPassword.value, { strong: isCitizenRegister() })
        },
        confirmRule
    ];

    CivicValidate.bindLive(rules);

    // Re-check Confirm Password live if user changes Password afterward
    authPassword.addEventListener("input", () => {
        if (isCitizenRegister() && confirmPasswordInput.value) {
            CivicValidate.runField(confirmRule);
        }
    });

    function updateUI() {
        CivicValidate.clearAll(form);
        CivicValidate.setSummary(authError, "");
        confirmPasswordInput.value = "";

        if (currentRole === "authority") {
            authMode = "login";
            registerFields.style.display = "none";
            confirmPasswordGroup.style.display = "none";
            authSwitchRow.style.display = "none";
            authTitle.textContent = "Authority Portal";
            authSubtitle.textContent = "Sign in with official PCMC credentials to manage civic reports.";
            emailLabel.textContent = "Official Email / Department ID";
            authEmail.placeholder = "admin@pcmc.gov.in";
            authPassword.placeholder = "Minimum 8 characters";
            authSubmitBtn.textContent = "Enter Authority Dashboard →";
        } else {
            authSwitchRow.style.display = "block";
            emailLabel.textContent = "Email Address";
            authEmail.placeholder = "trisha@example.com";

            if (authMode === "register") {
                registerFields.style.display = "block";
                confirmPasswordGroup.style.display = "block";
                authTitle.textContent = "Create Citizen Account";
                authSubtitle.textContent = "Join your neighbours in improving Pimpri-Chinchwad.";
                authPassword.placeholder = "8+ chars (A-Z, a-z, 0-9, symbol)";
                authSubmitBtn.textContent = "Create Account & Continue →";
                authSwitchRow.innerHTML = `Already have an account? <a href="#" id="toggleModeLink">Sign in</a>`;
            } else {
                registerFields.style.display = "none";
                confirmPasswordGroup.style.display = "none";
                authTitle.textContent = "Welcome back";
                authSubtitle.textContent = "Sign in to report issues and track your neighbourhood updates.";
                authPassword.placeholder = "Minimum 8 characters";
                authSubmitBtn.textContent = "Sign In as Citizen →";
                authSwitchRow.innerHTML = `New to CivicConnect? <a href="#" id="toggleModeLink">Create a citizen account</a>`;
            }

            document.getElementById("toggleModeLink")?.addEventListener("click", (e) => {
                e.preventDefault();
                authMode = authMode === "login" ? "register" : "login";
                updateUI();
            });
        }
    }

    roleTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            roleTabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            currentRole = tab.dataset.role;
            updateUI();
        });
    });

    document.getElementById("togglePass").addEventListener("click", () => {
        authPassword.type = authPassword.type === "password" ? "text" : "password";
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        CivicValidate.setSummary(authError, "");

        if (!CivicValidate.validateAll(rules)) {
            CivicValidate.setSummary(authError, "Please fix the highlighted fields before continuing.");
            return;
        }

        const email = authEmail.value.trim();
        const password = authPassword.value;

        if (currentRole === "authority") {
            CivicStore.loginUser({
                name: "PCMC Civic Officer",
                email,
                role: "authority",
                neighbourhood: "Pimpri-Chinchwad Municipal Zone"
            });
            window.location.href = "authority.html";
            return;
        }

        if (authMode === "register") {
            try {
                CivicStore.registerUser({
                    name: fullNameInput.value.trim(),
                    email,
                    password,
                    neighbourhood: neighbourhoodSelect.value
                });
                window.location.href = "index.html";
            } catch (err) {
                CivicValidate.setSummary(authError, err.message);
            }
        } else {
            const user = CivicStore.authenticateCitizen(email, password);
            if (!user) {
                CivicValidate.setSummary(authError, "Invalid email or password. Demo login: trisha@civicconnect.in / Trisha@123");
                return;
            }
            window.location.href = "index.html";
        }
    });

    document.getElementById("demoCitizenBtn").addEventListener("click", () => {
        CivicStore.loginUser({
            name: "Trisha",
            email: "trisha@civicconnect.in",
            role: "citizen",
            neighbourhood: "Sant Tukaram Nagar, Pimpri"
        });
        window.location.href = "index.html";
    });

    document.getElementById("demoAdminBtn").addEventListener("click", () => {
        CivicStore.loginUser({
            name: "PCMC Civic Officer",
            email: "admin@pcmc.gov.in",
            role: "authority",
            neighbourhood: "Pimpri-Chinchwad Municipal Zone"
        });
        window.location.href = "authority.html";
    });

    updateUI();
});