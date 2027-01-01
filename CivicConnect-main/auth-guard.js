// Run immediately in <head> before the page body renders
const activeUser = CivicStore.requireAuth();

if (!activeUser) {
    document.documentElement.style.visibility = "hidden";
} else {
    document.addEventListener("DOMContentLoaded", () => {
        const profileName = document.querySelector(".profile strong");
        const profileRole = document.querySelector(".profile small");
        const avatarEl = document.querySelector(".avatar");

        if (profileName) profileName.textContent = activeUser.name;
        if (profileRole) {
            profileRole.textContent = activeUser.role === "authority" ? "Authority" : "Citizen";
        }
        if (avatarEl) avatarEl.textContent = activeUser.name.charAt(0).toUpperCase();

        document.getElementById("logoutBtn")?.addEventListener("click", (e) => {
            e.preventDefault();
            CivicStore.logoutUser();
        });
    });
}