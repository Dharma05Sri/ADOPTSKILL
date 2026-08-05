/* ============================================================
   ADOPT SKILL
   SCRIPT.JS — PART 1
   CORE APPLICATION ARCHITECTURE
   ============================================================ */

"use strict";

/* ============================================================
   1. APPLICATION CONFIGURATION
   ============================================================ */

const APP_CONFIG = Object.freeze({
    name: "ADOPT SKILL",
    version: "1.0.0",

    storage: {
        theme: "adopt_skill_theme",
        courses: "adopt_skill_courses",
        progress: "adopt_skill_progress",
        profile: "adopt_skill_profile",
        notifications: "adopt_skill_notifications",
        settings: "adopt_skill_settings"
    },

    animation: {
        fast: 150,
        normal: 250,
        slow: 400
    },

    selectors: {
        body: "body",
        sidebar: ".sidebar",
        sidebarOverlay: ".sidebar-overlay",
        mobileMenuButton: ".mobile-menu-btn",
        aiWidget: "#aiTutorWidget",
        aiButton: ".ai-tutor-button",
        aiWindow: ".ai-chat-window",
        profileDropdown: ".profile-dropdown",
        profileTrigger: ".profile-trigger",
        notificationButton: ".notification-button",
        notificationPanel: ".notification-panel",
        searchContainer: ".search-container",
        searchInput: ".search-input",
        courseCard: ".course-card",
        courseFilter: ".course-filter-bar",
        modal: ".modal"
    }
});


/* ============================================================
   2. APPLICATION STATE
   ============================================================ */

const AppState = {
    initialized: false,

    currentPage: "dashboard",

    sidebarOpen: false,

    aiTutorOpen: false,

    notificationPanelOpen: false,

    profileDropdownOpen: false,

    activeCourseFilter: "all",

    searchQuery: "",

    selectedCourse: null,

    selectedModal: null,

    isLoading: false,

    courses: [],

    progress: {},

    notifications: [],

    profile: {
        name: "Student",
        email: "",
        avatar: ""
    },

    settings: {
        reducedMotion: false,
        notifications: true,
        sound: false
    }
});


/* ============================================================
   3. DOM CACHE
   ============================================================ */

const DOM = {
    body: null,
    sidebar: null,
    sidebarOverlay: null,
    mobileMenuButton: null,

    aiWidget: null,
    aiButton: null,
    aiWindow: null,

    profileDropdown: null,
    profileTrigger: null,

    notificationButton: null,
    notificationPanel: null,

    searchContainer: null,
    searchInput: null,

    courseCards: [],
    courseFilter: null,

    modals: []
};


/* ============================================================
   4. DOM QUERY HELPERS
   ============================================================ */

const $ = (selector, parent = document) => {
    if (!selector) {
        return null;
    }

    return parent.querySelector(selector);
};


const $$ = (selector, parent = document) => {
    if (!selector) {
        return [];
    }

    return Array.from(
        parent.querySelectorAll(selector)
    );
};


const getElement = (selector) => {
    return $(selector);
};


const getElements = (selector) => {
    return $$(selector);
};


/* ============================================================
   5. SAFE CLASS HELPERS
   ============================================================ */

const addClass = (element, className) => {
    if (!element || !className) {
        return;
    }

    element.classList.add(className);
};


const removeClass = (element, className) => {
    if (!element || !className) {
        return;
    }

    element.classList.remove(className);
};


const toggleClass = (
    element,
    className,
    force
) => {
    if (!element || !className) {
        return false;
    }

    return element.classList.toggle(
        className,
        force
    );
};


const hasClass = (
    element,
    className
) => {
    if (!element || !className) {
        return false;
    }

    return element.classList.contains(
        className
    );
};


/* ============================================================
   6. SAFE ATTRIBUTE HELPERS
   ============================================================ */

const getAttribute = (
    element,
    attribute
) => {
    if (!element || !attribute) {
        return null;
    }

    return element.getAttribute(
        attribute
    );
};


const setAttribute = (
    element,
    attribute,
    value
) => {
    if (!element || !attribute) {
        return;
    }

    element.setAttribute(
        attribute,
        value
    );
};


const removeAttribute = (
    element,
    attribute
) => {
    if (!element || !attribute) {
        return;
    }

    element.removeAttribute(
        attribute
    );
};


/* ============================================================
   7. SAFE TEXT HELPERS
   ============================================================ */

const setText = (
    element,
    value
) => {
    if (!element) {
        return;
    }

    element.textContent =
        value ?? "";
};


const getText = (element) => {
    if (!element) {
        return "";
    }

    return element.textContent.trim();
};


/* ============================================================
   8. STORAGE SERVICE
   ============================================================ */

const StorageService = {

    isAvailable() {
        try {
            const testKey =
                "__adopt_skill_storage_test__";

            localStorage.setItem(
                testKey,
                "1"
            );

            localStorage.removeItem(
                testKey
            );

            return true;

        } catch (error) {

            console.warn(
                "Local storage unavailable.",
                error
            );

            return false;
        }
    },


    get(key, fallback = null) {

        if (!this.isAvailable()) {
            return fallback;
        }

        try {

            const raw =
                localStorage.getItem(key);

            if (raw === null) {
                return fallback;
            }

            return JSON.parse(raw);

        } catch (error) {

            console.warn(
                `Unable to read storage key: ${key}`,
                error
            );

            return fallback;
        }
    },


    set(key, value) {

        if (!this.isAvailable()) {
            return false;
        }

        try {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );

            return true;

        } catch (error) {

            console.warn(
                `Unable to save storage key: ${key}`,
                error
            );

            return false;
        }
    },


    remove(key) {

        if (!this.isAvailable()) {
            return false;
        }

        try {

            localStorage.removeItem(key);

            return true;

        } catch (error) {

            console.warn(
                `Unable to remove storage key: ${key}`,
                error
            );

            return false;
        }
    },


    clear() {

        if (!this.isAvailable()) {
            return false;
        }

        try {

            localStorage.clear();

            return true;

        } catch (error) {

            console.warn(
                "Unable to clear storage.",
                error
            );

            return false;
        }
    }
};


/* ============================================================
   9. EVENT BUS
   ============================================================ */

const EventBus = {

    events: new Map(),


    on(eventName, callback) {

        if (
            typeof callback !== "function"
        ) {
            return () => {};
        }

        if (
            !this.events.has(eventName)
        ) {
            this.events.set(
                eventName,
                new Set()
            );
        }

        this.events
            .get(eventName)
            .add(callback);


        return () => {
            this.off(
                eventName,
                callback
            );
        };
    },


    off(eventName, callback) {

        const listeners =
            this.events.get(eventName);

        if (!listeners) {
            return;
        }

        listeners.delete(callback);

        if (listeners.size === 0) {
            this.events.delete(eventName);
        }
    },


    emit(eventName, payload = {}) {

        const listeners =
            this.events.get(eventName);

        if (!listeners) {
            return;
        }

        listeners.forEach(
            callback => {

                try {

                    callback(payload);

                } catch (error) {

                    console.error(
                        `Event error: ${eventName}`,
                        error
                    );
                }
            }
        );
    }
};


/* ============================================================
   10. LOGGER
   ============================================================ */

const Logger = {

    info(message, data = null) {

        if (data !== null) {
            console.info(
                `[ADOPT SKILL] ${message}`,
                data
            );

            return;
        }

        console.info(
            `[ADOPT SKILL] ${message}`
        );
    },


    warn(message, data = null) {

        if (data !== null) {
            console.warn(
                `[ADOPT SKILL] ${message}`,
                data
            );

            return;
        }

        console.warn(
            `[ADOPT SKILL] ${message}`
        );
    },


    error(message, error = null) {

        if (error !== null) {
            console.error(
                `[ADOPT SKILL] ${message}`,
                error
            );

            return;
        }

        console.error(
            `[ADOPT SKILL] ${message}`
        );
    }
};


