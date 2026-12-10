import SearchBar from "../components/SearchBar";
import ProfileDropdown from "../components/ProfileDropdown";
import { useContext, useState } from "react";
import { UserContext } from "../contexts/UserContext";
import { LoginPageContext } from "../contexts/LoginPageContext";
import Login from "../components/Login";
import { useNavigate, useLocation } from "react-router-dom";
import { useQuery } from "convex/react";
import { ChevronLeft, Phone, WalletCards } from "lucide-react";
import { franchiseHome } from "../config/franchiseHome";

const compactRupees = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value || 0));


// Support number, upfront in the header (business team ask); it replaces the old
// "Business enquiries" link, which stays in the footer and the "More" cards. Full number from sm up;
// a round tap-to-call button on small phones so it doesn't crowd the login button.
// A franchise can hide it with `showPhoneInNav: false` in its config.
const NavPhone = () => {
  if (franchiseHome.showPhoneInNav === false) return null;
  // The franchise's own number; falls back to the shared BLive NXT support line.
  const phone = franchiseHome.navPhone || franchiseHome.supportPhone;
  if (!phone) return null;
  const href = `tel:${phone.replace(/[^\d+]/g, "")}`;
  return (
    <a
      href={href}
      aria-label={`Call ${phone}`}
      className="flex size-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[#dfdfe3] bg-white text-[#1c1a22] transition-colors hover:border-[var(--accent-tint-48)] hover:bg-[var(--accent-tint-5)] sm:size-auto sm:h-10 sm:px-4"
    >
      <Phone size={16} aria-hidden="true" className="text-[var(--accent)]" />
      <span className="hidden text-[13px] font-bold tabular-nums sm:inline">{phone}</span>
    </a>
  );
};

// Co-branded sites: the franchise logo closes the header row, after the account controls.
const PartnerMark = () => {
  if (franchiseHome.brandMode !== "cobrand" || !franchiseHome.franchiseLogo) return null;
  return (
    <img
      src={franchiseHome.franchiseLogo}
      alt={franchiseHome.franchiseName}
      className="ml-1 h-[14px] w-auto shrink-0 sm:h-[17px] md:h-[20px]"
    />
  );
};