/* ============================================================
   11. DEVICE UTILITIES
   ============================================================ */

const Device = {

    isMobile() {
        return window.matchMedia(
            "(max-width: 767px)"
        ).matches;
    },


    isTablet() {
        return window.matchMedia(
            "(min-width: 768px) and (max-width: 1023px)"
        ).matches;
    },


    isDesktop() {
        return window.matchMedia(
            "(min-width: 1024px)"
        ).matches;
    },


    prefersReducedMotion() {
        return window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
    },


    getViewportWidth() {
        return window.innerWidth;
    },


    getViewportHeight() {
        return window.innerHeight;
    }
};


/* ============================================================
   12. DEBOUNCE UTILITY
   ============================================================ */

const debounce = (
    callback,
    delay = 250
) => {

    let timeoutId = null;

    return (...args) => {

        clearTimeout(timeoutId);

        timeoutId = setTimeout(
            () => {
                callback(...args);
            },
            delay
        );
    };
};


/* ============================================================
   13. THROTTLE UTILITY
   ============================================================ */

const throttle = (
    callback,
    limit = 100
) => {

    let waiting = false;

    return (...args) => {

        if (waiting) {
            return;
        }

        callback(...args);

        waiting = true;

        setTimeout(
            () => {
                waiting = false;
            },
            limit
        );
    };
};


/* ============================================================
   14. UNIQUE ID GENERATOR
   ============================================================ */

const generateId = (
    prefix = "id"
) => {

    const timestamp =
        Date.now().toString(36);

    const random =
        Math.random()
            .toString(36)
            .substring(2, 8);

    return `${prefix}-${timestamp}-${random}`;
};


/* ============================================================
   15. NUMBER UTILITIES
   ============================================================ */

const clamp = (
    value,
    min,
    max
) => {

    return Math.min(
        Math.max(
            value,
            min
        ),
        max
    );
};


const percentage = (
    value,
    total
) => {

    if (
        !Number.isFinite(value) ||
        !Number.isFinite(total) ||
        total === 0
    ) {
        return 0;
    }

    return clamp(
        (value / total) * 100,
        0,
        100
    );
};


/* ============================================================
   16. STRING UTILITIES
   ============================================================ */

const normalizeText = (
    value
) => {

    return String(
        value ?? ""
    )
        .trim()
        .toLowerCase();
};


const capitalize = (
    value
) => {

    const text =
        String(value ?? "");

    if (!text) {
        return "";
    }

    return (
        text.charAt(0).toUpperCase() +
        text.slice(1)
    );
};


/* ============================================================
   17. INITIAL DOM CACHE
   ============================================================ */

const cacheDOM = () => {

    DOM.body =
        getElement(
            APP_CONFIG.selectors.body
        );

    DOM.sidebar =
        getElement(
            APP_CONFIG.selectors.sidebar
        );

    DOM.sidebarOverlay =
        getElement(
            APP_CONFIG.selectors.sidebarOverlay
        );

    DOM.mobileMenuButton =
        getElement(
            APP_CONFIG.selectors.mobileMenuButton
        );

    DOM.aiWidget =
        getElement(
            APP_CONFIG.selectors.aiWidget
        );

    DOM.aiButton =
        getElement(
            APP_CONFIG.selectors.aiButton
        );

    DOM.aiWindow =
        getElement(
            APP_CONFIG.selectors.aiWindow
        );

    DOM.profileDropdown =
        getElement(
            APP_CONFIG.selectors.profileDropdown
        );

    DOM.profileTrigger =
        getElement(
            APP_CONFIG.selectors.profileTrigger
        );

    DOM.notificationButton =
        getElement(
            APP_CONFIG.selectors.notificationButton
        );

    DOM.notificationPanel =
        getElement(
            APP_CONFIG.selectors.notificationPanel
        );

    DOM.searchContainer =
        getElement(
            APP_CONFIG.selectors.searchContainer
        );

    DOM.searchInput =
        getElement(
            APP_CONFIG.selectors.searchInput
        );

    DOM.courseCards =
        getElements(
            APP_CONFIG.selectors.courseCard
        );

    DOM.courseFilter =
        getElement(
            APP_CONFIG.selectors.courseFilter
        );

    DOM.modals =
        getElements(
            APP_CONFIG.selectors.modal
        );

    AppState.courses =
        DOM.courseCards.map(
            (card, index) => {

                return {
                    id:
                        getAttribute(
                            card,
                            "data-course-id"
                        ) ||
                        `course-${index + 1}`,

                    category:
                        normalizeText(
                            getAttribute(
                                card,
                                "data-category"
                            ) ||
                            "general"
                        ),

                    element:
                        card
                };
            }
        );

    Logger.info(
        `Cached ${DOM.courseCards.length} course cards.`
    );
};


/* ============================================================
   18. RESTORE APPLICATION STATE
   ============================================================ */

const restoreApplicationState = () => {

    const savedProgress =
        StorageService.get(
            APP_CONFIG.storage.progress,
            {}
        );

    const savedProfile =
        StorageService.get(
            APP_CONFIG.storage.profile,
            null
        );

    const savedSettings =
        StorageService.get(
            APP_CONFIG.storage.settings,
            null
        );

    const savedNotifications =
        StorageService.get(
            APP_CONFIG.storage.notifications,
            []
        );


    if (
        savedProgress &&
        typeof savedProgress === "object"
    ) {
        AppState.progress =
            savedProgress;
    }


    if (
        savedProfile &&
        typeof savedProfile === "object"
    ) {
        AppState.profile = {
            ...AppState.profile,
            ...savedProfile
        };
    }


    if (
        savedSettings &&
        typeof savedSettings === "object"
    ) {
        AppState.settings = {
            ...AppState.settings,
            ...savedSettings
        };
    }


    if (Array.isArray(savedNotifications)) {
        AppState.notifications =
            savedNotifications;
    }


    AppState.settings.reducedMotion =
        Device.prefersReducedMotion();

    Logger.info(
        "Application state restored."
    );
};


/* ============================================================
   19. SAVE APPLICATION STATE
   ============================================================ */

const saveApplicationState = () => {

    StorageService.set(
        APP_CONFIG.storage.progress,
        AppState.progress
    );

    StorageService.set(
        APP_CONFIG.storage.profile,
        AppState.profile
    );

    StorageService.set(
        APP_CONFIG.storage.settings,
        AppState.settings
    );

    StorageService.set(
        APP_CONFIG.storage.notifications,
        AppState.notifications
    );
};


/* ============================================================
   20. PAGE VISIBILITY HANDLER
   ============================================================ */

const initializeVisibilityHandling = () => {

    document.addEventListener(
        "visibilitychange",
        () => {

            if (
                document.hidden
            ) {

                EventBus.emit(
                    "app:hidden"
                );

            } else {

                EventBus.emit(
                    "app:visible"
                );
            }
        }
    );
};


/* ============================================================
   21. GLOBAL RESIZE HANDLER
   ============================================================ */

const initializeResizeHandling = () => {

    const handleResize =
        debounce(
            () => {

                EventBus.emit(
                    "viewport:resize",
                    {
                        width:
                            Device.getViewportWidth(),

                        height:
                            Device.getViewportHeight(),

                        mobile:
                            Device.isMobile(),

                        tablet:
                            Device.isTablet(),

                        desktop:
                            Device.isDesktop()
                    }
                );

            },
            150
        );


    window.addEventListener(
        "resize",
        handleResize
    );
};


/* ============================================================
   22. GLOBAL ERROR HANDLING
   ============================================================ */

const initializeErrorHandling = () => {

    window.addEventListener(
        "error",
        event => {

            Logger.error(
                "Runtime error detected.",
                event.error
            );

            EventBus.emit(
                "application:error",
                {
                    type: "runtime",
                    event
                }
            );
        }
    );


    window.addEventListener(
        "unhandledrejection",
        event => {

            Logger.error(
                "Unhandled promise rejection.",
                event.reason
            );

            EventBus.emit(
                "application:error",
                {
                    type: "promise",
                    reason:
                        event.reason
                }
            );
        }
    );
};


/* ============================================================
   23. APPLICATION STARTUP
   ============================================================ */

const initializeApplication = () => {

    if (
        AppState.initialized
    ) {
        return;
    }


    Logger.info(
        "Initializing ADOPT SKILL..."
    );


    cacheDOM();

    restoreApplicationState();

    initializeVisibilityHandling();

    initializeResizeHandling();

    initializeErrorHandling();


    AppState.initialized =
        true;


    EventBus.emit(
        "app:initialized",
        {
            version:
                APP_CONFIG.version
        }
    );


    Logger.info(
        "ADOPT SKILL initialized successfully."
    );
};


/* ============================================================
   24. DOM READY
   ============================================================ */

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeApplication,
        {
            once: true
        }
    );

} else {

    initializeApplication();
}


/* ============================================================
   END OF PART 1
   ============================================================ */
/* ============================================================
   ADOPT SKILL
   SCRIPT.JS — PART 2
   SIDEBAR, MOBILE NAVIGATION & PAGE NAVIGATION
   ============================================================ */


/* ============================================================
   25. NAVIGATION STATE
   ============================================================ */

const NavigationState = {

    currentSection: "dashboard",

    previousSection: null,

    history: [],

    mobileBreakpoint: 767,

    isMobileMenuOpen: false,

    isTransitioning: false
};


/* ============================================================
   26. NAVIGATION SELECTORS
   ============================================================ */

const NAV_SELECTORS = Object.freeze({

    navigation:
        ".sidebar-nav",

    navigationLink:
        ".sidebar-nav a",

    navigationItem:
        ".sidebar-nav li",

    mobileMenuButton:
        ".mobile-menu-btn",

    sidebar:
        ".sidebar",

    overlay:
        ".sidebar-overlay",

    mainContent:
        ".main-content",

    pageSection:
        "[data-page]",

    pageTitle:
        "[data-page-title]",

    breadcrumb:
        ".breadcrumb",

    closeButton:
        ".sidebar-close",

    backButton:
        "[data-navigation-back]"
});


/* ============================================================
   27. NAVIGATION DOM CACHE
   ============================================================ */

const NavigationDOM = {

    navigation: null,

    links: [],

    items: [],

    sidebar: null,

    overlay: null,

    mobileButton: null,

    closeButton: null,

    mainContent: null,

    pageSections: [],

    pageTitle: null,

    breadcrumb: null,

    backButton: null
};


/* ============================================================
   28. CACHE NAVIGATION DOM
   ============================================================ */

const cacheNavigationDOM = () => {

    NavigationDOM.navigation =
        getElement(
            NAV_SELECTORS.navigation
        );

    NavigationDOM.links =
        getElements(
            NAV_SELECTORS.navigationLink
        );

    NavigationDOM.items =
        getElements(
            NAV_SELECTORS.navigationItem
        );

    NavigationDOM.sidebar =
        getElement(
            NAV_SELECTORS.sidebar
        );

    NavigationDOM.overlay =
        getElement(
            NAV_SELECTORS.overlay
        );

    NavigationDOM.mobileButton =
        getElement(
            NAV_SELECTORS.mobileMenuButton
        );

    NavigationDOM.closeButton =
        getElement(
            NAV_SELECTORS.closeButton
        );

    NavigationDOM.mainContent =
        getElement(
            NAV_SELECTORS.mainContent
        );

    NavigationDOM.pageSections =
        getElements(
            NAV_SELECTORS.pageSection
        );

    NavigationDOM.pageTitle =
        getElement(
            NAV_SELECTORS.pageTitle
        );

    NavigationDOM.breadcrumb =
        getElement(
            NAV_SELECTORS.breadcrumb
        );

    NavigationDOM.backButton =
        getElement(
            NAV_SELECTORS.backButton
        );
};


/* ============================================================
   29. GET NAVIGATION TARGET
   ============================================================ */

const getNavigationTarget = (
    link
) => {

    if (!link) {
        return null;
    }

    const dataPage =
        getAttribute(
            link,
            "data-page"
        );

    if (dataPage) {
        return dataPage;
    }

    const href =
        getAttribute(
            link,
            "href"
        );

    if (!href) {
        return null;
    }

    if (href.startsWith("#")) {
        return href.substring(1);
    }

    return href;
};


/* ============================================================
   30. NORMALIZE NAVIGATION TARGET
   ============================================================ */