const Navbar = ({ onSearchPage, expanded, onSearchTrigger, contained = false, singleHub = false }) => {
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  const {
    token,
    userData,
    unseenNotificationsCount,
    markAllNotificationsAsSeen,
  } = useContext(UserContext);
  const { showLoginPage, setShowLoginPage } = useContext(LoginPageContext);

  const navigate = useNavigate();
  const location = useLocation();
  const isBusinessWebsite = location.pathname.startsWith("/business");
  const wallet = useQuery(
    "b2c/wallet:summary",
    token && !isBusinessWebsite ? {} : "skip"
  );

  return (
    <>
      {showLoginPage && !isBusinessWebsite && <Login />}
      <nav
        className={`fixed top-0 z-[45] flex w-full flex-col items-center justify-center py-[10px] ${contained ? "px-[clamp(16px,5vw,80px)]" : "px-[clamp(20px,4vw,64px)]"} ${
          expanded ? (onSearchPage ? "bg-white md:shadow-[0_4px_14px_rgba(0,0,0,0.06)]" : "bg-white header-shadow") : "h-[72px] bg-white/95"
        }`}
      >
        <div
          className={`min-h-[48px] w-full items-center ${contained ? "mx-auto max-w-[1180px]" : "self-start"} ${
            onSearchPage
              ? "grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-[12px] md:grid-cols-[auto_minmax(280px,700px)_auto] md:gap-x-[24px]"
              : "flex justify-between"
          }`}
        >
          {/* BLive NXT mark; single-brand sites add the city wordmark over the franchise name.
              Co-branded sites show the franchise logo at the end of the row instead (PartnerMark). */}
          <button
            type="button"
            onClick={() => navigate(isBusinessWebsite ? "/business" : "/home")}
            aria-label={isBusinessWebsite ? "b:live NXT home" : franchiseHome.brandMode === "cobrand" ? `${franchiseHome.brand} and ${franchiseHome.franchiseName} ${franchiseHome.city} home` : `b:live NXT ${franchiseHome.city} home`}
            className={`flex shrink-0 items-center gap-[10px] md:gap-[14px] ${
              onSearchPage ? "col-start-1 row-start-1 max-md:hidden" : ""
            }`}
          >
            <img
              className={contained ? "h-[38px] w-auto sm:h-[44px] md:h-[50px]" : "h-[34px] w-auto sm:h-[40px] md:h-[50px]"}
              src="/images/BliveNxtLogo.svg"
              alt=""
            />
            {isBusinessWebsite || franchiseHome.brandMode === "cobrand" ? null : (
              <>
                <span aria-hidden="true" className="h-[30px] w-px bg-[#e2d3ce] md:h-[38px]" />
                <span className="flex flex-col items-start leading-none">
                  <span className="font-display text-[24px] leading-[0.85] tracking-[0.06em] text-[var(--accent)] md:text-[30px]">
                    {franchiseHome.city}
                  </span>
                  {franchiseHome.franchiseLogo ? (
                    // Endorsed lockup: "by <franchise logo>" under the city, on every screen size.
                    <span className="mt-[5px] flex items-center gap-[5px] text-[9.5px] font-semibold uppercase leading-none tracking-[0.18em] text-[#7a727d]">
                      by
                      <img src={franchiseHome.franchiseLogo} alt={franchiseHome.franchiseName} className="h-[11px] w-auto md:h-[13px]" />
                    </span>
                  ) : (
                    <span className="mt-[5px] hidden text-[9.5px] font-semibold uppercase leading-none tracking-[0.18em] text-[#7a727d] sm:block">
                      {franchiseHome.franchiseName}
                    </span>
                  )}
                </span>
              </>
            )}
          </button>
          {onSearchPage && (
            // Phones: the logo is hidden on results, so a back button leads the row.
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/home"))}
              aria-label="Back"
              className="col-start-1 row-start-1 flex size-[44px] items-center justify-center rounded-full border border-[#dddddd] bg-white text-[#191919] md:hidden"
            >
              <ChevronLeft className="size-[22px]" aria-hidden="true" />
            </button>
          )}
          {onSearchPage && (
            <div className="col-span-2 col-start-2 row-start-1 flex w-full justify-self-center md:col-span-1 md:col-start-2 md:mt-0">
              <SearchBar onSearchPage={true} onSearchTrigger={onSearchTrigger} singleHub={singleHub} />
            </div>
          )}
          {isBusinessWebsite ? (
            <div className={`flex items-center gap-2 ${onSearchPage ? "col-start-3 row-start-1 justify-self-end max-md:hidden" : ""}`}>
              <button
                type="button"
                onClick={() => navigate("/home")}
                className="flex h-10 items-center justify-center rounded-full px-3 text-[12px] font-bold text-[#3f3a42] transition-colors hover:bg-[#f7f7f7] sm:px-4 sm:text-[13px]"
              >
                <span className="sm:hidden">Personal</span>
                <span className="hidden sm:inline">Personal rentals</span>
              </button>
              <button
                type="button"
                onClick={() => navigate("/business/access")}
                className="flex h-10 items-center justify-center rounded-full bg-[var(--accent)] px-4 text-[12px] font-bold text-white transition-colors hover:bg-[var(--accent-hover)] sm:px-5 sm:text-[13px]"
              >
                Business login
              </button>
            </div>
          ) : token ? (
            <div className={`flex items-center gap-x-1.5 md:gap-x-3 ${onSearchPage ? "col-start-3 row-start-1 justify-self-end max-md:hidden" : ""}`}>
              <NavPhone />
              {wallet?.showInHeader && (
                <button
                  type="button"
                  onClick={() => navigate("/wallet")}
                  aria-label={`Wallet balance ${compactRupees(wallet.availableBalance)}`}
                  className={`flex min-h-10 items-center gap-2 rounded-full border px-3 text-sm font-bold transition-colors ${
                    location.pathname === "/wallet"
                      ? "border-[var(--accent-tint-35)] bg-[var(--accent-tint-9)] text-[var(--accent-hover)]"
                      : "border-[#dfdfe3] bg-white text-[#303035] hover:border-[var(--accent-tint-48)] hover:bg-[var(--accent-tint-5)]"
                  }`}
                >
                  <WalletCards size={18} aria-hidden="true" />
                  <span>{compactRupees(wallet.availableBalance)}</span>
                </button>
              )}
              <div className="flex items-center gap-x-[2px] md:gap-x-[8px]">
                <button
                  type="button"
                  onClick={() => navigate("/help-center")}
                  aria-label="Help"
                  className={`hidden min-h-10 min-w-10 cursor-pointer items-center gap-x-[7px] rounded-full p-[9px] transition-all duration-300 lg:flex ${
                    location.pathname === "/help-center"
                      ? "bg-[#f2f2f2]"
                      : "hover:bg-[#f7f7f7]"
                  }`}
                >
                  <img
                    className="w-[20px] h-[20px]"
                    src="/images/Help-Black.png"
                    alt="Help Icon"
                  />
                  <p
                    className="hidden text-[13px] font-bold text-black md:block"
                  >
                    Help
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/my-bookings")}
                  aria-label="My Bookings"
                  className={`hidden min-h-10 min-w-10 cursor-pointer items-center gap-x-[7px] rounded-full p-[9px] transition-all duration-300 sm:flex ${
                    location.pathname === "/my-bookings"
                      ? "bg-[#f2f2f2]"
                      : "hover:bg-[#f7f7f7]"
                  }`}
                >
                  <img
                    className="w-[20px] h-[20px]"
                    src="/images/Trip-Black.png"
                    alt="Help Icon"
                  />
                  <p
                    className="hidden text-[13px] font-bold text-black md:block"
                  >
                    My Bookings
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    console.log(
                      "🔍 Notifications button clicked, unseen count:",
                      unseenNotificationsCount
                    );
                    // Mark all notifications as seen when clicked
                    if (unseenNotificationsCount > 0) {
                      console.log("🔍 Calling markAllNotificationsAsSeen...");
                      markAllNotificationsAsSeen();
                    } else {
                      console.log(
                        "🔍 No unseen notifications, skipping mark as seen"
                      );
                    }
                    navigate("/notifications");
                  }}
                  aria-label="Notifications"
                  className={`flex min-h-10 min-w-10 cursor-pointer items-center gap-x-[7px] rounded-full p-[9px] transition-all duration-300 ${
                    location.pathname === "/notifications"
                      ? "bg-[#f2f2f2]"
                      : "hover:bg-[#f7f7f7]"
                  }`}
                >
                  <div className="relative">
                    <img
                      className="w-[20px] h-[20px]"
                      src="/images/Notifications-Black.png"
                      alt="Help Icon"
                    />
                    {unseenNotificationsCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {unseenNotificationsCount > 99
                          ? "99+"
                          : unseenNotificationsCount}
                      </span>
                    )}
                  </div>
                  <p
                    className="hidden text-[13px] font-bold text-black md:block"
                  >
                    Notifications
                  </p>
                </button>
              </div>
              <div
                id="profile-button"
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setShowProfileDropdown(!showProfileDropdown);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label="Open account menu"
                aria-expanded={showProfileDropdown}
                className="relative flex h-[42px] w-[70px] cursor-pointer items-center gap-x-[8px] rounded-full border border-[#d8d8d8] bg-white px-[8px] py-[5px] md:w-[84px] md:gap-x-[10px] md:px-[10px]"
              >
                <img
                  src="/images/Menu-Black.png"
                  alt="Menu"
                />
                <div className="min-h-[30px] min-w-[30px] overflow-hidden rounded-full border-2 border-white">
                  <img
                    className="w-full h-full object-cover"
                    src={userData?.profileUrl || userData?.profileImage || "/images/placeholder.jpeg"}
                    alt="User Image"
                  />
                </div>
                <ProfileDropdown
                  userData={userData}
                  setShowProfileDropdown={setShowProfileDropdown}
                  showProfileDropdown={showProfileDropdown}
                />
              </div>
              <PartnerMark />
            </div>
          ) : (
            <div className={`flex items-center gap-2 ${onSearchPage ? "col-start-3 row-start-1 justify-self-end max-md:hidden" : ""}`}>
              <NavPhone />
              <button
                onClick={() => setShowLoginPage(true)}
                className="flex h-[40px] cursor-pointer items-center justify-center rounded-full bg-[var(--accent)] px-[24px] py-[8px] text-[13px] font-bold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                Login or Signup
              </button>
              <PartnerMark />
            </div>
          )}
        </div>
        {!onSearchPage &&
          expanded && (
            <div className="mt-[6px] flex h-[46px] w-full items-center border-t border-[#ededed]">
              <button
                onClick={() => navigate(-1)}
                className="cursor-pointer flex items-center gap-x-[10px]"
              >
                <img
                  className="w-[24px] h-[24px]"
                  src="/images/Chevron-Left.png"
                  alt="Left Back Icon"
                />
                <p className="font-medium text-[#222222]">Back</p>
              </button>
            </div>
          )}
      </nav>
    </>
  );
};

export default Navbar;