const normalizeNavigationTarget = (
    target
) => {

    if (!target) {
        return "dashboard";
    }

    return String(target)
        .replace(/^#/, "")
        .replace(/^\//, "")
        .trim()
        .toLowerCase();
};


/* ============================================================
   31. OPEN MOBILE SIDEBAR
   ============================================================ */

const openMobileSidebar = () => {

    if (!NavigationDOM.sidebar) {
        return;
    }

    NavigationState.isMobileMenuOpen =
        true;

    addClass(
        NavigationDOM.sidebar,
        "mobile-open"
    );

    addClass(
        NavigationDOM.sidebar,
        "open"
    );


    if (NavigationDOM.overlay) {

        addClass(
            NavigationDOM.overlay,
            "active"
        );

        setAttribute(
            NavigationDOM.overlay,
            "aria-hidden",
            "false"
        );
    }


    if (NavigationDOM.mobileButton) {

        setAttribute(
            NavigationDOM.mobileButton,
            "aria-expanded",
            "true"
        );
    }


    if (NavigationDOM.sidebar) {

        setAttribute(
            NavigationDOM.sidebar,
            "aria-hidden",
            "false"
        );
    }


    if (NavigationDOM.body) {

        addClass(
            NavigationDOM.body,
            "sidebar-open"
        );
    }


    EventBus.emit(
        "navigation:sidebar-open"
    );
};


/* ============================================================
   32. CLOSE MOBILE SIDEBAR
   ============================================================ */

const closeMobileSidebar = () => {

    if (!NavigationDOM.sidebar) {
        return;
    }

    NavigationState.isMobileMenuOpen =
        false;

    removeClass(
        NavigationDOM.sidebar,
        "mobile-open"
    );

    removeClass(
        NavigationDOM.sidebar,
        "open"
    );


    if (NavigationDOM.overlay) {

        removeClass(
            NavigationDOM.overlay,
            "active"
        );

        setAttribute(
            NavigationDOM.overlay,
            "aria-hidden",
            "true"
        );
    }


    if (NavigationDOM.mobileButton) {

        setAttribute(
            NavigationDOM.mobileButton,
            "aria-expanded",
            "false"
        );
    }


    if (NavigationDOM.sidebar) {

        setAttribute(
            NavigationDOM.sidebar,
            "aria-hidden",
            "true"
        );
    }


    if (NavigationDOM.body) {

        removeClass(
            NavigationDOM.body,
            "sidebar-open"
        );
    }


    EventBus.emit(
        "navigation:sidebar-close"
    );
};


/* ============================================================
   33. TOGGLE MOBILE SIDEBAR
   ============================================================ */

const toggleMobileSidebar = () => {

    if (
        NavigationState.isMobileMenuOpen
    ) {

        closeMobileSidebar();

    } else {

        openMobileSidebar();
    }
};


/* ============================================================
   34. UPDATE MOBILE MENU ICON
   ============================================================ */

const updateMobileMenuIcon = () => {

    const button =
        NavigationDOM.mobileButton;

    if (!button) {
        return;
    }

    const icon =
        button.querySelector(
            "i, svg, .icon"
        );

    if (!icon) {
        return;
    }


    if (
        NavigationState.isMobileMenuOpen
    ) {

        addClass(
            button,
            "is-open"
        );

    } else {

        removeClass(
            button,
            "is-open"
        );
    }
};


/* ============================================================
   35. SET ACTIVE NAVIGATION LINK
   ============================================================ */

const setActiveNavigationLink = (
    target
) => {

    const normalizedTarget =
        normalizeNavigationTarget(
            target
        );


    NavigationDOM.links.forEach(
        link => {

            const linkTarget =
                normalizeNavigationTarget(
                    getNavigationTarget(
                        link
                    )
                );


            const isActive =
                linkTarget ===
                normalizedTarget;


            toggleClass(
                link,
                "active",
                isActive
            );


            setAttribute(
                link,
                "aria-current",
                isActive
                    ? "page"
                    : "false"
            );
        }
    );


    NavigationDOM.items.forEach(
        item => {

            const link =
                item.querySelector(
                    "a"
                );

            if (!link) {
                return;
            }


            const linkTarget =
                normalizeNavigationTarget(
                    getNavigationTarget(
                        link
                    )
                );


            toggleClass(
                item,
                "active",
                linkTarget ===
                normalizedTarget
            );
        }
    );
};


/* ============================================================
   36. FIND PAGE SECTION
   ============================================================ */

const findPageSection = (
    target
) => {

    const normalizedTarget =
        normalizeNavigationTarget(
            target
        );


    return (
        NavigationDOM.pageSections.find(
            section => {

                const page =
                    getAttribute(
                        section,
                        "data-page"
                    );

                return (
                    normalizeNavigationTarget(
                        page
                    ) ===
                    normalizedTarget
                );
            }
        ) ||
        getElement(
            `#${CSS.escape(
                normalizedTarget
            )}`
        )
    );
};


/* ============================================================
   37. SHOW PAGE SECTION
   ============================================================ */

const showPageSection = (
    target
) => {

    if (
        NavigationDOM.pageSections.length === 0
    ) {
        return;
    }


    const selectedSection =
        findPageSection(
            target
        );


    NavigationDOM.pageSections.forEach(
        section => {

            const isSelected =
                section ===
                selectedSection;


            toggleClass(
                section,
                "active",
                isSelected
            );


            toggleClass(
                section,
                "hidden",
                !isSelected
            );


            if (isSelected) {

                removeAttribute(
                    section,
                    "hidden"
                );

            } else {

                setAttribute(
                    section,
                    "hidden",
                    ""
                );
            }
        }
    );
};


/* ============================================================
   38. UPDATE PAGE TITLE
   ============================================================ */

const updatePageTitle = (
    target
) => {

    if (!NavigationDOM.pageTitle) {
        return;
    }


    const titleMap = {

        dashboard:
            "Dashboard",

        courses:
            "Courses",

        python:
            "Python",

        java:
            "Java",

        c:
            "C Programming",

        cpp:
            "C++",

        "ai-ml":
            "AI & Machine Learning",

        certificates:
            "Certificates",

        profile:
            "Profile",

        settings:
            "Settings",

        notifications:
            "Notifications"
    };


    const normalizedTarget =
        normalizeNavigationTarget(
            target
        );


    const title =
        titleMap[
            normalizedTarget
        ] ||
        capitalize(
            normalizedTarget
                .replace(/-/g, " ")
        );


    setText(
        NavigationDOM.pageTitle,
        title
    );


    if (document.title) {

        document.title =
            `${title} | ${APP_CONFIG.name}`;
    }
};


/* ============================================================
   39. UPDATE BREADCRUMB
   ============================================================ */

const updateBreadcrumb = (
    target
) => {

    if (!NavigationDOM.breadcrumb) {
        return;
    }


    const normalizedTarget =
        normalizeNavigationTarget(
            target
        );


    const titleMap = {

        dashboard:
            "Dashboard",

        courses:
            "Courses",

        python:
            "Python",

        java:
            "Java",

        c:
            "C",

        cpp:
            "C++",

        "ai-ml":
            "AI & ML",

        certificates:
            "Certificates",

        profile:
            "Profile",

        settings:
            "Settings"
    };


    const title =
        titleMap[
            normalizedTarget
        ] ||
        capitalize(
            normalizedTarget
                .replace(/-/g, " ")
        );


    setText(
        NavigationDOM.breadcrumb,
        title
    );
};


/* ============================================================
   40. UPDATE URL
   ============================================================ */

const updateNavigationURL = (
    target,
    replace = false
) => {

    const normalizedTarget =
        normalizeNavigationTarget(
            target
        );


    if (
        !window.history ||
        !window.history.pushState
    ) {
        return;
    }


    const url =
        normalizedTarget === "dashboard"
            ? window.location.pathname
            : `${window.location.pathname}#${normalizedTarget}`;


    if (replace) {

        window.history.replaceState(
            {
                page:
                    normalizedTarget
            },
            "",
            url
        );

    } else {

        window.history.pushState(
            {
                page:
                    normalizedTarget
            },
            "",
            url
        );
    }
};


/* ============================================================
   41. NAVIGATE TO PAGE
   ============================================================ */

const navigateTo = (
    target,
    options = {}
) => {

    const normalizedTarget =
        normalizeNavigationTarget(
            target
        );


    if (
        NavigationState.isTransitioning
    ) {
        return;
    }


    NavigationState.isTransitioning =
        true;


    const previous =
        NavigationState.currentSection;


    NavigationState.previousSection =
        previous;


    if (
        previous !==
        normalizedTarget
    ) {

        NavigationState.history.push(
            previous
        );
    }


    NavigationState.currentSection =
        normalizedTarget;


    setActiveNavigationLink(
        normalizedTarget
    );


    showPageSection(
        normalizedTarget
    );


    updatePageTitle(
        normalizedTarget
    );


    updateBreadcrumb(
        normalizedTarget
    );


    if (
        options.updateURL !== false
    ) {

        updateNavigationURL(
            normalizedTarget,
            options.replace === true
        );
    }


    if (
        options.closeMobile !== false &&
        Device.isMobile()
    ) {

        closeMobileSidebar();
    }


    if (
        NavigationDOM.mainContent
    ) {

        NavigationDOM.mainContent.scrollTo({
            top: 0,
            behavior:
                AppState.settings.reducedMotion
                    ? "auto"
                    : "smooth"
        });
    }


    EventBus.emit(
        "navigation:changed",
        {
            from:
                previous,

            to:
                normalizedTarget
        }
    );


    requestAnimationFrame(
        () => {

            NavigationState.isTransitioning =
                false;
        }
    );
};


/* ============================================================
   42. HANDLE NAVIGATION CLICK
   ============================================================ */

const handleNavigationClick = (
    event
) => {

    const link =
        event.target.closest(
            "a"
        );


    if (!link) {
        return;
    }


    if (
        link.target === "_blank"
    ) {
        return;
    }


    const target =
        getNavigationTarget(
            link
        );


    if (!target) {
        return;
    }


    if (
        target.startsWith(
            "http://"
        ) ||
        target.startsWith(
            "https://"
        )
    ) {
        return;
    }


    event.preventDefault();


    navigateTo(
        target
    );
};


/* ============================================================
   43. HANDLE BROWSER BACK/FORWARD
   ============================================================ */

const handleHistoryNavigation = (
    event
) => {

    const state =
        event.state;


    if (
        state &&
        state.page
    ) {

        navigateTo(
            state.page,
            {
                updateURL:
                    false,

                closeMobile:
                    true
            }
        );

        return;
    }


    const hash =
        window.location.hash
            .replace("#", "");


    navigateTo(
        hash || "dashboard",
        {
            updateURL:
                false,

            closeMobile:
                true
        }
    );
};


/* ============================================================
   44. INITIALIZE URL ROUTING
   ============================================================ */

const initializeURLRouting = () => {

    const hash =
        window.location.hash
            .replace("#", "")
            .trim();


    const initialPage =
        hash ||
        "dashboard";


    navigateTo(
        initialPage,
        {
            updateURL:
                false,

            replace:
                true,

            closeMobile:
                false
        }
    );


    window.addEventListener(
        "popstate",
        handleHistoryNavigation
    );


    window.addEventListener(
        "hashchange",
        () => {

            const currentHash =
                window.location.hash
                    .replace("#", "")
                    .trim();


            if (currentHash) {

                navigateTo(
                    currentHash,
                    {
                        updateURL:
                            false
                    }
                );
            }
        }
    );
};


/* ============================================================
   45. KEYBOARD NAVIGATION
   ============================================================ */

const initializeKeyboardNavigation = () => {

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key ===
                "Escape"
            ) {

                if (
                    NavigationState.isMobileMenuOpen
                ) {

                    closeMobileSidebar();

                    return;
                }
            }


            if (
                event.key ===
                "ArrowLeft" &&
                event.altKey
            ) {

                navigateBack();
            }
        }
    );
};


/* ============================================================
   46. NAVIGATE BACK
   ============================================================ */

const navigateBack = () => {

    if (
        NavigationState.history.length === 0
    ) {

        if (
            NavigationState.previousSection
        ) {

            navigateTo(
                NavigationState.previousSection
            );
        }

        return;
    }


    const previous =
        NavigationState.history.pop();


    if (!previous) {
        return;
    }


    navigateTo(
        previous
    );
};


/* ============================================================
   47. CLOSE SIDEBAR WHEN CLICKING OVERLAY
   ============================================================ */

const initializeSidebarOverlay = () => {

    if (
        !NavigationDOM.overlay
    ) {
        return;
    }


    NavigationDOM.overlay.addEventListener(
        "click",
        event => {

            event.preventDefault();

            closeMobileSidebar();
        }
    );
};


/* ============================================================
   48. INITIALIZE MOBILE MENU
   ============================================================ */

const initializeMobileMenu = () => {

    if (
        NavigationDOM.mobileButton
    ) {

        NavigationDOM.mobileButton.addEventListener(
            "click",
            event => {

                event.preventDefault();

                toggleMobileSidebar();

                updateMobileMenuIcon();
            }
        );
    }


    if (
        NavigationDOM.closeButton
    ) {

        NavigationDOM.closeButton.addEventListener(
            "click",
            event => {

                event.preventDefault();

                closeMobileSidebar();

                updateMobileMenuIcon();
            }
        );
    }
};


/* ============================================================
   49. CLOSE SIDEBAR AFTER NAVIGATION
   ============================================================ */

const initializeMobileNavigationClose = () => {

    NavigationDOM.links.forEach(
        link => {

            link.addEventListener(
                "click",
                () => {

                    if (
                        Device.isMobile()
                    ) {

                        closeMobileSidebar();

                        updateMobileMenuIcon();
                    }
                }
            );
        }
    );
};


/* ============================================================
   50. HANDLE RESPONSIVE BREAKPOINT
   ============================================================ */

const initializeResponsiveNavigation = () => {

    const mediaQuery =
        window.matchMedia(
            "(min-width: 768px)"
        );


    const handleBreakpointChange = (
        event
    ) => {

        if (
            event.matches
        ) {

            closeMobileSidebar();

            updateMobileMenuIcon();
        }
    };


    if (
        typeof mediaQuery.addEventListener ===
        "function"
    ) {

        mediaQuery.addEventListener(
            "change",
            handleBreakpointChange
        );

    } else {

        mediaQuery.addListener(
            handleBreakpointChange
        );
    }


    EventBus.on(
        "viewport:resize",
        payload => {

            if (
                payload.desktop ||
                payload.tablet
            ) {

                closeMobileSidebar();
            }
        }
    );
};


/* ============================================================
   51. INITIALIZE NAVIGATION LINKS
   ============================================================ */

const initializeNavigationLinks = () => {

    if (
        !NavigationDOM.navigation
    ) {
        return;
    }


    NavigationDOM.navigation.addEventListener(
        "click",
        handleNavigationClick
    );
};


/* ============================================================
   52. SIDEBAR FOCUS MANAGEMENT
   ============================================================ */

const initializeSidebarFocusManagement = () => {

    if (
        !NavigationDOM.sidebar
    ) {
        return;
    }


    EventBus.on(
        "navigation:sidebar-open",
        () => {

            if (
                !Device.isMobile()
            ) {
                return;
            }


            const firstFocusable =
                NavigationDOM.sidebar.querySelector(
                    "a, button, input, select, textarea"
                );


            if (
                firstFocusable
            ) {

                setTimeout(
                    () => {
                        firstFocusable.focus();
                    },
                    50
                );
            }
        }
    );
};


/* ============================================================
   53. INITIALIZE ALL NAVIGATION
   ============================================================ */

const initializeNavigation = () => {

    cacheNavigationDOM();

    initializeNavigationLinks();

    initializeMobileMenu();

    initializeSidebarOverlay();

    initializeMobileNavigationClose();

    initializeResponsiveNavigation();

    initializeKeyboardNavigation();

    initializeURLRouting();

    initializeSidebarFocusManagement();


    if (
        NavigationDOM.mobileButton
    ) {

        setAttribute(
            NavigationDOM.mobileButton,
            "aria-expanded",
            "false"
        );
    }


    if (
        NavigationDOM.overlay
    ) {

        setAttribute(
            NavigationDOM.overlay,
            "aria-hidden",
            "true"
        );
    }


    Logger.info(
        "Navigation system initialized."
    );
};


/* ============================================================
   54. CONNECT PART 2 TO APPLICATION STARTUP
   ============================================================ */

EventBus.on(
    "app:initialized",
    () => {

        initializeNavigation();
    }
);


/* ============================================================
   END OF PART 2
   ============================================================ */
/* ============================================================
   ADOPT SKILL
   SCRIPT.JS — PART 3
   AI TUTOR / CHAT SYSTEM
   ============================================================ */


/* ============================================================
   55. AI TUTOR CONFIGURATION
   ============================================================ */

const AI_TUTOR_CONFIG = Object.freeze({

    assistantName: "Adopt AI",

    welcomeMessage:
        "Hello! I'm Adopt AI. I can help you understand programming concepts, courses, and your learning progress.",

    placeholder:
        "Ask Adopt AI something...",

    maxMessageLength: 2000,

    maxHistory:
        100,

    storageKey:
        "adopt_skill_ai_chat",

    typingDelay:
        700,

    responseDelay:
        900,

    suggestions: [
        "Explain Python variables",
        "What is machine learning?",
        "Help me learn Java",
        "Explain C++ classes",
        "Create a study plan"
    ]
});


/* ============================================================
   56. AI TUTOR STATE
   ============================================================ */

const AITutorState = {

    isOpen: false,

    isTyping: false,

    isProcessing: false,

    messages: [],

    inputValue: "",

    unreadMessages: 0,

    conversationStarted: false,

    lastMessageTime: null,

    sessionId:
        generateId("ai-session")
};


/* ============================================================
   57. AI TUTOR DOM
   ============================================================ */

const AITutorDOM = {

    widget: null,

    button: null,

    window: null,

    messages: null,

    input: null,

    sendButton: null,

    closeButton: null,

    clearButton: null,

    suggestions: null,

    typingIndicator: null,

    unreadBadge: null
};


/* ============================================================
   58. AI TUTOR SELECTORS
   ============================================================ */

const AI_SELECTORS = Object.freeze({

    widget:
        "#aiTutorWidget",

    button:
        ".ai-tutor-button",

    window:
        ".ai-chat-window",

    messages:
        ".ai-chat-messages",

    input:
        ".ai-chat-input",

    sendButton:
        ".ai-send-button",

    closeButton:
        ".ai-chat-close",

    clearButton:
        ".ai-chat-clear",

    suggestions:
        ".ai-suggestion",

    suggestionContainer:
        ".ai-suggestions",

    typingIndicator:
        ".ai-typing-indicator",

    unreadBadge:
        ".ai-unread-badge"
});


/* ============================================================
   59. CACHE AI DOM
   ============================================================ */

const cacheAITutorDOM = () => {

    AITutorDOM.widget =
        getElement(
            AI_SELECTORS.widget
        );

    AITutorDOM.button =
        getElement(
            AI_SELECTORS.button
        );

    AITutorDOM.window =
        getElement(
            AI_SELECTORS.window
        );

    AITutorDOM.messages =
        getElement(
            AI_SELECTORS.messages
        );

    AITutorDOM.input =
        getElement(
            AI_SELECTORS.input
        );

    AITutorDOM.sendButton =
        getElement(
            AI_SELECTORS.sendButton
        );

    AITutorDOM.closeButton =
        getElement(
            AI_SELECTORS.closeButton
        );

    AITutorDOM.clearButton =
        getElement(
            AI_SELECTORS.clearButton
        );

    AITutorDOM.suggestions =
        getElements(
            AI_SELECTORS.suggestions
        );

    AITutorDOM.typingIndicator =
        getElement(
            AI_SELECTORS.typingIndicator
        );

    AITutorDOM.unreadBadge =
        getElement(
            AI_SELECTORS.unreadBadge
        );
};


/* ============================================================
   60. AI MESSAGE MODEL
   ============================================================ */

const createAIMessage = ({
    role = "assistant",
    content = "",
    id = generateId("message"),
    timestamp = Date.now()
} = {}) => {

    return {

        id,

        role,

        content:
            String(content),

        timestamp
    };
};


/* ============================================================
   61. LOAD AI CHAT HISTORY
   ============================================================ */

const loadAIChatHistory = () => {

    const saved =
        StorageService.get(
            AI_TUTOR_CONFIG.storageKey,
            []
        );


    if (
        !Array.isArray(saved)
    ) {

        AITutorState.messages =
            [];

        return;
    }


    AITutorState.messages =
        saved
            .filter(
                message =>
                    message &&
                    typeof message.content ===
                        "string"
            )
            .slice(
                -AI_TUTOR_CONFIG.maxHistory
            );


    Logger.info(
        `Loaded ${AITutorState.messages.length} AI messages.`
    );
};


/* ============================================================
   62. SAVE AI CHAT HISTORY
   ============================================================ */

const saveAIChatHistory = () => {

    const history =
        AITutorState.messages
            .slice(
                -AI_TUTOR_CONFIG.maxHistory
            );


    StorageService.set(
        AI_TUTOR_CONFIG.storageKey,
        history
    );
};


/* ============================================================
   63. ESCAPE HTML
   ============================================================ */

const escapeHTML = (
    value
) => {

    const temporary =
        document.createElement(
            "div"
        );


    temporary.textContent =
        String(value ?? "");


    return temporary.innerHTML;
};


/* ============================================================
   64. FORMAT AI TEXT
   ============================================================ */

const formatAIText = (
    text
) => {

    const escaped =
        escapeHTML(text);


    return escaped
        .replace(
            /\*\*(.*?)\*\*/g,
            "<strong>$1</strong>"
        )
        .replace(
            /`([^`]+)`/g,
            "<code>$1</code>"
        )
        .replace(
            /\n/g,
            "<br>"
        );
};


/* ============================================================
   65. CREATE MESSAGE ELEMENT
   ============================================================ */

const createMessageElement = (
    message
) => {

    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "ai-message";


    wrapper.dataset.messageId =
        message.id;


    wrapper.dataset.role =
        message.role;


    const avatar =
        document.createElement(
            "div"
        );


    avatar.className =
        "ai-message-avatar";


    avatar.textContent =
        message.role ===
            "user"
            ? "U"
            : "AI";


    const content =
        document.createElement(
            "div"
        );


    content.className =
        "ai-message-content";


    const text =
        document.createElement(
            "div"
        );


    text.className =
        "ai-message-text";


    text.innerHTML =
        formatAIText(
            message.content
        );


    const time =
        document.createElement(
            "time"
        );


    time.className =
        "ai-message-time";


    time.dateTime =
        new Date(
            message.timestamp
        ).toISOString();


    time.textContent =
        formatMessageTime(
            message.timestamp
        );


    content.appendChild(
        text
    );

    content.appendChild(
        time
    );


    wrapper.appendChild(
        avatar
    );

    wrapper.appendChild(
        content
    );


    return wrapper;
};


/* ============================================================
   66. FORMAT MESSAGE TIME
   ============================================================ */

const formatMessageTime = (
    timestamp
) => {

    try {

        return new Intl.DateTimeFormat(
            undefined,
            {
                hour:
                    "numeric",

                minute:
                    "2-digit"
            }
        ).format(
            new Date(timestamp)
        );

    } catch {

        return "";
    }
};


/* ============================================================
   67. RENDER AI MESSAGES
   ============================================================ */

const renderAIMessages = () => {

    if (
        !AITutorDOM.messages
    ) {
        return;
    }


    AITutorDOM.messages.innerHTML =
        "";


    if (
        AITutorState.messages.length ===
        0
    ) {

        renderAIWelcome();

        return;
    }


    const fragment =
        document.createDocumentFragment();


    AITutorState.messages.forEach(
        message => {

            fragment.appendChild(
                createMessageElement(
                    message
                )
            );
        }
    );


    AITutorDOM.messages.appendChild(
        fragment
    );


    scrollAIChatToBottom();
};


/* ============================================================
   68. RENDER WELCOME MESSAGE
   ============================================================ */

const renderAIWelcome = () => {

    if (
        !AITutorDOM.messages
    ) {
        return;
    }


    const welcome =
        createAIMessage({

            role:
                "assistant",

            content:
                AI_TUTOR_CONFIG.welcomeMessage
        });


    const element =
        createMessageElement(
            welcome
        );


    AITutorDOM.messages.appendChild(
        element
    );


    renderAISuggestions();
};


/* ============================================================
   69. RENDER AI SUGGESTIONS
   ============================================================ */

const renderAISuggestions = () => {

    const container =
        getElement(
            AI_SELECTORS.suggestionContainer
        );


    if (!container) {
        return;
    }


    container.innerHTML =
        "";


    const fragment =
        document.createDocumentFragment();


    AI_TUTOR_CONFIG.suggestions.forEach(
        suggestion => {

            const button =
                document.createElement(
                    "button"
                );


            button.type =
                "button";


            button.className =
                "ai-suggestion";


            button.textContent =
                suggestion;


            button.dataset.prompt =
                suggestion;


            fragment.appendChild(
                button
            );
        }
    );


    container.appendChild(
        fragment
    );
};


/* ============================================================
   70. SCROLL AI CHAT
   ============================================================ */

const scrollAIChatToBottom = () => {

    if (
        !AITutorDOM.messages
    ) {
        return;
    }


    requestAnimationFrame(
        () => {

            AITutorDOM.messages.scrollTo({

                top:
                    AITutorDOM.messages.scrollHeight,

                behavior:
                    AppState.settings.reducedMotion
                        ? "auto"
                        : "smooth"
            });
        }
    );
};


/* ============================================================
   71. OPEN AI TUTOR
   ============================================================ */

const openAITutor = () => {

    if (
        !AITutorDOM.window
    ) {
        return;
    }


    AITutorState.isOpen =
        true;


    AITutorState.unreadMessages =
        0;


    addClass(
        AITutorDOM.window,
        "open"
    );


    addClass(
        AITutorDOM.widget,
        "open"
    );


    if (
        AITutorDOM.button
    ) {

        setAttribute(
            AITutorDOM.button,
            "aria-expanded",
            "true"
        );
    }


    setAttribute(
        AITutorDOM.window,
        "aria-hidden",
        "false"
    );


    updateAIUnreadBadge();


    if (
        AITutorDOM.input
    ) {

        setTimeout(
            () => {

                AITutorDOM.input.focus();

            },
            100
        );
    }


    scrollAIChatToBottom();


    EventBus.emit(
        "ai:opened"
    );
};


/* ============================================================
   72. CLOSE AI TUTOR
   ============================================================ */

const closeAITutor = () => {

    if (
        !AITutorDOM.window
    ) {
        return;
    }


    AITutorState.isOpen =
        false;


    removeClass(
        AITutorDOM.window,
        "open"
    );


    removeClass(
        AITutorDOM.widget,
        "open"
    );


    if (
        AITutorDOM.button
    ) {

        setAttribute(
            AITutorDOM.button,
            "aria-expanded",
            "false"
        );
    }


    setAttribute(
        AITutorDOM.window,
        "aria-hidden",
        "true"
    );


    EventBus.emit(
        "ai:closed"
    );
};


/* ============================================================
   73. TOGGLE AI TUTOR
   ============================================================ */

const toggleAITutor = () => {

    if (
        AITutorState.isOpen
    ) {

        closeAITutor();

    } else {

        openAITutor();
    }
};


/* ============================================================
   74. UPDATE UNREAD BADGE
   ============================================================ */

const updateAIUnreadBadge = () => {

    if (
        !AITutorDOM.unreadBadge
    ) {
        return;
    }


    const count =
        AITutorState.unreadMessages;


    if (
        count <= 0
    ) {

        removeClass(
            AITutorDOM.unreadBadge,
            "visible"
        );

        setText(
            AITutorDOM.unreadBadge,
            ""
        );

        return;
    }


    addClass(
        AITutorDOM.unreadBadge,
        "visible"
    );


    setText(
        AITutorDOM.unreadBadge,
        count > 99
            ? "99+"
            : String(count)
    );
};


/* ============================================================
   75. SHOW TYPING INDICATOR
   ============================================================ */

const showAITyping = () => {

    AITutorState.isTyping =
        true;


    if (
        AITutorDOM.typingIndicator
    ) {

        removeClass(
            AITutorDOM.typingIndicator,
            "hidden"
        );

        addClass(
            AITutorDOM.typingIndicator,
            "visible"
        );
    }


    scrollAIChatToBottom();
};


/* ============================================================
   76. HIDE TYPING INDICATOR
   ============================================================ */

const hideAITyping = () => {

    AITutorState.isTyping =
        false;


    if (
        AITutorDOM.typingIndicator
    ) {

        addClass(
            AITutorDOM.typingIndicator,
            "hidden"
        );

        removeClass(
            AITutorDOM.typingIndicator,
            "visible"
        );
    }
};


/* ============================================================
   77. ADD AI MESSAGE
   ============================================================ */

const addAIMessage = (
    role,
    content
) => {

    if (!content) {
        return null;
    }


    const message =
        createAIMessage({

            role,

            content
        });


    AITutorState.messages.push(
        message
    );


    if (
        AITutorState.messages.length >
        AI_TUTOR_CONFIG.maxHistory
    ) {

        AITutorState.messages =
            AITutorState.messages.slice(
                -AI_TUTOR_CONFIG.maxHistory
            );
    }


    saveAIChatHistory();


    if (
        role === "assistant" &&
        !AITutorState.isOpen
    ) {

        AITutorState.unreadMessages++;

        updateAIUnreadBadge();
    }


    renderAIMessages();


    EventBus.emit(
        "ai:message",
        {
            message
        }
    );


    return message;
};


/* ============================================================
   78. READ USER INPUT
   ============================================================ */

const getAIInput = () => {

    if (
        !AITutorDOM.input
    ) {
        return "";
    }


    return AITutorDOM.input.value
        .trim();
};


/* ============================================================
   79. CLEAR USER INPUT
   ============================================================ */

const clearAIInput = () => {

    if (
        !AITutorDOM.input
    ) {
        return;
    }


    AITutorDOM.input.value =
        "";


    AITutorState.inputValue =
        "";
};


/* ============================================================
   80. SET INPUT STATE
   ============================================================ */

const setAIInputState = (
    disabled
) => {

    if (
        AITutorDOM.input
    ) {

        AITutorDOM.input.disabled =
            disabled;
    }


    if (
        AITutorDOM.sendButton
    ) {

        AITutorDOM.sendButton.disabled =
            disabled;
    }
};


/* ============================================================
   81. DEMO AI RESPONSE ENGINE
   ============================================================ */

const generateDemoAIResponse = (
    question
) => {

    const normalized =
        normalizeText(
            question
        );


    if (
        !normalized
    ) {

        return "Please enter a question and I'll try to help.";
    }


    if (
        normalized.includes("python")
    ) {

        return (
            "Python is a programming language known for readable syntax and a large ecosystem. " +
            "A good learning path is: variables → conditions → loops → functions → data structures → modules → projects."
        );
    }


    if (
        normalized.includes("java")
    ) {

        return (
            "Java is an object-oriented programming language. " +
            "A useful beginner path is: variables → conditions → loops → methods → classes → objects → collections."
        );
    }


    if (
        normalized === "c" ||
        normalized.includes(" c programming")
    ) {

        return (
            "C is a compiled procedural programming language. " +
            "Start with variables, data types, operators, conditions, loops, functions, arrays, pointers, and structures."
        );
    }


    if (
        normalized.includes("c++") ||
        normalized.includes("cpp")
    ) {

        return (
            "C++ supports procedural, object-oriented, and generic programming. " +
            "Begin with syntax and memory concepts, then learn classes, inheritance, STL containers, algorithms, and modern C++ features."
        );
    }


    if (
        normalized.includes("machine learning") ||
        normalized.includes("ai") ||
        normalized.includes("artificial intelligence")
    ) {

        return (
            "Machine learning is a field of AI where algorithms learn patterns from data. " +
            "A beginner roadmap is: Python → mathematics → data handling → supervised learning → unsupervised learning → model evaluation → projects."
        );
    }


    if (
        normalized.includes("study plan")
    ) {

        return (
            "Try a simple study cycle: choose one topic, learn the concept, solve a few problems, build a small project, review mistakes, and then test yourself without notes."
        );
    }


    if (
        normalized.includes("hello") ||
        normalized.includes("hi")
    ) {

        return (
            "Hello! 👋 I'm Adopt AI. Ask me about Python, Java, C, C++, AI/ML, or your learning plan."
        );
    }


    return (
        "That's a good question. In the current demo mode, I can help with programming and learning topics. " +
        "Try asking about Python, Java, C, C++, AI/ML, or creating a study plan."
    );
};


/* ============================================================
   82. PROCESS AI MESSAGE
   ============================================================ */

const processAIMessage = async (
    question
) => {

    if (
        AITutorState.isProcessing
    ) {
        return;
    }


    const cleanedQuestion =
        String(question ?? "")
            .trim();


    if (
        !cleanedQuestion
    ) {
        return;
    }


    if (
        cleanedQuestion.length >
        AI_TUTOR_CONFIG.maxMessageLength
    ) {

        addAIMessage(
            "assistant",
            `Please keep your question under ${AI_TUTOR_CONFIG.maxMessageLength} characters.`
        );

        return;
    }


    AITutorState.isProcessing =
        true;


    AITutorState.conversationStarted =
        true;


    AITutorState.lastMessageTime =
        Date.now();


    addAIMessage(
        "user",
        cleanedQuestion
    );


    clearAIInput();

    setAIInputState(
        true
    );

    showAITyping();


    EventBus.emit(
        "ai:question",
        {
            question:
                cleanedQuestion
        }
    );


    await new Promise(
        resolve => {

            setTimeout(
                resolve,
                AI_TUTOR_CONFIG.responseDelay
            );
        }
    );


    const response =
        generateDemoAIResponse(
            cleanedQuestion
        );


    hideAITyping();


    addAIMessage(
        "assistant",
        response
    );


    setAIInputState(
        false
    );


    AITutorState.isProcessing =
        false;


    if (
        !AITutorState.isOpen
    ) {

        AITutorState.unreadMessages++;

        updateAIUnreadBadge();
    }


    if (
        AITutorState.isOpen &&
        AITutorDOM.input
    ) {

        AITutorDOM.input.focus();
    }
};


/* ============================================================
   83. HANDLE AI SEND
   ============================================================ */

const handleAISend = () => {

    if (
        AITutorState.isProcessing
    ) {
        return;
    }


    const input =
        getAIInput();


    if (!input) {
        return;
    }


    processAIMessage(
        input
    );
};


/* ============================================================
   84. HANDLE AI KEYBOARD INPUT
   ============================================================ */

const handleAIInputKeydown = (
    event
) => {

    if (
        event.key !== "Enter"
    ) {
        return;
    }


    if (
        event.shiftKey
    ) {
        return;
    }


    event.preventDefault();


    handleAISend();
};


/* ============================================================
   85. HANDLE AI SUGGESTION
   ============================================================ */

const handleAISuggestion = (
    event
) => {

    const button =
        event.target.closest(
            AI_SELECTORS.suggestions
        );


    if (!button) {
        return;
    }


    const prompt =
        getAttribute(
            button,
            "data-prompt"
        ) ||
        getText(button);


    if (
        !prompt
    ) {
        return;
    }


    if (
        AITutorDOM.input
    ) {

        AITutorDOM.input.value =
            prompt;
    }


    processAIMessage(
        prompt
    );
};


/* ============================================================
   86. CLEAR AI CHAT
   ============================================================ */

const clearAIChat = () => {

    if (
        AITutorState.isProcessing
    ) {
        return;
    }


    AITutorState.messages =
        [];


    AITutorState.conversationStarted =
        false;


    AITutorState.unreadMessages =
        0;


    StorageService.remove(
        AI_TUTOR_CONFIG.storageKey
    );


    hideAITyping();

    renderAIMessages();

    updateAIUnreadBadge();


    EventBus.emit(
        "ai:cleared"
    );


    Logger.info(
        "AI chat history cleared."
    );
};


/* ============================================================
   87. CLOSE AI ON ESCAPE
   ============================================================ */

const initializeAIEscapeHandling = () => {

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key !== "Escape"
            ) {
                return;
            }


            if (
                AITutorState.isOpen
            ) {

                closeAITutor();
            }
        }
    );
};


/* ============================================================
   88. CLOSE AI WHEN CLICKING OUTSIDE
   ============================================================ */

const initializeAIClickOutside = () => {

    document.addEventListener(
        "click",
        event => {

            if (
                !AITutorState.isOpen
            ) {
                return;
            }


            if (
                !AITutorDOM.widget
            ) {
                return;
            }


            if (
                AITutorDOM.widget.contains(
                    event.target
                )
            ) {
                return;
            }


            closeAITutor();
        }
    );
};


/* ============================================================
   89. INITIALIZE AI BUTTON
   ============================================================ */

const initializeAIButton = () => {

    if (
        !AITutorDOM.button
    ) {
        return;
    }


    AITutorDOM.button.addEventListener(
        "click",
        event => {

            event.preventDefault();

            event.stopPropagation();

            toggleAITutor();
        }
    );
};


/* ============================================================
   90. INITIALIZE AI CLOSE BUTTON
   ============================================================ */

const initializeAICloseButton = () => {

    if (
        !AITutorDOM.closeButton
    ) {
        return;
    }


    AITutorDOM.closeButton.addEventListener(
        "click",
        event => {

            event.preventDefault();

            closeAITutor();
        }
    );
};


/* ============================================================
   91. INITIALIZE AI SEND BUTTON
   ============================================================ */

const initializeAISendButton = () => {

    if (
        !AITutorDOM.sendButton
    ) {
        return;
    }


    AITutorDOM.sendButton.addEventListener(
        "click",
        event => {

            event.preventDefault();

            handleAISend();
        }
    );
};


/* ============================================================
   92. INITIALIZE AI INPUT
   ============================================================ */

const initializeAIInput = () => {

    if (
        !AITutorDOM.input
    ) {
        return;
    }


    AITutorDOM.input.placeholder =
        AI_TUTOR_CONFIG.placeholder;


    AITutorDOM.input.addEventListener(
        "keydown",
        handleAIInputKeydown
    );


    AITutorDOM.input.addEventListener(
        "input",
        () => {

            AITutorState.inputValue =
                AITutorDOM.input.value;
        }
    );
};


/* ============================================================
   93. INITIALIZE AI SUGGESTIONS
   ============================================================ */

const initializeAISuggestions = () => {

    const container =
        getElement(
            AI_SELECTORS.suggestionContainer
        );


    if (!container) {
        return;
    }


    container.addEventListener(
        "click",
        handleAISuggestion
    );


    renderAISuggestions();
};


/* ============================================================
   94. INITIALIZE AI CLEAR BUTTON
   ============================================================ */

const initializeAIClearButton = () => {

    if (
        !AITutorDOM.clearButton
    ) {
        return;
    }


    AITutorDOM.clearButton.addEventListener(
        "click",
        event => {

            event.preventDefault();

            clearAIChat();
        }
    );
};


/* ============================================================
   95. INITIALIZE AI ACCESSIBILITY
   ============================================================ */

const initializeAIAccessibility = () => {

    if (
        AITutorDOM.button
    ) {

        setAttribute(
            AITutorDOM.button,
            "aria-expanded",
            "false"
        );

        setAttribute(
            AITutorDOM.button,
            "aria-label",
            "Open Adopt AI Tutor"
        );
    }


    if (
        AITutorDOM.window
    ) {

        setAttribute(
            AITutorDOM.window,
            "aria-hidden",
            "true"
        );
    }
};


/* ============================================================
   96. RESTORE AI UI
   ============================================================ */

const restoreAIUI = () => {

    renderAIMessages();

    updateAIUnreadBadge();

    hideAITyping();


    if (
        AITutorState.isOpen
    ) {

        openAITutor();

    } else {

        closeAITutor();
    }
};


/* ============================================================
   97. INITIALIZE AI TUTOR
   ============================================================ */

const initializeAITutor = () => {

    cacheAITutorDOM();

    loadAIChatHistory();

    initializeAIButton();

    initializeAICloseButton();

    initializeAISendButton();

    initializeAIInput();

    initializeAISuggestions();

    initializeAIClearButton();

    initializeAIEscapeHandling();

    initializeAIClickOutside();

    initializeAIAccessibility();

    restoreAIUI();


    Logger.info(
        "AI Tutor system initialized."
    );
};


/* ============================================================
   98. AI EVENT CONNECTION
   ============================================================ */

EventBus.on(
    "app:initialized",
    () => {

        initializeAITutor();
    }
);


/* ============================================================
   99. CLOSE AI WHEN NAVIGATING
   ============================================================ */

EventBus.on(
    "navigation:changed",
    () => {

        if (
            Device.isMobile() &&
            AITutorState.isOpen
        ) {

            closeAITutor();
        }
    }
);


/* ============================================================
   100. SAVE AI STATE BEFORE PAGE EXIT
   ============================================================ */

window.addEventListener(
    "beforeunload",
    () => {

        saveAIChatHistory();
    }
);


/* ============================================================
   END OF PART 3
   ============================================================ */
