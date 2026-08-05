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
/* ============================================================
   ADOPT SKILL
   SCRIPT.JS — PART 4
   PROFILE / NOTIFICATIONS / USER SETTINGS
   ============================================================ */


/* ============================================================
   101. USER PROFILE CONFIGURATION
   ============================================================ */

const PROFILE_CONFIG = Object.freeze({

    storageKey:
        "adopt_skill_user_profile",

    defaultName:
        "Adopt Learner",

    defaultRole:
        "Student",

    defaultBio:
        "Learning something new every day.",

    defaultAvatar:
        "",

    maxNameLength:
        60,

    maxBioLength:
        240
});


/* ============================================================
   102. DEFAULT USER PROFILE
   ============================================================ */

const DEFAULT_USER_PROFILE = Object.freeze({

    name:
        PROFILE_CONFIG.defaultName,

    role:
        PROFILE_CONFIG.defaultRole,

    bio:
        PROFILE_CONFIG.defaultBio,

    avatar:
        PROFILE_CONFIG.defaultAvatar,

    email:
        "",

    location:
        "",

    joined:
        Date.now(),

    completedCourses:
        0,

    totalCourses:
        0,

    learningStreak:
        0,

    totalLearningMinutes:
        0,

    level:
        1,

    points:
        0
});


/* ============================================================
   103. PROFILE STATE
   ============================================================ */

const ProfileState = {

    profile:
        {
            ...DEFAULT_USER_PROFILE
        },

    isEditing:
        false,

    isSaving:
        false,

    originalProfile:
        null,

    validationErrors:
        {}
};


/* ============================================================
   104. PROFILE DOM CACHE
   ============================================================ */

const ProfileDOM = {

    dropdown:
        null,

    dropdownButton:
        null,

    panel:
        null,

    editButton:
        null,

    saveButton:
        null,

    cancelButton:
        null,

    nameInput:
        null,

    bioInput:
        null,

    emailInput:
        null,

    locationInput:
        null,

    roleInput:
        null,

    avatar:
        null,

    name:
        null,

    role:
        null,

    bio:
        null,

    email:
        null,

    location:
        null,

    points:
        null,

    level:
        null,

    streak:
        null
};


/* ============================================================
   105. PROFILE SELECTORS
   ============================================================ */

const PROFILE_SELECTORS = Object.freeze({

    dropdown:
        ".profile-dropdown",

    dropdownButton:
        ".profile-button",

    panel:
        ".profile-panel",

    editButton:
        ".profile-edit-button",

    saveButton:
        ".profile-save-button",

    cancelButton:
        ".profile-cancel-button",

    nameInput:
        "#profileName",

    bioInput:
        "#profileBio",

    emailInput:
        "#profileEmail",

    locationInput:
        "#profileLocation",

    roleInput:
        "#profileRole",

    avatar:
        ".profile-avatar",

    name:
        ".profile-name",

    role:
        ".profile-role",

    bio:
        ".profile-bio",

    email:
        ".profile-email",

    location:
        ".profile-location",

    points:
        ".profile-points",

    level:
        ".profile-level",

    streak:
        ".profile-streak"
});


/* ============================================================
   106. LOAD USER PROFILE
   ============================================================ */

const loadUserProfile = () => {

    const saved =
        StorageService.get(
            PROFILE_CONFIG.storageKey,
            null
        );


    if (
        !saved ||
        typeof saved !== "object"
    ) {

        ProfileState.profile =
            {
                ...DEFAULT_USER_PROFILE
            };

        return;
    }


    ProfileState.profile =
        {
            ...DEFAULT_USER_PROFILE,
            ...saved
        };


    Logger.info(
        "User profile restored."
    );
};


/* ============================================================
   107. SAVE USER PROFILE
   ============================================================ */

const saveUserProfile = () => {

    StorageService.set(
        PROFILE_CONFIG.storageKey,
        ProfileState.profile
    );


    EventBus.emit(
        "profile:saved",
        {
            profile:
                {
                    ...ProfileState.profile
                }
        }
    );
};


/* ============================================================
   108. CACHE PROFILE DOM
   ============================================================ */

const cacheProfileDOM = () => {

    ProfileDOM.dropdown =
        getElement(
            PROFILE_SELECTORS.dropdown
        );

    ProfileDOM.dropdownButton =
        getElement(
            PROFILE_SELECTORS.dropdownButton
        );

    ProfileDOM.panel =
        getElement(
            PROFILE_SELECTORS.panel
        );

    ProfileDOM.editButton =
        getElement(
            PROFILE_SELECTORS.editButton
        );

    ProfileDOM.saveButton =
        getElement(
            PROFILE_SELECTORS.saveButton
        );

    ProfileDOM.cancelButton =
        getElement(
            PROFILE_SELECTORS.cancelButton
        );

    ProfileDOM.nameInput =
        getElement(
            PROFILE_SELECTORS.nameInput
        );

    ProfileDOM.bioInput =
        getElement(
            PROFILE_SELECTORS.bioInput
        );

    ProfileDOM.emailInput =
        getElement(
            PROFILE_SELECTORS.emailInput
        );

    ProfileDOM.locationInput =
        getElement(
            PROFILE_SELECTORS.locationInput
        );

    ProfileDOM.roleInput =
        getElement(
            PROFILE_SELECTORS.roleInput
        );

    ProfileDOM.avatar =
        getElement(
            PROFILE_SELECTORS.avatar
        );

    ProfileDOM.name =
        getElement(
            PROFILE_SELECTORS.name
        );

    ProfileDOM.role =
        getElement(
            PROFILE_SELECTORS.role
        );

    ProfileDOM.bio =
        getElement(
            PROFILE_SELECTORS.bio
        );

    ProfileDOM.email =
        getElement(
            PROFILE_SELECTORS.email
        );

    ProfileDOM.location =
        getElement(
            PROFILE_SELECTORS.location
        );

    ProfileDOM.points =
        getElement(
            PROFILE_SELECTORS.points
        );

    ProfileDOM.level =
        getElement(
            PROFILE_SELECTORS.level
        );

    ProfileDOM.streak =
        getElement(
            PROFILE_SELECTORS.streak
        );
};


/* ============================================================
   109. GET PROFILE INITIALS
   ============================================================ */

const getProfileInitials = (
    name
) => {

    const clean =
        String(name || "")
            .trim();


    if (!clean) {
        return "AS";
    }


    const parts =
        clean
            .split(/\s+/)
            .filter(Boolean);


    if (
        parts.length === 1
    ) {

        return parts[0]
            .slice(0, 2)
            .toUpperCase();
    }


    return (
        parts[0][0] +
        parts[parts.length - 1][0]
    ).toUpperCase();
};


/* ============================================================
   110. UPDATE PROFILE AVATAR
   ============================================================ */

const updateProfileAvatar = () => {

    if (
        !ProfileDOM.avatar
    ) {
        return;
    }


    const avatar =
        ProfileState.profile.avatar;


    if (
        avatar
    ) {

        ProfileDOM.avatar.style.backgroundImage =
            `url("${escapeAttribute(avatar)}")`;

        ProfileDOM.avatar.textContent =
            "";

        addClass(
            ProfileDOM.avatar,
            "has-image"
        );

        return;
    }


    ProfileDOM.avatar.style.backgroundImage =
        "";


    ProfileDOM.avatar.textContent =
        getProfileInitials(
            ProfileState.profile.name
        );


    removeClass(
        ProfileDOM.avatar,
        "has-image"
    );
};


/* ============================================================
   111. ESCAPE ATTRIBUTE VALUE
   ============================================================ */

const escapeAttribute = (
    value
) => {

    return String(value ?? "")
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        );
};


/* ============================================================
   112. UPDATE PROFILE DISPLAY
   ============================================================ */

const renderUserProfile = () => {

    const profile =
        ProfileState.profile;


    if (
        ProfileDOM.name
    ) {

        setText(
            ProfileDOM.name,
            profile.name
        );
    }


    if (
        ProfileDOM.role
    ) {

        setText(
            ProfileDOM.role,
            profile.role
        );
    }


    if (
        ProfileDOM.bio
    ) {

        setText(
            ProfileDOM.bio,
            profile.bio
        );
    }


    if (
        ProfileDOM.email
    ) {

        setText(
            ProfileDOM.email,
            profile.email ||
                "Email not added"
        );
    }


    if (
        ProfileDOM.location
    ) {

        setText(
            ProfileDOM.location,
            profile.location ||
                "Location not added"
        );
    }


    if (
        ProfileDOM.points
    ) {

        setText(
            ProfileDOM.points,
            String(profile.points)
        );
    }


    if (
        ProfileDOM.level
    ) {

        setText(
            ProfileDOM.level,
            String(profile.level)
        );
    }


    if (
        ProfileDOM.streak
    ) {

        setText(
            ProfileDOM.streak,
            `${profile.learningStreak} day${
                profile.learningStreak === 1
                    ? ""
                    : "s"
            }`
        );
    }


    updateProfileAvatar();
};


/* ============================================================
   113. LOAD PROFILE INTO FORM
   ============================================================ */

const loadProfileForm = () => {

    const profile =
        ProfileState.profile;


    if (
        ProfileDOM.nameInput
    ) {

        ProfileDOM.nameInput.value =
            profile.name;
    }


    if (
        ProfileDOM.bioInput
    ) {

        ProfileDOM.bioInput.value =
            profile.bio;
    }


    if (
        ProfileDOM.emailInput
    ) {

        ProfileDOM.emailInput.value =
            profile.email;
    }


    if (
        ProfileDOM.locationInput
    ) {

        ProfileDOM.locationInput.value =
            profile.location;
    }


    if (
        ProfileDOM.roleInput
    ) {

        ProfileDOM.roleInput.value =
            profile.role;
    }
};


/* ============================================================
   114. OPEN PROFILE DROPDOWN
   ============================================================ */

const openProfileDropdown = () => {

    if (
        !ProfileDOM.dropdown
    ) {
        return;
    }


    addClass(
        ProfileDOM.dropdown,
        "open"
    );


    if (
        ProfileDOM.dropdownButton
    ) {

        setAttribute(
            ProfileDOM.dropdownButton,
            "aria-expanded",
            "true"
        );
    }
};


/* ============================================================
   115. CLOSE PROFILE DROPDOWN
   ============================================================ */

const closeProfileDropdown = () => {

    if (
        !ProfileDOM.dropdown
    ) {
        return;
    }


    removeClass(
        ProfileDOM.dropdown,
        "open"
    );


    if (
        ProfileDOM.dropdownButton
    ) {

        setAttribute(
            ProfileDOM.dropdownButton,
            "aria-expanded",
            "false"
        );
    }
};


/* ============================================================
   116. TOGGLE PROFILE DROPDOWN
   ============================================================ */

const toggleProfileDropdown = () => {

    if (
        !ProfileDOM.dropdown
    ) {
        return;
    }


    if (
        ProfileDOM.dropdown.classList.contains(
            "open"
        )
    ) {

        closeProfileDropdown();

    } else {

        openProfileDropdown();
    }
};


/* ============================================================
   117. START PROFILE EDITING
   ============================================================ */

const startProfileEditing = () => {

    ProfileState.originalProfile =
        {
            ...ProfileState.profile
        };


    ProfileState.validationErrors =
        {};


    ProfileState.isEditing =
        true;


    loadProfileForm();


    if (
        ProfileDOM.panel
    ) {

        addClass(
            ProfileDOM.panel,
            "editing"
        );
    }


    EventBus.emit(
        "profile:editing"
    );
};


/* ============================================================
   118. CANCEL PROFILE EDITING
   ============================================================ */

const cancelProfileEditing = () => {

    if (
        ProfileState.originalProfile
    ) {

        ProfileState.profile =
            {
                ...ProfileState.originalProfile
            };
    }


    ProfileState.isEditing =
        false;


    ProfileState.validationErrors =
        {};


    if (
        ProfileDOM.panel
    ) {

        removeClass(
            ProfileDOM.panel,
            "editing"
        );
    }


    renderUserProfile();


    EventBus.emit(
        "profile:edit-cancelled"
    );
};


/* ============================================================
   119. READ PROFILE FORM
   ============================================================ */

const readProfileForm = () => {

    return {

        name:
            ProfileDOM.nameInput
                ?.value
                ?.trim() ||
            "",

        role:
            ProfileDOM.roleInput
                ?.value
                ?.trim() ||
            "",

        bio:
            ProfileDOM.bioInput
                ?.value
                ?.trim() ||
            "",

        email:
            ProfileDOM.emailInput
                ?.value
                ?.trim() ||
            "",

        location:
            ProfileDOM.locationInput
                ?.value
                ?.trim() ||
            ""
    };
};


/* ============================================================
   120. VALIDATE PROFILE
   ============================================================ */

const validateProfile = (
    profile
) => {

    const errors =
        {};


    if (
        !profile.name
    ) {

        errors.name =
            "Name is required.";
    }


    if (
        profile.name.length >
        PROFILE_CONFIG.maxNameLength
    ) {

        errors.name =
            `Name must be ${PROFILE_CONFIG.maxNameLength} characters or fewer.`;
    }


    if (
        profile.bio.length >
        PROFILE_CONFIG.maxBioLength
    ) {

        errors.bio =
            `Bio must be ${PROFILE_CONFIG.maxBioLength} characters or fewer.`;
    }


    if (
        profile.email &&
        !isValidEmail(
            profile.email
        )
    ) {

        errors.email =
            "Please enter a valid email address.";
    }


    return errors;
};


/* ============================================================
   121. VALIDATE EMAIL
   ============================================================ */

const isValidEmail = (
    email
) => {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test(
            email
        );
};


/* ============================================================
   122. DISPLAY PROFILE ERRORS
   ============================================================ */

const renderProfileErrors = (
    errors
) => {

    const fields = {

        name:
            ProfileDOM.nameInput,

        bio:
            ProfileDOM.bioInput,

        email:
            ProfileDOM.emailInput
    };


    Object.entries(fields)
        .forEach(
            ([field, element]) => {

                if (!element) {
                    return;
                }


                const error =
                    errors[field];


                if (error) {

                    addClass(
                        element,
                        "input-error"
                    );

                    setAttribute(
                        element,
                        "aria-invalid",
                        "true"
                    );


                    setAttribute(
                        element,
                        "title",
                        error
                    );

                } else {

                    removeClass(
                        element,
                        "input-error"
                    );

                    setAttribute(
                        element,
                        "aria-invalid",
                        "false"
                    );

                    removeAttribute(
                        element,
                        "title"
                    );
                }
            }
        );
};


/* ============================================================
   123. SAVE PROFILE FORM
   ============================================================ */

const saveProfileForm = async () => {

    if (
        ProfileState.isSaving
    ) {
        return;
    }


    const newProfile =
        readProfileForm();


    const errors =
        validateProfile(
            newProfile
        );


    ProfileState.validationErrors =
        errors;


    renderProfileErrors(
        errors
    );


    if (
        Object.keys(errors).length
    ) {

        return;
    }


    ProfileState.isSaving =
        true;


    try {

        ProfileState.profile =
            {
                ...ProfileState.profile,
                ...newProfile
            };


        saveUserProfile();

        renderUserProfile();


        ProfileState.isEditing =
            false;


        if (
            ProfileDOM.panel
        ) {

            removeClass(
                ProfileDOM.panel,
                "editing"
            );
        }


        showToast(
            "Profile updated successfully.",
            "success"
        );


        EventBus.emit(
            "profile:updated",
            {
                profile:
                    {
                        ...ProfileState.profile
                    }
            }
        );

    } finally {

        ProfileState.isSaving =
            false;
    }
};


/* ============================================================
   124. INITIALIZE PROFILE DROPDOWN
   ============================================================ */

const initializeProfileDropdown = () => {

    if (
        !ProfileDOM.dropdownButton
    ) {
        return;
    }


    setAttribute(
        ProfileDOM.dropdownButton,
        "aria-expanded",
        "false"
    );


    ProfileDOM.dropdownButton.addEventListener(
        "click",
        event => {

            event.preventDefault();

            event.stopPropagation();

            toggleProfileDropdown();
        }
    );
};


/* ============================================================
   125. PROFILE CLICK OUTSIDE
   ============================================================ */

const initializeProfileClickOutside = () => {

    document.addEventListener(
        "click",
        event => {

            if (
                !ProfileDOM.dropdown
            ) {
                return;
            }


            if (
                ProfileDOM.dropdown.contains(
                    event.target
                )
            ) {
                return;
            }


            closeProfileDropdown();
        }
    );
};


/* ============================================================
   126. INITIALIZE PROFILE EDIT
   ============================================================ */

const initializeProfileEditing = () => {

    if (
        ProfileDOM.editButton
    ) {

        ProfileDOM.editButton.addEventListener(
            "click",
            event => {

                event.preventDefault();

                startProfileEditing();
            }
        );
    }


    if (
        ProfileDOM.saveButton
    ) {

        ProfileDOM.saveButton.addEventListener(
            "click",
            event => {

                event.preventDefault();

                saveProfileForm();
            }
        );
    }


    if (
        ProfileDOM.cancelButton
    ) {

        ProfileDOM.cancelButton.addEventListener(
            "click",
            event => {

                event.preventDefault();

                cancelProfileEditing();
            }
        );
    }
};


/* ============================================================
   127. NOTIFICATION CONFIGURATION
   ============================================================ */

const NOTIFICATION_CONFIG = Object.freeze({

    storageKey:
        "adopt_skill_notifications",

    maxNotifications:
        50
});


/* ============================================================
   128. DEFAULT NOTIFICATIONS
   ============================================================ */

const DEFAULT_NOTIFICATIONS = [

    {

        id:
            "welcome",

        title:
            "Welcome to ADOPT SKILL",

        message:
            "Your learning dashboard is ready.",

        type:
            "system",

        read:
            false,

        timestamp:
            Date.now()
    },

    {

        id:
            "learning",

        title:
            "Keep learning",

        message:
            "Complete a lesson today to maintain your learning momentum.",

        type:
            "learning",

        read:
            false,

        timestamp:
            Date.now()
    }
];


/* ============================================================
   129. NOTIFICATION STATE
   ============================================================ */

const NotificationState = {

    notifications:
        [],

    isOpen:
        false
};


/* ============================================================
   130. NOTIFICATION DOM
   ============================================================ */

const NotificationDOM = {

    button:
        null,

    panel:
        null,

    list:
        null,

    badge:
        null,

    markAllButton:
        null,

    clearButton:
        null
};


/* ============================================================
   131. NOTIFICATION SELECTORS
   ============================================================ */

const NOTIFICATION_SELECTORS =
    Object.freeze({

        button:
            ".notification-button",

        panel:
            ".notification-panel",

        list:
            ".notification-list",

        badge:
            ".notification-badge",

        markAll:
            ".notification-mark-all",

        clear:
            ".notification-clear"
    });


/* ============================================================
   132. LOAD NOTIFICATIONS
   ============================================================ */

const loadNotifications = () => {

    const saved =
        StorageService.get(
            NOTIFICATION_CONFIG.storageKey,
            null
        );


    if (
        Array.isArray(saved)
    ) {

        NotificationState.notifications =
            saved;

        return;
    }


    NotificationState.notifications =
        DEFAULT_NOTIFICATIONS.map(
            notification => ({
                ...notification
            })
        );


    saveNotifications();
};


/* ============================================================
   133. SAVE NOTIFICATIONS
   ============================================================ */

const saveNotifications = () => {

    NotificationState.notifications =
        NotificationState.notifications
            .slice(
                0,
                NOTIFICATION_CONFIG.maxNotifications
            );


    StorageService.set(
        NOTIFICATION_CONFIG.storageKey,
        NotificationState.notifications
    );
};


/* ============================================================
   134. CACHE NOTIFICATION DOM
   ============================================================ */

const cacheNotificationDOM = () => {

    NotificationDOM.button =
        getElement(
            NOTIFICATION_SELECTORS.button
        );

    NotificationDOM.panel =
        getElement(
            NOTIFICATION_SELECTORS.panel
        );

    NotificationDOM.list =
        getElement(
            NOTIFICATION_SELECTORS.list
        );

    NotificationDOM.badge =
        getElement(
            NOTIFICATION_SELECTORS.badge
        );

    NotificationDOM.markAllButton =
        getElement(
            NOTIFICATION_SELECTORS.markAll
        );

    NotificationDOM.clearButton =
        getElement(
            NOTIFICATION_SELECTORS.clear
        );
};


/* ============================================================
   135. GET UNREAD COUNT
   ============================================================ */

const getUnreadNotificationCount = () => {

    return NotificationState.notifications
        .filter(
            notification =>
                !notification.read
        )
        .length;
};


/* ============================================================
   136. UPDATE NOTIFICATION BADGE
   ============================================================ */

const updateNotificationBadge = () => {

    if (
        !NotificationDOM.badge
    ) {
        return;
    }


    const count =
        getUnreadNotificationCount();


    if (
        count === 0
    ) {

        removeClass(
            NotificationDOM.badge,
            "visible"
        );

        setText(
            NotificationDOM.badge,
            ""
        );

        return;
    }


    addClass(
        NotificationDOM.badge,
        "visible"
    );


    setText(
        NotificationDOM.badge,
        count > 99
            ? "99+"
            : String(count)
    );
};


/* ============================================================
   137. CREATE NOTIFICATION ELEMENT
   ============================================================ */

const createNotificationElement = (
    notification
) => {

    const article =
        document.createElement(
            "article"
        );


    article.className =
        "notification-item";


    if (
        notification.read
    ) {

        addClass(
            article,
            "read"
        );
    }


    article.dataset.notificationId =
        notification.id;


    const icon =
        document.createElement(
            "div"
        );


    icon.className =
        `notification-icon notification-${notification.type || "system"}`;


    icon.textContent =
        getNotificationIcon(
            notification.type
        );


    const content =
        document.createElement(
            "div"
        );


    content.className =
        "notification-content";


    const title =
        document.createElement(
            "strong"
        );


    title.textContent =
        notification.title;


    const message =
        document.createElement(
            "p"
        );


    message.textContent =
        notification.message;


    const time =
        document.createElement(
            "time"
        );


    time.textContent =
        formatRelativeTime(
            notification.timestamp
        );


    content.appendChild(
        title
    );

    content.appendChild(
        message
    );

    content.appendChild(
        time
    );


    article.appendChild(
        icon
    );

    article.appendChild(
        content
    );


    article.addEventListener(
        "click",
        () => {

            markNotificationRead(
                notification.id
            );
        }
    );


    return article;
};


/* ============================================================
   138. NOTIFICATION ICON
   ============================================================ */

const getNotificationIcon = (
    type
) => {

    const icons = {

        system:
            "●",

        learning:
            "◆",

        achievement:
            "★",

        course:
            "▣",

        certificate:
            "✓"
    };


    return icons[type] ||
        icons.system;
};


/* ============================================================
   139. RELATIVE TIME
   ============================================================ */

const formatRelativeTime = (
    timestamp
) => {

    const difference =
        Date.now() -
        Number(timestamp);


    const seconds =
        Math.floor(
            difference / 1000
        );


    if (
        seconds < 60
    ) {

        return "Just now";
    }


    const minutes =
        Math.floor(
            seconds / 60
        );


    if (
        minutes < 60
    ) {

        return `${minutes}m ago`;
    }


    const hours =
        Math.floor(
            minutes / 60
        );


    if (
        hours < 24
    ) {

        return `${hours}h ago`;
    }


    const days =
        Math.floor(
            hours / 24
        );


    if (
        days < 30
    ) {

        return `${days}d ago`;
    }


    return new Date(
        timestamp
    ).toLocaleDateString();
};


/* ============================================================
   140. RENDER NOTIFICATIONS
   ============================================================ */

const renderNotifications = () => {

    if (
        !NotificationDOM.list
    ) {
        return;
    }


    NotificationDOM.list.innerHTML =
        "";


    if (
        NotificationState.notifications.length ===
        0
    ) {

        const empty =
            document.createElement(
                "div"
            );


        empty.className =
            "notification-empty";


        empty.textContent =
            "You're all caught up.";


        NotificationDOM.list.appendChild(
            empty
        );


        updateNotificationBadge();

        return;
    }


    const fragment =
        document.createDocumentFragment();


    NotificationState.notifications
        .forEach(
            notification => {

                fragment.appendChild(
                    createNotificationElement(
                        notification
                    )
                );
            }
        );


    NotificationDOM.list.appendChild(
        fragment
    );


    updateNotificationBadge();
};


/* ============================================================
   141. OPEN NOTIFICATION PANEL
   ============================================================ */

const openNotificationPanel = () => {

    if (
        !NotificationDOM.panel
    ) {
        return;
    }


    NotificationState.isOpen =
        true;


    addClass(
        NotificationDOM.panel,
        "open"
    );


    if (
        NotificationDOM.button
    ) {

        setAttribute(
            NotificationDOM.button,
            "aria-expanded",
            "true"
        );
    }
};


/* ============================================================
   142. CLOSE NOTIFICATION PANEL
   ============================================================ */

const closeNotificationPanel = () => {

    if (
        !NotificationDOM.panel
    ) {
        return;
    }


    NotificationState.isOpen =
        false;


    removeClass(
        NotificationDOM.panel,
        "open"
    );


    if (
        NotificationDOM.button
    ) {

        setAttribute(
            NotificationDOM.button,
            "aria-expanded",
            "false"
        );
    }
};


/* ============================================================
   143. TOGGLE NOTIFICATION PANEL
   ============================================================ */

const toggleNotificationPanel = () => {

    if (
        NotificationState.isOpen
    ) {

        closeNotificationPanel();

    } else {

        openNotificationPanel();
    }
};


/* ============================================================
   144. MARK NOTIFICATION READ
   ============================================================ */

const markNotificationRead = (
    notificationId
) => {

    const notification =
        NotificationState.notifications
            .find(
                item =>
                    item.id ===
                    notificationId
            );


    if (
        !notification
    ) {
        return;
    }


    notification.read =
        true;


    saveNotifications();

    renderNotifications();


    EventBus.emit(
        "notification:read",
        {
            notification
        }
    );
};


/* ============================================================
   145. MARK ALL NOTIFICATIONS READ
   ============================================================ */

const markAllNotificationsRead = () => {

    NotificationState.notifications
        .forEach(
            notification => {

                notification.read =
                    true;
            }
        );


    saveNotifications();

    renderNotifications();


    showToast(
        "All notifications marked as read.",
        "success"
    );


    EventBus.emit(
        "notifications:all-read"
    );
};


/* ============================================================
   146. CLEAR NOTIFICATIONS
   ============================================================ */

const clearNotifications = () => {

    NotificationState.notifications =
        [];


    saveNotifications();

    renderNotifications();


    showToast(
        "Notifications cleared.",
        "success"
    );
};


/* ============================================================
   147. ADD NOTIFICATION
   ============================================================ */

const addNotification = ({
    title =
        "ADOPT SKILL",

    message =
        "",

    type =
        "system",

    timestamp =
        Date.now()
} = {}) => {

    const notification = {

        id:
            generateId(
                "notification"
            ),

        title:
            String(title),

        message:
            String(message),

        type,

        read:
            false,

        timestamp
    };


    NotificationState.notifications.unshift(
        notification
    );


    NotificationState.notifications =
        NotificationState.notifications
            .slice(
                0,
                NOTIFICATION_CONFIG.maxNotifications
            );


    saveNotifications();

    renderNotifications();


    EventBus.emit(
        "notification:added",
        {
            notification
        }
    );


    if (
        !NotificationState.isOpen
    ) {

        showToast(
            title,
            "info"
        );
    }


    return notification;
};


/* ============================================================
   148. INITIALIZE NOTIFICATION BUTTON
   ============================================================ */

const initializeNotificationButton = () => {

    if (
        !NotificationDOM.button
    ) {
        return;
    }


    setAttribute(
        NotificationDOM.button,
        "aria-expanded",
        "false"
    );


    NotificationDOM.button.addEventListener(
        "click",
        event => {

            event.preventDefault();

            event.stopPropagation();

            toggleNotificationPanel();
        }
    );
};


/* ============================================================
   149. NOTIFICATION CLICK OUTSIDE
   ============================================================ */

const initializeNotificationClickOutside = () => {

    document.addEventListener(
        "click",
        event => {

            if (
                !NotificationState.isOpen
            ) {
                return;
            }


            const container =
                NotificationDOM.panel
                    ?.parentElement;


            if (
                container &&
                container.contains(
                    event.target
                )
            ) {
                return;
            }


            closeNotificationPanel();
        }
    );
};


/* ============================================================
   150. INITIALIZE NOTIFICATION ACTIONS
   ============================================================ */

const initializeNotificationActions = () => {

    if (
        NotificationDOM.markAllButton
    ) {

        NotificationDOM.markAllButton.addEventListener(
            "click",
            event => {

                event.preventDefault();

                markAllNotificationsRead();
            }
        );
    }


    if (
        NotificationDOM.clearButton
    ) {

        NotificationDOM.clearButton.addEventListener(
            "click",
            event => {

                event.preventDefault();

                clearNotifications();
            }
        );
    }
};


/* ============================================================
   151. USER SETTINGS
   ============================================================ */

const SETTINGS_CONFIG = Object.freeze({

    storageKey:
        "adopt_skill_settings",

    defaults: {

        theme:
            "dark",

        reducedMotion:
            false,

        compactMode:
            false,

        notifications:
            true,

        sound:
            true,

        language:
            "English"
    }
});


/* ============================================================
   152. SETTINGS STATE
   ============================================================ */

const SettingsState = {

    settings:
        {
            ...SETTINGS_CONFIG.defaults
        }
};


/* ============================================================
   153. LOAD SETTINGS
   ============================================================ */

const loadSettings = () => {

    const saved =
        StorageService.get(
            SETTINGS_CONFIG.storageKey,
            null
        );


    if (
        saved &&
        typeof saved === "object"
    ) {

        SettingsState.settings =
            {
                ...SETTINGS_CONFIG.defaults,
                ...saved
            };
    }


    AppState.settings =
        {
            ...AppState.settings,
            ...SettingsState.settings
        };
};


/* ============================================================
   154. SAVE SETTINGS
   ============================================================ */

const saveSettings = () => {

    StorageService.set(
        SETTINGS_CONFIG.storageKey,
        SettingsState.settings
    );


    AppState.settings =
        {
            ...AppState.settings,
            ...SettingsState.settings
        };


    EventBus.emit(
        "settings:changed",
        {
            settings:
                {
                    ...SettingsState.settings
                }
        }
    );
};


/* ============================================================
   155. APPLY THEME
   ============================================================ */

const applyTheme = (
    theme
) => {

    const root =
        document.documentElement;


    if (
        theme === "light"
    ) {

        root.dataset.theme =
            "light";

    } else {

        root.dataset.theme =
            "dark";
    }


    SettingsState.settings.theme =
        theme;


    saveSettings();
};


/* ============================================================
   156. APPLY REDUCED MOTION
   ============================================================ */

const applyReducedMotion = (
    enabled
) => {

    document.documentElement
        .dataset
        .reducedMotion =
        enabled
            ? "true"
            : "false";


    SettingsState.settings.reducedMotion =
        Boolean(enabled);


    saveSettings();
};


/* ============================================================
   157. APPLY COMPACT MODE
   ============================================================ */

const applyCompactMode = (
    enabled
) => {

    document.documentElement
        .dataset
        .compact =
        enabled
            ? "true"
            : "false";


    SettingsState.settings.compactMode =
        Boolean(enabled);


    saveSettings();
};


/* ============================================================
   158. SETTINGS TOGGLE HELPER
   ============================================================ */

const toggleSetting = (
    settingName
) => {

    if (
        !Object.prototype.hasOwnProperty.call(
            SettingsState.settings,
            settingName
        )
    ) {
        return;
    }


    if (
        typeof SettingsState.settings[settingName] !==
        "boolean"
    ) {
        return;
    }


    SettingsState.settings[settingName] =
        !SettingsState.settings[settingName];


    saveSettings();
};


/* ============================================================
   159. INITIALIZE SETTINGS
   ============================================================ */

const initializeSettings = () => {

    loadSettings();


    applyTheme(
        SettingsState.settings.theme
    );


    document.documentElement
        .dataset
        .reducedMotion =
        SettingsState.settings.reducedMotion
            ? "true"
            : "false";


    document.documentElement
        .dataset
        .compact =
        SettingsState.settings.compactMode
            ? "true"
            : "false";


    Logger.info(
        "User settings initialized."
    );
};


/* ============================================================
   160. PROFILE + NOTIFICATION INITIALIZER
   ============================================================ */

const initializeAccountSystems = () => {

    loadUserProfile();

    cacheProfileDOM();

    renderUserProfile();

    initializeProfileDropdown();

    initializeProfileClickOutside();

    initializeProfileEditing();


    loadNotifications();

    cacheNotificationDOM();

    renderNotifications();

    initializeNotificationButton();

    initializeNotificationClickOutside();

    initializeNotificationActions();


    initializeSettings();


    Logger.info(
        "Account systems initialized."
    );
};


/* ============================================================
   161. ACCOUNT SYSTEM EVENT
   ============================================================ */

EventBus.on(
    "app:initialized",
    () => {

        initializeAccountSystems();
    }
);


/* ============================================================
   162. NEW COURSE NOTIFICATION
   ============================================================ */

EventBus.on(
    "course:started",
    event => {

        const course =
            event?.course;


        if (
            !course
        ) {
            return;
        }


        addNotification({

            title:
                "Course started",

            message:
                `You started ${course.title || "a new course"}.`,

            type:
                "course"
        });
    }
);


/* ============================================================
   163. CERTIFICATE NOTIFICATION
   ============================================================ */

EventBus.on(
    "certificate:earned",
    event => {

        const certificate =
            event?.certificate;


        addNotification({

            title:
                "Certificate earned",

            message:
                certificate?.title ||
                "Congratulations on completing a course!",

            type:
                "certificate"
        });
    }
);


/* ============================================================
   164. ACHIEVEMENT NOTIFICATION
   ============================================================ */

EventBus.on(
    "achievement:unlocked",
    event => {

        addNotification({

            title:
                "Achievement unlocked",

            message:
                event?.achievement?.title ||
                "You unlocked a new achievement.",

            type:
                "achievement"
        });
    }
);


/* ============================================================
   165. DAILY LEARNING NOTIFICATION
   ============================================================ */

const sendDailyLearningNotification = () => {

    const profile =
        ProfileState.profile;


    if (
        !profile
    ) {
        return;
    }


    addNotification({

        title:
            "Daily learning reminder",

        message:
            "Spend a little time learning today and keep your momentum going.",

        type:
            "learning"
    });
};


/* ============================================================
   166. ACCOUNT KEYBOARD SUPPORT
   ============================================================ */

document.addEventListener(
    "keydown",
    event => {

        if (
            event.key !== "Escape"
        ) {
            return;
        }


        closeProfileDropdown();

        closeNotificationPanel();
    }
);


/* ============================================================
   167. PROFILE UPDATE EVENT
   ============================================================ */

EventBus.on(
    "profile:updated",
    () => {

        renderUserProfile();

        showToast(
            "Your profile has been saved.",
            "success"
        );
    }
);


/* ============================================================
   168. SETTINGS UPDATE EVENT
   ============================================================ */

EventBus.on(
    "settings:changed",
    event => {

        const settings =
            event?.settings;


        if (
            !settings
        ) {
            return;
        }


        if (
            settings.reducedMotion
        ) {

            document.documentElement
                .dataset
                .reducedMotion =
                "true";

        } else {

            document.documentElement
                .dataset
                .reducedMotion =
                "false";
        }


        if (
            settings.compactMode
        ) {

            document.documentElement
                .dataset
                .compact =
                "true";

        } else {

            document.documentElement
                .dataset
                .compact =
                "false";
        }
    }
);


/* ============================================================
   169. ACCOUNT DATA EXPORT
   ============================================================ */

const exportAccountData = () => {

    const accountData = {

        profile:
            {
                ...ProfileState.profile
            },

        notifications:
            NotificationState.notifications
                .map(
                    notification => ({
                        ...notification
                    })
                ),

        settings:
            {
                ...SettingsState.settings
            },

        exportedAt:
            new Date().toISOString()
    };


    const json =
        JSON.stringify(
            accountData,
            null,
            2
        );


    const blob =
        new Blob(
            [json],
            {
                type:
                    "application/json"
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const anchor =
        document.createElement(
            "a"
        );


    anchor.href =
        url;


    anchor.download =
        "adopt-skill-account-data.json";


    document.body.appendChild(
        anchor
    );


    anchor.click();

    anchor.remove();


    setTimeout(
        () => {

            URL.revokeObjectURL(
                url
            );

        },
        1000
    );


    showToast(
        "Account data exported.",
        "success"
    );
};


/* ============================================================
   170. ACCOUNT DATA RESET
   ============================================================ */

const resetLocalAccountData = () => {

    const confirmed =
        window.confirm(
            "Reset locally stored ADOPT SKILL account data?"
        );


    if (
        !confirmed
    ) {
        return;
    }


    StorageService.remove(
        PROFILE_CONFIG.storageKey
    );

    StorageService.remove(
        NOTIFICATION_CONFIG.storageKey
    );

    StorageService.remove(
        SETTINGS_CONFIG.storageKey
    );

    StorageService.remove(
        AI_TUTOR_CONFIG.storageKey
    );


    ProfileState.profile =
        {
            ...DEFAULT_USER_PROFILE
        };


    NotificationState.notifications =
        [];


    SettingsState.settings =
        {
            ...SETTINGS_CONFIG.defaults
        };


    AITutorState.messages =
        [];


    renderUserProfile();

    renderNotifications();

    renderAIMessages();


    showToast(
        "Local account data has been reset.",
        "success"
    );
};


/* ============================================================
   171. EXPOSE ACCOUNT API
   ============================================================ */

window.AdoptSkillAccount = Object.freeze({

    getProfile:
        () => ({
            ...ProfileState.profile
        }),

    updateProfile:
        profile => {

            ProfileState.profile =
                {
                    ...ProfileState.profile,
                    ...profile
                };

            saveUserProfile();

            renderUserProfile();
        },

    addNotification,

    markNotificationRead,

    markAllNotificationsRead,

    clearNotifications,

    exportAccountData,

    resetLocalAccountData,

    getSettings:
        () => ({
            ...SettingsState.settings
        }),

    updateSettings:
        updates => {

            SettingsState.settings =
                {
                    ...SettingsState.settings,
                    ...updates
                };

            saveSettings();
        }
});


/* ============================================================
   END OF PART 4
   ============================================================ */

/* ============================================================
   ADOPT SKILL
   SCRIPT.JS — PART 5/10
   COURSE MANAGEMENT ENGINE
   ============================================================

   Features covered in this section:

   01. Course data management
   02. Course rendering
   03. Category filtering
   04. Course searching
   05. Course sorting
   06. Difficulty filtering
   07. Progress tracking
   08. Course completion
   09. Course enrollment
   10. Course statistics
   11. Course card interactions
   12. Empty-state handling
   13. Search highlighting
   14. LocalStorage persistence
   15. Analytics events

   This section is designed to work with the HTML/CSS
   architecture described in the previous parts.
   ============================================================ */

"use strict";

/* ============================================================
   5.1 COURSE DATABASE
   ============================================================ */

const adoptSkillCourses = [
    {
        id: "python-foundations",
        title: "Python Foundations",
        category: "programming",
        categoryName: "Programming",
        icon: "🐍",
        description:
            "Learn Python fundamentals, variables, conditions, loops, functions and basic problem solving.",
        instructor: "ADOPT SKILL",
        difficulty: "beginner",
        difficultyName: "Beginner",
        duration: 24,
        lessons: 48,
        projects: 5,
        rating: 4.9,
        students: 12450,
        progress: 0,
        featured: true,
        certificate: true,
        tags: [
            "python",
            "programming",
            "coding",
            "beginner",
            "development"
        ]
    },

    {
        id: "java-core",
        title: "Java Core Programming",
        category: "programming",
        categoryName: "Programming",
        icon: "☕",
        description:
            "Build strong Java fundamentals with object-oriented programming, collections and exception handling.",
        instructor: "ADOPT SKILL",
        difficulty: "intermediate",
        difficultyName: "Intermediate",
        duration: 32,
        lessons: 64,
        projects: 6,
        rating: 4.8,
        students: 9820,
        progress: 0,
        featured: true,
        certificate: true,
        tags: [
            "java",
            "oop",
            "programming",
            "backend"
        ]
    },

    {
        id: "c-programming",
        title: "C Programming Mastery",
        category: "programming",
        categoryName: "Programming",
        icon: "©",
        description:
            "Understand C programming, memory, pointers, arrays, functions and data structures.",
        instructor: "ADOPT SKILL",
        difficulty: "beginner",
        difficultyName: "Beginner",
        duration: 28,
        lessons: 56,
        projects: 5,
        rating: 4.7,
        students: 8750,
        progress: 0,
        featured: false,
        certificate: true,
        tags: [
            "c",
            "programming",
            "pointers",
            "memory"
        ]
    },

    {
        id: "cpp-development",
        title: "C++ Development",
        category: "programming",
        categoryName: "Programming",
        icon: "⚙️",
        description:
            "Learn modern C++ concepts including classes, STL, algorithms and object-oriented design.",
        instructor: "ADOPT SKILL",
        difficulty: "intermediate",
        difficultyName: "Intermediate",
        duration: 36,
        lessons: 72,
        projects: 7,
        rating: 4.8,
        students: 7430,
        progress: 0,
        featured: false,
        certificate: true,
        tags: [
            "cpp",
            "c++",
            "stl",
            "algorithms"
        ]
    },

    {
        id: "ai-machine-learning",
        title: "Artificial Intelligence & Machine Learning",
        category: "ai",
        categoryName: "AI & ML",
        icon: "🤖",
        description:
            "Explore machine learning concepts, datasets, model training and practical AI applications.",
        instructor: "ADOPT SKILL AI LAB",
        difficulty: "advanced",
        difficultyName: "Advanced",
        duration: 48,
        lessons: 96,
        projects: 10,
        rating: 4.9,
        students: 15600,
        progress: 0,
        featured: true,
        certificate: true,
        tags: [
            "ai",
            "machine learning",
            "ml",
            "python",
            "data science"
        ]
    },

    {
        id: "web-development",
        title: "Modern Web Development",
        category: "web",
        categoryName: "Web Development",
        icon: "🌐",
        description:
            "Build responsive websites using HTML, CSS, JavaScript and modern frontend techniques.",
        instructor: "ADOPT SKILL",
        difficulty: "beginner",
        difficultyName: "Beginner",
        duration: 30,
        lessons: 60,
        projects: 8,
        rating: 4.9,
        students: 18900,
        progress: 0,
        featured: true,
        certificate: true,
        tags: [
            "html",
            "css",
            "javascript",
            "frontend",
            "web"
        ]
    },

    {
        id: "data-science",
        title: "Data Science Fundamentals",
        category: "data",
        categoryName: "Data Science",
        icon: "📊",
        description:
            "Learn data analysis, visualization, statistics and Python-based data science workflows.",
        instructor: "ADOPT SKILL DATA LAB",
        difficulty: "intermediate",
        difficultyName: "Intermediate",
        duration: 40,
        lessons: 80,
        projects: 8,
        rating: 4.8,
        students: 11200,
        progress: 0,
        featured: false,
        certificate: true,
        tags: [
            "data",
            "python",
            "statistics",
            "analytics"
        ]
    },

    {
        id: "cyber-security",
        title: "Cybersecurity Fundamentals",
        category: "security",
        categoryName: "Cybersecurity",
        icon: "🔐",
        description:
            "Learn cybersecurity concepts, secure development practices, networks and digital safety.",
        instructor: "ADOPT SKILL SECURITY LAB",
        difficulty: "intermediate",
        difficultyName: "Intermediate",
        duration: 34,
        lessons: 68,
        projects: 6,
        rating: 4.8,
        students: 8210,
        progress: 0,
        featured: false,
        certificate: true,
        tags: [
            "security",
            "cybersecurity",
            "networks",
            "privacy"
        ]
    },

    {
        id: "cloud-computing",
        title: "Cloud Computing Essentials",
        category: "cloud",
        categoryName: "Cloud",
        icon: "☁️",
        description:
            "Understand cloud computing fundamentals, deployment models, services and scalable applications.",
        instructor: "ADOPT SKILL CLOUD LAB",
        difficulty: "intermediate",
        difficultyName: "Intermediate",
        duration: 26,
        lessons: 52,
        projects: 5,
        rating: 4.7,
        students: 6540,
        progress: 0,
        featured: false,
        certificate: true,
        tags: [
            "cloud",
            "aws",
            "deployment",
            "devops"
        ]
    },

    {
        id: "git-github",
        title: "Git & GitHub",
        category: "tools",
        categoryName: "Developer Tools",
        icon: "🔧",
        description:
            "Master version control, Git workflows, branches, pull requests and collaborative development.",
        instructor: "ADOPT SKILL",
        difficulty: "beginner",
        difficultyName: "Beginner",
        duration: 12,
        lessons: 24,
        projects: 3,
        rating: 4.9,
        students: 14500,
        progress: 0,
        featured: false,
        certificate: true,
        tags: [
            "git",
            "github",
            "version control",
            "development"
        ]
    },

    {
        id: "prompt-engineering",
        title: "AI Prompt Engineering",
        category: "ai",
        categoryName: "AI & ML",
        icon: "✨",
        description:
            "Learn how to design effective prompts, structure AI workflows and improve AI-assisted productivity.",
        instructor: "ADOPT SKILL AI LAB",
        difficulty: "beginner",
        difficultyName: "Beginner",
        duration: 16,
        lessons: 32,
        projects: 4,
        rating: 4.9,
        students: 21300,
        progress: 0,
        featured: true,
        certificate: true,
        tags: [
            "ai",
            "prompt",
            "generative ai",
            "productivity"
        ]
    }
];


/* ============================================================
   5.2 COURSE STATE
   ============================================================ */

const courseState = {
    courses: [...adoptSkillCourses],

    filteredCourses: [...adoptSkillCourses],

    activeCategory: "all",

    activeDifficulty: "all",

    searchQuery: "",

    sortMode: "recommended",

    enrolledCourses: [],

    completedCourses: [],

    currentCourse: null
};


/* ============================================================
   5.3 STORAGE KEYS
   ============================================================ */

const COURSE_STORAGE_KEYS = {
    progress: "adoptSkillCourseProgress",
    enrolled: "adoptSkillEnrolledCourses",
    completed: "adoptSkillCompletedCourses",
    preferences: "adoptSkillCoursePreferences"
};


/* ============================================================
   5.4 SAFE LOCAL STORAGE HELPERS
   ============================================================ */

function readCourseStorage(key, fallback = null) {
    try {
        const storedValue = localStorage.getItem(key);

        if (storedValue === null) {
            return fallback;
        }

        return JSON.parse(storedValue);

    } catch (error) {
        console.warn(
            "ADOPT SKILL: Unable to read local storage.",
            error
        );

        return fallback;
    }
}


function writeCourseStorage(key, value) {
    try {
        localStorage.setItem(
            key,
            JSON.stringify(value)
        );

        return true;

    } catch (error) {
        console.warn(
            "ADOPT SKILL: Unable to save course data.",
            error
        );

        return false;
    }
}


/* ============================================================
   5.5 LOAD COURSE STATE
   ============================================================ */

function loadCourseState() {

    const savedProgress =
        readCourseStorage(
            COURSE_STORAGE_KEYS.progress,
            {}
        );

    const savedEnrolled =
        readCourseStorage(
            COURSE_STORAGE_KEYS.enrolled,
            []
        );

    const savedCompleted =
        readCourseStorage(
            COURSE_STORAGE_KEYS.completed,
            []
        );

    const savedPreferences =
        readCourseStorage(
            COURSE_STORAGE_KEYS.preferences,
            {}
        );


    courseState.enrolledCourses =
        Array.isArray(savedEnrolled)
            ? savedEnrolled
            : [];


    courseState.completedCourses =
        Array.isArray(savedCompleted)
            ? savedCompleted
            : [];


    courseState.activeCategory =
        savedPreferences.category || "all";


    courseState.activeDifficulty =
        savedPreferences.difficulty || "all";


    courseState.sortMode =
        savedPreferences.sort || "recommended";


    courseState.courses =
        courseState.courses.map(course => {

            const savedValue =
                savedProgress[course.id];

            return {
                ...course,
                progress:
                    typeof savedValue === "number"
                        ? Math.min(
                            100,
                            Math.max(
                                0,
                                savedValue
                            )
                        )
                        : course.progress
            };
        });
}


/* ============================================================
   5.6 SAVE COURSE STATE
   ============================================================ */

function saveCourseProgress() {

    const progressData = {};

    courseState.courses.forEach(course => {

        progressData[course.id] =
            course.progress;
    });

    writeCourseStorage(
        COURSE_STORAGE_KEYS.progress,
        progressData
    );
}


function saveEnrollmentState() {

    writeCourseStorage(
        COURSE_STORAGE_KEYS.enrolled,
        courseState.enrolledCourses
    );
}


function saveCompletionState() {

    writeCourseStorage(
        COURSE_STORAGE_KEYS.completed,
        courseState.completedCourses
    );
}


function saveCoursePreferences() {

    writeCourseStorage(
        COURSE_STORAGE_KEYS.preferences,
        {
            category:
                courseState.activeCategory,

            difficulty:
                courseState.activeDifficulty,

            sort:
                courseState.sortMode
        }
    );
}


/* ============================================================
   5.7 FIND COURSE
   ============================================================ */

function findCourse(courseId) {

    return courseState.courses.find(
        course =>
            course.id === courseId
    );
}


/* ============================================================
   5.8 COURSE PROGRESS CALCULATION
   ============================================================ */

function calculateCourseProgress(course) {

    if (!course) {
        return 0;
    }

    return Math.min(
        100,
        Math.max(
            0,
            Number(course.progress) || 0
        )
    );
}


/* ============================================================
   5.9 COURSE ENROLLMENT
   ============================================================ */

function isCourseEnrolled(courseId) {

    return courseState.enrolledCourses
        .includes(courseId);
}


function enrollInCourse(courseId) {

    const course =
        findCourse(courseId);

    if (!course) {
        return false;
    }


    if (
        !courseState.enrolledCourses
            .includes(courseId)
    ) {

        courseState.enrolledCourses.push(
            courseId
        );

        saveEnrollmentState();

        showCourseNotification(
            `${course.title} added to your learning path.`
        );

        trackCourseEvent(
            "course_enrolled",
            course
        );
    }

    return true;
}


/* ============================================================
   5.10 COURSE COMPLETION
   ============================================================ */

function completeCourse(courseId) {

    const course =
        findCourse(courseId);

    if (!course) {
        return false;
    }


    course.progress = 100;


    if (
        !courseState.completedCourses
            .includes(courseId)
    ) {

        courseState.completedCourses.push(
            courseId
        );
    }


    if (
        !courseState.enrolledCourses
            .includes(courseId)
    ) {

        courseState.enrolledCourses.push(
            courseId
        );
    }


    saveCourseProgress();
    saveEnrollmentState();
    saveCompletionState();


    showCourseNotification(
        `Congratulations! You completed ${course.title}.`
    );


    trackCourseEvent(
        "course_completed",
        course
    );


    refreshCourseInterface();

    return true;
}


/* ============================================================
   5.11 UPDATE COURSE PROGRESS
   ============================================================ */

function updateCourseProgress(
    courseId,
    progress
) {

    const course =
        findCourse(courseId);

    if (!course) {
        return false;
    }


    const normalizedProgress =
        Math.min(
            100,
            Math.max(
                0,
                Number(progress) || 0
            )
        );


    course.progress =
        normalizedProgress;


    if (
        normalizedProgress > 0 &&
        !isCourseEnrolled(courseId)
    ) {

        enrollInCourse(courseId);
    }


    if (
        normalizedProgress >= 100
    ) {

        completeCourse(courseId);
    }


    saveCourseProgress();

    refreshCourseInterface();

    return true;
}


/* ============================================================
   5.12 COURSE SEARCH
   ============================================================ */

function courseMatchesSearch(
    course,
    query
) {

    if (!query) {
        return true;
    }


    const normalizedQuery =
        query
            .trim()
            .toLowerCase();


    if (!normalizedQuery) {
        return true;
    }


    const searchableText = [

        course.title,

        course.description,

        course.categoryName,

        course.difficultyName,

        course.instructor,

        ...(course.tags || [])

    ]
        .join(" ")
        .toLowerCase();


    return searchableText
        .includes(normalizedQuery);
}


/* ============================================================
   5.13 CATEGORY FILTER
   ============================================================ */

function courseMatchesCategory(
    course
) {

    if (
        courseState.activeCategory ===
        "all"
    ) {

        return true;
    }


    return (
        course.category ===
        courseState.activeCategory
    );
}


/* ============================================================
   5.14 DIFFICULTY FILTER
   ============================================================ */

function courseMatchesDifficulty(
    course
) {

    if (
        courseState.activeDifficulty ===
        "all"
    ) {

        return true;
    }


    return (
        course.difficulty ===
        courseState.activeDifficulty
    );
}


/* ============================================================
   5.15 COURSE FILTER ENGINE
   ============================================================ */

function filterCourses() {

    let results =
        [...courseState.courses];


    results =
        results.filter(
            course =>
                courseMatchesCategory(
                    course
                )
        );


    results =
        results.filter(
            course =>
                courseMatchesDifficulty(
                    course
                )
        );


    results =
        results.filter(
            course =>
                courseMatchesSearch(
                    course,
                    courseState.searchQuery
                )
        );


    courseState.filteredCourses =
        sortCourses(results);


    renderCourses();

    updateCourseFilterUI();

    updateCourseResultCount();
}


/* ============================================================
   5.16 SORTING ENGINE
   ============================================================ */

function sortCourses(
    courses
) {

    const sorted =
        [...courses];


    switch (
        courseState.sortMode
    ) {

        case "popular":

            return sorted.sort(
                (a, b) =>
                    b.students -
                    a.students
            );


        case "rating":

            return sorted.sort(
                (a, b) =>
                    b.rating -
                    a.rating
            );


        case "shortest":

            return sorted.sort(
                (a, b) =>
                    a.duration -
                    b.duration
            );


        case "longest":

            return sorted.sort(
                (a, b) =>
                    b.duration -
                    a.duration
            );


        case "progress":

            return sorted.sort(
                (a, b) =>
                    b.progress -
                    a.progress
            );


        case "recommended":

        default:

            return sorted.sort(
                (a, b) => {

                    if (
                        a.featured &&
                        !b.featured
                    ) {
                        return -1;
                    }

                    if (
                        !a.featured &&
                        b.featured
                    ) {
                        return 1;
                    }

                    return (
                        b.rating -
                        a.rating
                    );
                }
            );
    }
}


/* ============================================================
   5.17 COURSE CARD GENERATOR
   ============================================================ */

function createCourseCard(
    course
) {

    const progress =
        calculateCourseProgress(
            course
        );


    const enrolled =
        isCourseEnrolled(
            course.id
        );


    const completed =
        courseState.completedCourses
            .includes(course.id);


    const article =
        document.createElement(
            "article"
        );


    article.className =
        "course-card";


    article.dataset.courseId =
        course.id;


    article.dataset.category =
        course.category;


    article.dataset.difficulty =
        course.difficulty;


    article.dataset.progress =
        progress;


    article.innerHTML = `

        <div class="course-card-header">

            <div class="course-icon">
                ${course.icon}
            </div>

            ${
                course.featured
                    ? `
                    <span class="course-featured">
                        FEATURED
                    </span>
                    `
                    : ""
            }

        </div>


        <div class="course-card-body">

            <div class="course-meta">

                <span class="course-category">
                    ${escapeCourseHTML(
                        course.categoryName
                    )}
                </span>

                <span class="course-difficulty">
                    ${escapeCourseHTML(
                        course.difficultyName
                    )}
                </span>

            </div>


            <h3 class="course-title">
                ${highlightCourseSearch(
                    course.title,
                    courseState.searchQuery
                )}
            </h3>


            <p class="course-description">
                ${highlightCourseSearch(
                    course.description,
                    courseState.searchQuery
                )}
            </p>


            <div class="course-stat-row">

                <span>
                    ⏱
                    ${course.duration} hours
                </span>

                <span>
                    📚
                    ${course.lessons} lessons
                </span>

            </div>


            <div class="course-rating">

                <span>
                    ★ ${course.rating}
                </span>

                <span>
                    ${formatCourseNumber(
                        course.students
                    )} learners
                </span>

            </div>


            ${
                enrolled
                    ? `
                    <div class="course-progress">

                        <div class="course-progress-header">

                            <span>
                                ${
                                    completed
                                        ? "Completed"
                                        : "Your Progress"
                                }
                            </span>

                            <strong>
                                ${progress}%
                            </strong>

                        </div>


                        <div class="course-progress-track">

                            <div
                                class="course-progress-fill"
                                style="
                                    width:${progress}%;
                                "
                            ></div>

                        </div>

                    </div>
                    `
                    : ""
            }

        </div>


        <div class="course-card-footer">

            <button
                type="button"
                class="start-course-btn"
                data-course-id="${course.id}"
            >

                ${
                    completed
                        ? "Review Course"
                        : enrolled
                            ? "Continue Course"
                            : "Start Course"
                }

            </button>

        </div>

    `;


    return article;
}


/* ============================================================
   5.18 COURSE RENDERING
   ============================================================ */

function renderCourses() {

    const courseGrid =
        document.querySelector(
            ".course-grid"
        );


    if (!courseGrid) {
        return;
    }


    courseGrid.innerHTML = "";


    if (
        courseState.filteredCourses
            .length === 0
    ) {

        renderCourseEmptyState(
            courseGrid
        );

        return;
    }


    const fragment =
        document.createDocumentFragment();


    courseState.filteredCourses
        .forEach(course => {

            fragment.appendChild(
                createCourseCard(
                    course
                )
            );

        });


    courseGrid.appendChild(
        fragment
    );


    bindCourseCardEvents();
}


/* ============================================================
   5.19 EMPTY COURSE STATE
   ============================================================ */

function renderCourseEmptyState(
    container
) {

    const emptyState =
        document.createElement(
            "div"
        );


    emptyState.className =
        "course-empty-state";


    emptyState.innerHTML = `

        <div class="empty-state-icon">
            🔎
        </div>

        <h3>
            No courses found
        </h3>

        <p>
            Try another search term or
            change your filters.
        </p>

        <button
            type="button"
            class="clear-course-filters"
        >
            Clear Filters
        </button>

    `;


    container.appendChild(
        emptyState
    );


    const clearButton =
        emptyState.querySelector(
            ".clear-course-filters"
        );


    clearButton?.addEventListener(
        "click",
        clearCourseFilters
    );
}


/* ============================================================
   5.20 COURSE CARD EVENTS
   ============================================================ */

function bindCourseCardEvents() {

    const buttons =
        document.querySelectorAll(
            ".start-course-btn"
        );


    buttons.forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const courseId =
                    button.dataset.courseId;


                handleCourseAction(
                    courseId
                );

            }
        );

    });
}


/* ============================================================
   5.21 COURSE ACTION
   ============================================================ */

function handleCourseAction(
    courseId
) {

    const course =
        findCourse(courseId);


    if (!course) {
        return;
    }


    courseState.currentCourse =
        course;


    if (
        !isCourseEnrolled(
            courseId
        )
    ) {

        enrollInCourse(
            courseId
        );

    }


    trackCourseEvent(
        "course_started",
        course
    );


    openCourseExperience(
        course
    );
}


/* ============================================================
   5.22 COURSE EXPERIENCE
   ============================================================ */

function openCourseExperience(
    course
) {

    const existingModal =
        document.querySelector(
            "#courseExperienceModal"
        );


    if (existingModal) {

        populateCourseModal(
            existingModal,
            course
        );

        existingModal.classList.add(
            "open"
        );

        return;
    }


    const modal =
        document.createElement(
            "div"
        );


    modal.id =
        "courseExperienceModal";


    modal.className =
        "course-experience-modal";


    modal.innerHTML = `

        <div class="course-modal-backdrop"></div>

        <div
            class="course-modal-dialog"
            role="dialog"
            aria-modal="true"
        >

            <button
                type="button"
                class="course-modal-close"
                aria-label="Close course"
            >
                ×
            </button>


            <div class="course-modal-content">

                <div class="course-modal-icon">
                    ${course.icon}
                </div>


                <p class="course-modal-category">
                    ${escapeCourseHTML(
                        course.categoryName
                    )}
                </p>


                <h2 class="course-modal-title">
                    ${escapeCourseHTML(
                        course.title
                    )}
                </h2>


                <p class="course-modal-description">
                    ${escapeCourseHTML(
                        course.description
                    )}
                </p>


                <div class="course-modal-stats">

                    <div>
                        <strong>
                            ${course.lessons}
                        </strong>
                        <span>Lessons</span>
                    </div>

                    <div>
                        <strong>
                            ${course.duration}h
                        </strong>
                        <span>Duration</span>
                    </div>

                    <div>
                        <strong>
                            ${course.projects}
                        </strong>
                        <span>Projects</span>
                    </div>

                </div>


                <div class="course-modal-progress">

                    <div class="course-progress-header">

                        <span>
                            Current Progress
                        </span>

                        <strong
                            id="courseModalProgressValue"
                        >
                            ${course.progress}%
                        </strong>

                    </div>


                    <input
                        type="range"
                        id="courseProgressRange"
                        min="0"
                        max="100"
                        value="${course.progress}"
                    />

                </div>


                <div class="course-modal-actions">

                    <button
                        type="button"
                        class="course-primary-action"
                        id="courseLessonButton"
                    >
                        Open Learning Path
                    </button>


                    <button
                        type="button"
                        class="course-secondary-action"
                        id="courseCompleteButton"
                    >
                        Mark Complete
                    </button>

                </div>

            </div>

        </div>

    `;


    document.body.appendChild(
        modal
    );


    bindCourseModalEvents(
        modal
    );


    modal.classList.add(
        "open"
    );


    document.body.classList.add(
        "course-modal-open"
    );
}


/* ============================================================
   5.23 COURSE MODAL EVENTS
   ============================================================ */

function bindCourseModalEvents(
    modal
) {

    const closeButton =
        modal.querySelector(
            ".course-modal-close"
        );


    const backdrop =
        modal.querySelector(
            ".course-modal-backdrop"
        );


    const progressRange =
        modal.querySelector(
            "#courseProgressRange"
        );


    const progressValue =
        modal.querySelector(
            "#courseModalProgressValue"
        );


    const completeButton =
        modal.querySelector(
            "#courseCompleteButton"
        );


    const lessonButton =
        modal.querySelector(
            "#courseLessonButton"
        );


    const closeModal =
        () => {

            modal.classList.remove(
                "open"
            );

            document.body.classList.remove(
                "course-modal-open"
            );
        };


    closeButton?.addEventListener(
        "click",
        closeModal
    );


    backdrop?.addEventListener(
        "click",
        closeModal
    );


    progressRange?.addEventListener(
        "input",
        event => {

            const value =
                Number(
                    event.target.value
                );


            progressValue.textContent =
                `${value}%`;


            if (
                courseState.currentCourse
            ) {

                courseState.currentCourse
                    .progress =
                    value;

                saveCourseProgress();
            }
        }
    );


    completeButton?.addEventListener(
        "click",
        () => {

            if (
                courseState.currentCourse
            ) {

                completeCourse(
                    courseState.currentCourse.id
                );

                closeModal();
            }
        }
    );


    lessonButton?.addEventListener(
        "click",
        () => {

            if (
                courseState.currentCourse
            ) {

                showCourseNotification(
                    "Learning path opened."
                );

                trackCourseEvent(
                    "learning_path_opened",
                    courseState.currentCourse
                );
            }
        }
    );
}


/* ============================================================
   5.24 POPULATE EXISTING COURSE MODAL
   ============================================================ */

function populateCourseModal(
    modal,
    course
) {

    const title =
        modal.querySelector(
            ".course-modal-title"
        );


    const description =
        modal.querySelector(
            ".course-modal-description"
        );


    const progressRange =
        modal.querySelector(
            "#courseProgressRange"
        );


    const progressValue =
        modal.querySelector(
            "#courseModalProgressValue"
        );


    if (title) {

        title.textContent =
            course.title;
    }


    if (description) {

        description.textContent =
            course.description;
    }


    if (progressRange) {

        progressRange.value =
            course.progress;
    }


    if (progressValue) {

        progressValue.textContent =
            `${course.progress}%`;
    }
}


/* ============================================================
   5.25 SEARCH INPUT
   ============================================================ */

function initializeCourseSearch() {

    const searchInputs =
        document.querySelectorAll(
            ".course-search, #courseSearch, [data-course-search]"
        );


    searchInputs.forEach(input => {

        input.addEventListener(
            "input",
            event => {

                courseState.searchQuery =
                    event.target.value
                        .trim()
                        .toLowerCase();


                filterCourses();
            }
        );

    });
}


/* ============================================================
   5.26 CATEGORY FILTER BUTTONS
   ============================================================ */

function initializeCategoryFilters() {

    const filterButtons =
        document.querySelectorAll(
            ".course-filter-bar [data-category]"
        );


    filterButtons.forEach(button => {

        button.addEventListener(
            "click",
            () => {

                courseState.activeCategory =
                    button.dataset.category ||
                    "all";


                saveCoursePreferences();

                filterCourses();

                trackCourseEvent(
                    "course_category_filter",
                    {
                        category:
                            courseState.activeCategory
                    }
                );

            }
        );

    });
}


/* ============================================================
   5.27 DIFFICULTY FILTER BUTTONS
   ============================================================ */

function initializeDifficultyFilters() {

    const buttons =
        document.querySelectorAll(
            "[data-difficulty]"
        );


    buttons.forEach(button => {

        button.addEventListener(
            "click",
            () => {

                courseState.activeDifficulty =
                    button.dataset.difficulty ||
                    "all";


                saveCoursePreferences();

                filterCourses();

            }
        );

    });
}


/* ============================================================
   5.28 SORT SELECT
   ============================================================ */

function initializeCourseSorting() {

    const sortControls =
        document.querySelectorAll(
            ".course-sort, #courseSort, [data-course-sort]"
        );


    sortControls.forEach(control => {

        control.addEventListener(
            "change",
            event => {

                courseState.sortMode =
                    event.target.value ||
                    "recommended";


                saveCoursePreferences();

                filterCourses();

            }
        );

    });
}


/* ============================================================
   5.29 UPDATE FILTER UI
   ============================================================ */

function updateCourseFilterUI() {

    const categoryButtons =
        document.querySelectorAll(
            ".course-filter-bar [data-category]"
        );


    categoryButtons.forEach(button => {

        const isActive =
            button.dataset.category ===
            courseState.activeCategory;


        button.classList.toggle(
            "active",
            isActive
        );


        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );

    });


    const difficultyButtons =
        document.querySelectorAll(
            "[data-difficulty]"
        );


    difficultyButtons.forEach(button => {

        const isActive =
            button.dataset.difficulty ===
            courseState.activeDifficulty;


        button.classList.toggle(
            "active",
            isActive
        );

    });
}


/* ============================================================
   5.30 RESULT COUNT
   ============================================================ */

function updateCourseResultCount() {

    const counters =
        document.querySelectorAll(
            ".course-result-count, [data-course-result-count]"
        );


    counters.forEach(counter => {

        counter.textContent =
            `${courseState.filteredCourses.length} course${
                courseState.filteredCourses.length === 1
                    ? ""
                    : "s"
            }`;

    });
}


/* ============================================================
   5.31 CLEAR FILTERS
   ============================================================ */

function clearCourseFilters() {

    courseState.activeCategory =
        "all";


    courseState.activeDifficulty =
        "all";


    courseState.searchQuery =
        "";


    courseState.sortMode =
        "recommended";


    document
        .querySelectorAll(
            ".course-search, #courseSearch, [data-course-search]"
        )
        .forEach(input => {

            input.value = "";

        });


    document
        .querySelectorAll(
            ".course-sort, #courseSort, [data-course-sort]"
        )
        .forEach(select => {

            select.value =
                "recommended";

        });


    saveCoursePreferences();

    filterCourses();
}


/* ============================================================
   5.32 SEARCH HIGHLIGHTING
   ============================================================ */

function highlightCourseSearch(
    text,
    query
) {

    const safeText =
        escapeCourseHTML(
            text
        );


    if (!query) {
        return safeText;
    }


    const safeQuery =
        escapeCourseHTML(
            query
        );


    if (!safeQuery) {
        return safeText;
    }


    const expression =
        new RegExp(
            `(${escapeRegExp(
                safeQuery
            )})`,
            "gi"
        );


    return safeText.replace(
        expression,
        "<mark>$1</mark>"
    );
}


/* ============================================================
   5.33 HTML ESCAPING
   ============================================================ */

function escapeCourseHTML(
    value
) {

    return String(
        value ?? ""
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );
}


/* ============================================================
   5.34 REGEX ESCAPING
   ============================================================ */

function escapeRegExp(
    value
) {

    return String(value)
        .replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );
}


/* ============================================================
   5.35 NUMBER FORMATTER
   ============================================================ */

function formatCourseNumber(
    value
) {

    return new Intl.NumberFormat(
        "en-IN",
        {
            notation: "compact",
            maximumFractionDigits: 1
        }
    ).format(
        Number(value) || 0
    );
}


/* ============================================================
   5.36 COURSE NOTIFICATION
   ============================================================ */

function showCourseNotification(
    message
) {

    let notification =
        document.querySelector(
            "#courseNotification"
        );


    if (!notification) {

        notification =
            document.createElement(
                "div"
            );


        notification.id =
            "courseNotification";


        notification.className =
            "course-notification";


        document.body.appendChild(
            notification
        );
    }


    notification.textContent =
        message;


    notification.classList.add(
        "visible"
    );


    clearTimeout(
        notification._hideTimer
    );


    notification._hideTimer =
        setTimeout(
            () => {

                notification.classList.remove(
                    "visible"
                );

            },
            3500
        );
}


/* ============================================================
   5.37 COURSE STATISTICS
   ============================================================ */

function getCourseStatistics() {

    const courses =
        courseState.courses;


    const enrolled =
        courses.filter(
            course =>
                isCourseEnrolled(
                    course.id
                )
        );


    const completed =
        courses.filter(
            course =>
                courseState.completedCourses
                    .includes(course.id)
        );


    const totalProgress =
        courses.reduce(
            (total, course) =>
                total +
                calculateCourseProgress(
                    course
                ),
            0
        );


    const averageProgress =
        courses.length
            ? Math.round(
                totalProgress /
                courses.length
            )
            : 0;


    return {

        totalCourses:
            courses.length,

        enrolledCourses:
            enrolled.length,

        completedCourses:
            completed.length,

        averageProgress,

        availableHours:
            courses.reduce(
                (total, course) =>
                    total +
                    course.duration,
                0
            ),

        totalLessons:
            courses.reduce(
                (total, course) =>
                    total +
                    course.lessons,
                0
            )
    };
}


/* ============================================================
   5.38 UPDATE DASHBOARD STATISTICS
   ============================================================ */

function updateCourseStatistics() {

    const statistics =
        getCourseStatistics();


    const mappings = {

        ".total-courses":
            statistics.totalCourses,

        "[data-stat='courses']":
            statistics.totalCourses,

        ".enrolled-courses":
            statistics.enrolledCourses,

        "[data-stat='enrolled']":
            statistics.enrolledCourses,

        ".completed-courses":
            statistics.completedCourses,

        "[data-stat='completed']":
            statistics.completedCourses,

        ".average-progress":
            `${statistics.averageProgress}%`,

        "[data-stat='progress']":
            `${statistics.averageProgress}%`
    };


    Object.entries(
        mappings
    ).forEach(
        ([selector, value]) => {

            document
                .querySelectorAll(
                    selector
                )
                .forEach(element => {

                    element.textContent =
                        value;

                });

        }
    );
}


/* ============================================================
   5.39 REFRESH COURSE INTERFACE
   ============================================================ */

function refreshCourseInterface() {

    filterCourses();

    updateCourseStatistics();
}


/* ============================================================
   5.40 ANALYTICS TRACKING
   ============================================================ */

function trackCourseEvent(
    eventName,
    course
) {

    if (
        typeof window.gtag !==
        "function"
    ) {
        return;
    }


    const eventData =
        course?.id
            ? {
                course_id:
                    course.id,

                course_name:
                    course.title,

                course_category:
                    course.category
            }
            : course;


    window.gtag(
        "event",
        eventName,
        eventData
    );
}


/* ============================================================
   5.41 INITIALIZE COURSE ENGINE
   ============================================================ */

function initializeCourseEngine() {

    loadCourseState();

    initializeCourseSearch();

    initializeCategoryFilters();

    initializeDifficultyFilters();

    initializeCourseSorting();

    filterCourses();

    updateCourseStatistics();
}


/* ============================================================
   5.42 DOM READY INTEGRATION
   ============================================================ */

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeCourseEngine,
        {
            once: true
        }
    );

} else {

    initializeCourseEngine();
}


/* ============================================================
   5.43 PUBLIC COURSE API
   ============================================================ */

/*
   These functions are exposed so that other parts
   of script.js can interact with the course engine.

   Example:

   window.AdoptSkillCourses
       .start("python-foundations");

   window.AdoptSkillCourses
       .progress("python-foundations", 50);
*/

window.AdoptSkillCourses = {

    getAll() {

        return [
            ...courseState.courses
        ];
    },


    getFiltered() {

        return [
            ...courseState.filteredCourses
        ];
    },


    getById(courseId) {

        return findCourse(
            courseId
        );
    },


    search(query) {

        courseState.searchQuery =
            String(
                query || ""
            )
                .trim()
                .toLowerCase();


        filterCourses();
    },


    filterCategory(category) {

        courseState.activeCategory =
            category || "all";


        filterCourses();
    },


    filterDifficulty(
        difficulty
    ) {

        courseState.activeDifficulty =
            difficulty || "all";


        filterCourses();
    },


    sort(mode) {

        courseState.sortMode =
            mode || "recommended";


        filterCourses();
    },


    start(courseId) {

        handleCourseAction(
            courseId
        );
    },


    enroll(courseId) {

        return enrollInCourse(
            courseId
        );
    },


    progress(
        courseId,
        value
    ) {

        return updateCourseProgress(
            courseId,
            value
        );
    },


    complete(courseId) {

        return completeCourse(
            courseId
        );
    },


    statistics() {

        return getCourseStatistics();
    },


    resetFilters() {

        clearCourseFilters();
    }

};


/* ============================================================
   END OF PART 5
   ============================================================ */
/* ============================================================
   ADOPT SKILL — SCRIPT.JS
   PART 6 — AI TUTOR / CHAT ENGINE

   Features:
   ------------------------------------------------------------
   1. AI Tutor open/close
   2. Chat message rendering
   3. User message handling
   4. AI response handling
   5. Typing animation
   6. Quick prompts
   7. Chat history
   8. LocalStorage persistence
   9. Clear conversation
   10. Loading state
   11. Error state
   12. Enter-to-send
   13. Shift+Enter for newline
   14. Character counter
   15. Auto-scroll
   16. Abort/cancel request
   17. Retry failed requests
   18. Conversation export
   19. Accessibility helpers
   20. Backend/API integration structure

   IMPORTANT:
   ------------------------------------------------------------
   Never expose private API keys in frontend JavaScript.
   Frontend -> YOUR BACKEND -> AI SERVICE
   ============================================================ */

(() => {
    "use strict";

    /* =========================================================
       SECTION 1 — CONFIGURATION
       ========================================================= */

    const AI_CONFIG = {
        endpoint: "/api/ai",

        model: "default",

        maxMessageLength: 4000,

        maxHistoryMessages: 30,

        typingSpeed: 12,

        requestTimeout: 45000,

        storageKey: "adoptSkill_aiTutor_history",

        userStorageKey: "adoptSkill_user",

        defaultUserName: "Learner"
    };


    /* =========================================================
       SECTION 2 — APPLICATION STATE
       ========================================================= */

    const aiState = {
        isOpen: false,

        isLoading: false,

        isTyping: false,

        messages: [],

        currentRequest: null,

        currentAbortController: null,

        lastFailedMessage: null,

        initialized: false
    };


    /* =========================================================
       SECTION 3 — DOM REFERENCES
       ========================================================= */

    const elements = {
        widget: null,

        button: null,

        chatWindow: null,

        closeButton: null,

        messagesContainer: null,

        input: null,

        sendButton: null,

        typingIndicator: null,

        quickPrompts: null,

        clearButton: null,

        historyButton: null,

        exportButton: null,

        characterCounter: null,

        stopButton: null,

        retryButton: null,

        status: null
    };


    /* =========================================================
       SECTION 4 — DOM INITIALIZATION
       ========================================================= */

    function cacheElements() {
        elements.widget =
            document.querySelector("#aiTutorWidget");

        elements.button =
            document.querySelector(".ai-tutor-button");

        elements.chatWindow =
            document.querySelector(".ai-chat-window");

        elements.closeButton =
            document.querySelector(".ai-chat-close");

        elements.messagesContainer =
            document.querySelector(".ai-chat-messages");

        elements.input =
            document.querySelector(".ai-chat-input");

        elements.sendButton =
            document.querySelector(".ai-send-button");

        elements.typingIndicator =
            document.querySelector(".ai-typing-indicator");

        elements.quickPrompts =
            document.querySelector(".ai-quick-prompts");

        elements.clearButton =
            document.querySelector(".ai-clear-chat");

        elements.historyButton =
            document.querySelector(".ai-chat-history");

        elements.exportButton =
            document.querySelector(".ai-export-chat");

        elements.characterCounter =
            document.querySelector(".ai-character-counter");

        elements.stopButton =
            document.querySelector(".ai-stop-button");

        elements.retryButton =
            document.querySelector(".ai-retry-button");

        elements.status =
            document.querySelector(".ai-chat-status");
    }


    /* =========================================================
       SECTION 5 — SAFE ELEMENT CHECK
       ========================================================= */

    function hasChatInterface() {
        return Boolean(
            elements.chatWindow &&
            elements.messagesContainer
        );
    }


    /* =========================================================
       SECTION 6 — UNIQUE MESSAGE IDs
       ========================================================= */

    function createMessageId() {
        return [
            "msg",
            Date.now(),
            Math.random()
                .toString(36)
                .slice(2, 9)
        ].join("-");
    }


    /* =========================================================
       SECTION 7 — MESSAGE OBJECT
       ========================================================= */

    function createMessage(role, content) {
        return {
            id: createMessageId(),

            role,

            content,

            timestamp: new Date().toISOString()
        };
    }


    /* =========================================================
       SECTION 8 — LOCAL STORAGE
       ========================================================= */

    function loadChatHistory() {
        try {
            const stored =
                localStorage.getItem(
                    AI_CONFIG.storageKey
                );

            if (!stored) {
                return [];
            }

            const parsed = JSON.parse(stored);

            if (!Array.isArray(parsed)) {
                return [];
            }

            return parsed
                .filter(message => {
                    return (
                        message &&
                        typeof message.role === "string" &&
                        typeof message.content === "string"
                    );
                })
                .slice(
                    -AI_CONFIG.maxHistoryMessages
                );
        } catch (error) {
            console.warn(
                "ADOPT SKILL: Unable to load AI history.",
                error
            );

            return [];
        }
    }


    /* =========================================================
       SECTION 9 — SAVE CHAT HISTORY
       ========================================================= */

    function saveChatHistory() {
        try {
            const history =
                aiState.messages.slice(
                    -AI_CONFIG.maxHistoryMessages
                );

            localStorage.setItem(
                AI_CONFIG.storageKey,
                JSON.stringify(history)
            );
        } catch (error) {
            console.warn(
                "ADOPT SKILL: Unable to save AI history.",
                error
            );
        }
    }


    /* =========================================================
       SECTION 10 — CLEAR CHAT HISTORY
       ========================================================= */

    function clearChatHistory() {
        aiState.messages = [];

        aiState.lastFailedMessage = null;

        try {
            localStorage.removeItem(
                AI_CONFIG.storageKey
            );
        } catch (error) {
            console.warn(
                "ADOPT SKILL: Unable to clear history.",
                error
            );
        }

        renderMessages();

        addWelcomeMessage();
    }


    /* =========================================================
       SECTION 11 — USER NAME
       ========================================================= */

    function getUserName() {
        try {
            const stored =
                localStorage.getItem(
                    AI_CONFIG.userStorageKey
                );

            if (!stored) {
                return AI_CONFIG.defaultUserName;
            }

            const user = JSON.parse(stored);

            if (
                user &&
                typeof user.name === "string" &&
                user.name.trim()
            ) {
                return user.name.trim();
            }
        } catch (error) {
            console.warn(
                "Unable to read user profile.",
                error
            );
        }

        return AI_CONFIG.defaultUserName;
    }


    /* =========================================================
       SECTION 12 — WELCOME MESSAGE
       ========================================================= */

    function addWelcomeMessage() {
        if (aiState.messages.length > 0) {
            return;
        }

        const name = getUserName();

        const welcome = createMessage(
            "assistant",
            `Hello ${name}! 👋\n\nI'm your ADOPT SKILL AI Tutor. Ask me about programming, mathematics, AI, science, languages, or your current course.`
        );

        aiState.messages.push(welcome);

        saveChatHistory();

        renderMessages();
    }


    /* =========================================================
       SECTION 13 — OPEN AI TUTOR
       ========================================================= */

    function openAITutor() {
        if (!hasChatInterface()) {
            return;
        }

        aiState.isOpen = true;

        elements.chatWindow.classList.add("open");

        if (elements.widget) {
            elements.widget.classList.add("active");
        }

        if (elements.button) {
            elements.button.setAttribute(
                "aria-expanded",
                "true"
            );
        }

        if (elements.input) {
            window.setTimeout(() => {
                elements.input.focus();
            }, 150);
        }
    }


    /* =========================================================
       SECTION 14 — CLOSE AI TUTOR
       ========================================================= */

    function closeAITutor() {
        if (!hasChatInterface()) {
            return;
        }

        aiState.isOpen = false;

        elements.chatWindow.classList.remove("open");

        if (elements.widget) {
            elements.widget.classList.remove("active");
        }

        if (elements.button) {
            elements.button.setAttribute(
                "aria-expanded",
                "false"
            );
        }
    }


    /* =========================================================
       SECTION 15 — TOGGLE AI TUTOR
       ========================================================= */

    function toggleAITutor() {
        if (aiState.isOpen) {
            closeAITutor();
        } else {
            openAITutor();
        }
    }


    /* =========================================================
       SECTION 16 — ESCAPE HTML
       ========================================================= */

    function escapeHTML(value) {
        const div = document.createElement("div");

        div.textContent = value;

        return div.innerHTML;
    }


    /* =========================================================
       SECTION 17 — SIMPLE MARKDOWN
       ========================================================= */

    function formatAssistantText(text) {
        let safe = escapeHTML(text);

        safe = safe.replace(
            /\*\*(.*?)\*\*/g,
            "<strong>$1</strong>"
        );

        safe = safe.replace(
            /`([^`]+)`/g,
            "<code>$1</code>"
        );

        safe = safe.replace(
            /\n/g,
            "<br>"
        );

        return safe;
    }


    /* =========================================================
       SECTION 18 — MESSAGE HTML
       ========================================================= */

    function createMessageElement(message) {
        const article =
            document.createElement("article");

        article.className =
            `ai-message ai-message-${message.role}`;

        article.dataset.messageId =
            message.id;

        const avatar =
            document.createElement("div");

        avatar.className =
            "ai-message-avatar";

        avatar.textContent =
            message.role === "user"
                ? "U"
                : "AI";

        const body =
            document.createElement("div");

        body.className =
            "ai-message-body";

        const content =
            document.createElement("div");

        content.className =
            "ai-message-content";

        if (message.role === "assistant") {
            content.innerHTML =
                formatAssistantText(
                    message.content
                );
        } else {
            content.textContent =
                message.content;
        }

        const time =
            document.createElement("time");

        time.className =
            "ai-message-time";

        time.textContent =
            formatMessageTime(
                message.timestamp
            );

        body.appendChild(content);

        body.appendChild(time);

        article.appendChild(avatar);

        article.appendChild(body);

        return article;
    }


    /* =========================================================
       SECTION 19 — FORMAT TIME
       ========================================================= */

    function formatMessageTime(timestamp) {
        try {
            const date =
                new Date(timestamp);

            return date.toLocaleTimeString(
                [],
                {
                    hour: "2-digit",
                    minute: "2-digit"
                }
            );
        } catch {
            return "";
        }
    }


    /* =========================================================
       SECTION 20 — RENDER MESSAGES
       ========================================================= */

    function renderMessages() {
        if (!elements.messagesContainer) {
            return;
        }

        elements.messagesContainer.innerHTML = "";

        aiState.messages.forEach(message => {
            const element =
                createMessageElement(message);

            elements.messagesContainer.appendChild(
                element
            );
        });

        scrollChatToBottom();
    }


    /* =========================================================
       SECTION 21 — SCROLL CHAT
       ========================================================= */

    function scrollChatToBottom() {
        if (!elements.messagesContainer) {
            return;
        }

        requestAnimationFrame(() => {
            elements.messagesContainer.scrollTo({
                top:
                    elements.messagesContainer.scrollHeight,

                behavior: "smooth"
            });
        });
    }


    /* =========================================================
       SECTION 22 — TYPING INDICATOR
       ========================================================= */

    function showTypingIndicator() {
        if (!elements.typingIndicator) {
            return;
        }

        elements.typingIndicator.classList.add(
            "visible"
        );

        elements.typingIndicator.setAttribute(
            "aria-hidden",
            "false"
        );

        scrollChatToBottom();
    }


    /* =========================================================
       SECTION 23 — HIDE TYPING INDICATOR
       ========================================================= */

    function hideTypingIndicator() {
        if (!elements.typingIndicator) {
            return;
        }

        elements.typingIndicator.classList.remove(
            "visible"
        );

        elements.typingIndicator.setAttribute(
            "aria-hidden",
            "true"
        );
    }


    /* =========================================================
       SECTION 24 — TYPING EFFECT
       ========================================================= */

    async function typeAssistantMessage(
        messageElement,
        text
    ) {
        if (!messageElement) {
            return;
        }

        aiState.isTyping = true;

        const content =
            messageElement.querySelector(
                ".ai-message-content"
            );

        if (!content) {
            return;
        }

        content.innerHTML = "";

        const cursor =
            document.createElement("span");

        cursor.className =
            "ai-typing-cursor";

        content.appendChild(cursor);

        for (
            let index = 0;
            index < text.length;
            index++
        ) {
            if (!aiState.isTyping) {
                break;
            }

            const currentText =
                text.slice(0, index + 1);

            content.innerHTML =
                formatAssistantText(
                    currentText
                );

            content.appendChild(cursor);

            if (index % 4 === 0) {
                scrollChatToBottom();
            }

            await delay(
                AI_CONFIG.typingSpeed
            );
        }

        cursor.remove();

        content.innerHTML =
            formatAssistantText(text);

        aiState.isTyping = false;

        scrollChatToBottom();
    }


    /* =========================================================
       SECTION 25 — DELAY HELPER
       ========================================================= */

    function delay(milliseconds) {
        return new Promise(resolve => {
            window.setTimeout(
                resolve,
                milliseconds
            );
        });
    }


    /* =========================================================
       SECTION 26 — ADD USER MESSAGE
       ========================================================= */

    function addUserMessage(text) {
        const message =
            createMessage(
                "user",
                text
            );

        aiState.messages.push(message);

        trimConversation();

        saveChatHistory();

        renderMessages();

        return message;
    }


    /* =========================================================
       SECTION 27 — ADD ASSISTANT MESSAGE
       ========================================================= */

    function addAssistantMessage(text) {
        const message =
            createMessage(
                "assistant",
                text
            );

        aiState.messages.push(message);

        trimConversation();

        saveChatHistory();

        return message;
    }


    /* =========================================================
       SECTION 28 — LIMIT HISTORY
       ========================================================= */

    function trimConversation() {
        if (
            aiState.messages.length >
            AI_CONFIG.maxHistoryMessages
        ) {
            aiState.messages =
                aiState.messages.slice(
                    -AI_CONFIG.maxHistoryMessages
                );
        }
    }


    /* =========================================================
       SECTION 29 — INPUT VALIDATION
       ========================================================= */

    function validateMessage(text) {
        const value =
            text.trim();

        if (!value) {
            return {
                valid: false,
                reason: "Please enter a message."
            };
        }

        if (
            value.length >
            AI_CONFIG.maxMessageLength
        ) {
            return {
                valid: false,
                reason:
                    `Message is too long. Maximum ${AI_CONFIG.maxMessageLength} characters.`
            };
        }

        return {
            valid: true,
            value
        };
    }


    /* =========================================================
       SECTION 30 — CHARACTER COUNTER
       ========================================================= */

    function updateCharacterCounter() {
        if (
            !elements.input ||
            !elements.characterCounter
        ) {
            return;
        }

        const length =
            elements.input.value.length;

        elements.characterCounter.textContent =
            `${length}/${AI_CONFIG.maxMessageLength}`;

        if (
            length >
            AI_CONFIG.maxMessageLength * 0.9
        ) {
            elements.characterCounter.classList.add(
                "warning"
            );
        } else {
            elements.characterCounter.classList.remove(
                "warning"
            );
        }
    }


    /* =========================================================
       SECTION 31 — LOADING STATE
       ========================================================= */

    function setLoadingState(isLoading) {
        aiState.isLoading = isLoading;

        if (elements.sendButton) {
            elements.sendButton.disabled =
                isLoading;
        }

        if (elements.input) {
            elements.input.disabled =
                isLoading;
        }

        if (elements.stopButton) {
            elements.stopButton.hidden =
                !isLoading;
        }

        if (isLoading) {
            showTypingIndicator();
        } else {
            hideTypingIndicator();
        }
    }


    /* =========================================================
       SECTION 32 — STATUS MESSAGE
       ========================================================= */

    function setChatStatus(message) {
        if (!elements.status) {
            return;
        }

        elements.status.textContent =
            message || "";
    }


    /* =========================================================
       SECTION 33 — BUILD API PAYLOAD
       ========================================================= */

    function buildAIPayload(userMessage) {
        return {
            message: userMessage,

            conversation: aiState.messages
                .slice(
                    -AI_CONFIG.maxHistoryMessages
                )
                .map(message => ({
                    role: message.role,

                    content: message.content
                })),

            context: {
                application:
                    "ADOPT SKILL",

                page:
                    window.location.pathname,

                timestamp:
                    new Date().toISOString()
            }
        };
    }


    /* =========================================================
       SECTION 34 — API REQUEST
       ========================================================= */

    async function requestAIResponse(
        userMessage
    ) {
        if (aiState.currentAbortController) {
            aiState.currentAbortController.abort();
        }

        const controller =
            new AbortController();

        aiState.currentAbortController =
            controller;

        const timeout =
            window.setTimeout(() => {
                controller.abort();
            }, AI_CONFIG.requestTimeout);

        try {
            const payload =
                buildAIPayload(
                    userMessage
                );

            const response =
                await fetch(
                    AI_CONFIG.endpoint,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json",

                            "Accept":
                                "application/json"
                        },

                        body:
                            JSON.stringify(
                                payload
                            ),

                        signal:
                            controller.signal
                    }
                );

            if (!response.ok) {
                throw new Error(
                    `AI service returned HTTP ${response.status}.`
                );
            }

            const data =
                await response.json();

            const answer =
                extractAIAnswer(data);

            if (!answer) {
                throw new Error(
                    "AI service returned an empty response."
                );
            }

            return answer;
        } finally {
            window.clearTimeout(timeout);

            if (
                aiState.currentAbortController ===
                controller
            ) {
                aiState.currentAbortController =
                    null;
            }
        }
    }


    /* =========================================================
       SECTION 35 — EXTRACT AI ANSWER
       ========================================================= */

    function extractAIAnswer(data) {
        if (!data) {
            return "";
        }

        if (
            typeof data.answer === "string"
        ) {
            return data.answer.trim();
        }

        if (
            typeof data.response === "string"
        ) {
            return data.response.trim();
        }

        if (
            typeof data.message === "string"
        ) {
            return data.message.trim();
        }

        if (
            data.data &&
            typeof data.data.answer === "string"
        ) {
            return data.data.answer.trim();
        }

        return "";
    }


    /* =========================================================
       SECTION 36 — FALLBACK RESPONSE
       ========================================================= */

    function getOfflineFallback() {
        return (
            "I can't connect to the AI service right now. " +
            "Please check your internet connection or try again later."
        );
    }


    /* =========================================================
       SECTION 37 — SEND MESSAGE
       ========================================================= */

    async function sendMessage(rawText) {
        if (aiState.isLoading) {
            return;
        }

        const validation =
            validateMessage(rawText);

        if (!validation.valid) {
            setChatStatus(
                validation.reason
            );

            return;
        }

        const text =
            validation.value;

        if (elements.input) {
            elements.input.value = "";

            updateCharacterCounter();
        }

        setChatStatus("");

        addUserMessage(text);

        setLoadingState(true);

        try {
            const answer =
                await requestAIResponse(
                    text
                );

            setLoadingState(false);

            const assistantMessage =
                addAssistantMessage(
                    answer
                );

            renderMessages();

            const messageElement =
                elements.messagesContainer
                    ?.querySelector(
                        `[data-message-id="${assistantMessage.id}"]`
                    );

            if (messageElement) {
                await typeAssistantMessage(
                    messageElement,
                    answer
                );
            }

            saveChatHistory();
        } catch (error) {
            setLoadingState(false);

            handleAIError(
                error,
                text
            );
        }
    }


    /* =========================================================
       SECTION 38 — ERROR HANDLING
       ========================================================= */

    function handleAIError(
        error,
        originalMessage
    ) {
        console.error(
            "ADOPT SKILL AI Tutor error:",
            error
        );

        aiState.lastFailedMessage =
            originalMessage;

        if (
            error.name === "AbortError"
        ) {
            setChatStatus(
                "AI request cancelled."
            );

            return;
        }

        setChatStatus(
            "Unable to reach the AI Tutor."
        );

        const errorMessage =
            createMessage(
                "assistant",
                getOfflineFallback()
            );

        aiState.messages.push(
            errorMessage
        );

        renderMessages();

        showRetryButton();
    }


    /* =========================================================
       SECTION 39 — RETRY BUTTON
       ========================================================= */

    function showRetryButton() {
        if (!elements.retryButton) {
            return;
        }

        elements.retryButton.hidden =
            false;
    }


    /* =========================================================
       SECTION 40 — HIDE RETRY BUTTON
       ========================================================= */

    function hideRetryButton() {
        if (!elements.retryButton) {
            return;
        }

        elements.retryButton.hidden =
            true;
    }


    /* =========================================================
       SECTION 41 — RETRY LAST REQUEST
       ========================================================= */

    async function retryLastMessage() {
        if (
            !aiState.lastFailedMessage ||
            aiState.isLoading
        ) {
            return;
        }

        const message =
            aiState.lastFailedMessage;

        aiState.lastFailedMessage =
            null;

        hideRetryButton();

        await sendMessage(
            message
        );
    }


    /* =========================================================
       SECTION 42 — STOP AI REQUEST
       ========================================================= */

    function stopAIRequest() {
        if (
            aiState.currentAbortController
        ) {
            aiState.currentAbortController.abort();
        }

        aiState.isTyping = false;

        setLoadingState(false);

        setChatStatus(
            "Request stopped."
        );
    }


    /* =========================================================
       SECTION 43 — QUICK PROMPT DATA
       ========================================================= */

    const QUICK_PROMPTS = [
        {
            label: "Explain simply",
            prompt:
                "Explain this topic in simple words with a short example."
        },

        {
            label: "Give an example",
            prompt:
                "Give me a practical example so I can understand this better."
        },

        {
            label: "Quiz me",
            prompt:
                "Quiz me on this topic with five questions, one at a time."
        },

        {
            label: "Find my mistake",
            prompt:
                "Help me understand where my reasoning or code went wrong."
        },

        {
            label: "Make notes",
            prompt:
                "Turn this topic into concise study notes with important points."
        },

        {
            label: "Interview practice",
            prompt:
                "Give me beginner-friendly interview questions about this topic."
        }
    ];


    /* =========================================================
       SECTION 44 — RENDER QUICK PROMPTS
       ========================================================= */

    function renderQuickPrompts() {
        if (!elements.quickPrompts) {
            return;
        }

        elements.quickPrompts.innerHTML = "";

        QUICK_PROMPTS.forEach(item => {
            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "ai-quick-prompt";

            button.textContent =
                item.label;

            button.dataset.prompt =
                item.prompt;

            elements.quickPrompts.appendChild(
                button
            );
        });
    }


    /* =========================================================
       SECTION 45 — QUICK PROMPT CLICK
       ========================================================= */

    function handleQuickPrompt(event) {
        const button =
            event.target.closest(
                ".ai-quick-prompt"
            );

        if (!button) {
            return;
        }

        const prompt =
            button.dataset.prompt;

        if (!prompt) {
            return;
        }

        if (elements.input) {
            elements.input.value =
                prompt;

            updateCharacterCounter();

            elements.input.focus();
        }
    }


    /* =========================================================
       SECTION 46 — ENTER KEY
       ========================================================= */

    function handleInputKeydown(event) {
        if (event.key !== "Enter") {
            return;
        }

        if (event.shiftKey) {
            return;
        }

        event.preventDefault();

        if (!elements.input) {
            return;
        }

        sendMessage(
            elements.input.value
        );
    }


    /* =========================================================
       SECTION 47 — SEND BUTTON
       ========================================================= */

    function handleSendButton() {
        if (!elements.input) {
            return;
        }

        sendMessage(
            elements.input.value
        );
    }


    /* =========================================================
       SECTION 48 — CLEAR CONFIRMATION
       ========================================================= */

    function confirmClearChat() {
        const confirmed =
            window.confirm(
                "Clear your ADOPT SKILL AI Tutor conversation?"
            );

        if (!confirmed) {
            return;
        }

        clearChatHistory();

        setChatStatus(
            "Conversation cleared."
        );
    }


    /* =========================================================
       SECTION 49 — EXPORT CHAT
       ========================================================= */

    function exportChat() {
        if (
            aiState.messages.length === 0
        ) {
            return;
        }

        const text =
            aiState.messages
                .map(message => {
                    const role =
                        message.role === "user"
                            ? "You"
                            : "ADOPT SKILL AI Tutor";

                    return (
                        `[${formatMessageTime(
                            message.timestamp
                        )}] ${role}:\n${message.content}`
                    );
                })
                .join("\n\n");

        const blob =
            new Blob(
                [text],
                {
                    type:
                        "text/plain;charset=utf-8"
                }
            );

        const url =
            URL.createObjectURL(blob);

        const link =
            document.createElement("a");

        link.href = url;

        link.download =
            "adopt-skill-ai-chat.txt";

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);
    }


    /* =========================================================
       SECTION 50 — OUTSIDE CLICK
       ========================================================= */

    function handleOutsideClick(event) {
        if (!aiState.isOpen) {
            return;
        }

        if (!elements.widget) {
            return;
        }

        if (
            elements.widget.contains(
                event.target
            )
        ) {
            return;
        }

        closeAITutor();
    }


    /* =========================================================
       SECTION 51 — KEYBOARD ESCAPE
       ========================================================= */

    function handleGlobalKeydown(event) {
        if (event.key !== "Escape") {
            return;
        }

        if (aiState.isOpen) {
            closeAITutor();
        }
    }


    /* =========================================================
       SECTION 52 — EVENT LISTENERS
       ========================================================= */

    function attachEventListeners() {
        if (elements.button) {
            elements.button.addEventListener(
                "click",
                toggleAITutor
            );
        }

        if (elements.closeButton) {
            elements.closeButton.addEventListener(
                "click",
                closeAITutor
            );
        }

        if (elements.sendButton) {
            elements.sendButton.addEventListener(
                "click",
                handleSendButton
            );
        }

        if (elements.input) {
            elements.input.addEventListener(
                "keydown",
                handleInputKeydown
            );

            elements.input.addEventListener(
                "input",
                updateCharacterCounter
            );
        }

        if (elements.quickPrompts) {
            elements.quickPrompts.addEventListener(
                "click",
                handleQuickPrompt
            );
        }

        if (elements.clearButton) {
            elements.clearButton.addEventListener(
                "click",
                confirmClearChat
            );
        }

        if (elements.exportButton) {
            elements.exportButton.addEventListener(
                "click",
                exportChat
            );
        }

        if (elements.stopButton) {
            elements.stopButton.addEventListener(
                "click",
                stopAIRequest
            );
        }

        if (elements.retryButton) {
            elements.retryButton.addEventListener(
                "click",
                retryLastMessage
            );
        }

        document.addEventListener(
            "click",
            handleOutsideClick
        );

        document.addEventListener(
            "keydown",
            handleGlobalKeydown
        );
    }


    /* =========================================================
       SECTION 53 — ACCESSIBILITY
       ========================================================= */

    function initializeAccessibility() {
        if (elements.button) {
            elements.button.setAttribute(
                "aria-expanded",
                "false"
            );

            elements.button.setAttribute(
                "aria-controls",
                "aiChatWindow"
            );
        }

        if (elements.chatWindow) {
            elements.chatWindow.id =
                elements.chatWindow.id ||
                "aiChatWindow";

            elements.chatWindow.setAttribute(
                "role",
                "dialog"
            );

            elements.chatWindow.setAttribute(
                "aria-label",
                "ADOPT SKILL AI Tutor"
            );
        }

        if (elements.messagesContainer) {
            elements.messagesContainer.setAttribute(
                "aria-live",
                "polite"
            );

            elements.messagesContainer.setAttribute(
                "aria-atomic",
                "false"
            );
        }
    }


    /* =========================================================
       SECTION 54 — LOAD HISTORY
       ========================================================= */

    function initializeHistory() {
        aiState.messages =
            loadChatHistory();

        if (
            aiState.messages.length === 0
        ) {
            addWelcomeMessage();
        } else {
            renderMessages();
        }
    }


    /* =========================================================
       SECTION 55 — INITIALIZE AI TUTOR
       ========================================================= */

    function initializeAITutor() {
        if (aiState.initialized) {
            return;
        }

        cacheElements();

        if (!hasChatInterface()) {
            console.info(
                "ADOPT SKILL: AI Tutor interface not found."
            );

            return;
        }

        initializeHistory();

        renderQuickPrompts();

        initializeAccessibility();

        attachEventListeners();

        updateCharacterCounter();

        hideTypingIndicator();

        hideRetryButton();

        aiState.initialized =
            true;

        console.info(
            "ADOPT SKILL: AI Tutor initialized."
        );
    }


    /* =========================================================
       SECTION 56 — PAGE READY
       ========================================================= */

    if (
        document.readyState ===
        "loading"
    ) {
        document.addEventListener(
            "DOMContentLoaded",
            initializeAITutor
        );
    } else {
        initializeAITutor();
    }


    /* =========================================================
       SECTION 57 — PUBLIC API
       ========================================================= */

    window.AdoptSkillAI = {
        open: openAITutor,

        close: closeAITutor,

        toggle: toggleAITutor,

        send: sendMessage,

        clearHistory: clearChatHistory,

        getHistory: () => {
            return [...aiState.messages];
        },

        stop: stopAIRequest
    };


    /* =========================================================
       END OF PART 6
       ========================================================= */
    /* ================================================================
   ADOPT SKILL — PART 7
   DASHBOARD + APPLICATION CORE
   ================================================================

   IMPORTANT:
   - This file intentionally contains NO real API keys.
   - Replace the empty configuration values later.
   - Dashboard/API/backend values are placeholders.
   - This part is designed to connect with Parts 1–6.
   - No secret key should ever be placed in browser JavaScript.
================================================================ */

/* ================================================================
   01. APPLICATION CONFIGURATION
================================================================ */

const ADOPT_CONFIG = {
    appName: "ADOPT SKILL",
    version: "7.0.0",

    dashboardUrl: "",

    api: {
        baseUrl: "",
        aiEndpoint: "",
        authEndpoint: "",
        coursesEndpoint: "",
        progressEndpoint: "",
        profileEndpoint: ""
    },

    ai: {
        provider: "",
        model: "",
        apiKey: "",
        assistantId: "",
        enabled: false
    },

    analytics: {
        measurementId: ""
    },

    storage: {
        user: "adopt_skill_user",
        theme: "adopt_skill_theme",
        courses: "adopt_skill_courses",
        progress: "adopt_skill_progress",
        history: "adopt_skill_chat_history",
        settings: "adopt_skill_settings"
    },

    features: {
        aiTutor: true,
        courseFiltering: true,
        notifications: true,
        profile: true,
        certificates: true,
        progressTracking: true,
        localStorage: true,
        offlineMode: true
    }
};


/* ================================================================
   02. GLOBAL APPLICATION STATE
================================================================ */

const AppState = {
    initialized: false,

    user: {
        id: "",
        name: "Student",
        email: "",
        avatar: "",
        role: "student"
    },

    currentPage: "dashboard",

    sidebarOpen: false,

    profileOpen: false,

    notificationsOpen: false,

    aiOpen: false,

    activeCourse: null,

    activeCategory: "all",

    searchQuery: "",

    theme: "dark",

    courses: [],

    filteredCourses: [],

    progress: {},

    notifications: [],

    chat: {
        messages: [],
        isTyping: false,
        conversationId: "",
        historyLoaded: false
    }
};


/* ================================================================
   03. DEFAULT COURSE DATA
================================================================ */

const DEFAULT_COURSES = [

    {
        id: "python",
        title: "Python Programming",
        category: "programming",
        level: "Beginner",
        duration: "8 weeks",
        lessons: 42,
        progress: 0,
        icon: "🐍",
        description:
            "Learn Python fundamentals, problem solving, functions, collections and practical programming.",
        tags: ["Python", "Programming", "Beginner"]
    },

    {
        id: "java",
        title: "Java Programming",
        category: "programming",
        level: "Intermediate",
        duration: "10 weeks",
        lessons: 50,
        progress: 0,
        icon: "☕",
        description:
            "Build a strong foundation in Java programming, object-oriented programming and application development.",
        tags: ["Java", "OOP", "Programming"]
    },

    {
        id: "c",
        title: "C Programming",
        category: "programming",
        level: "Beginner",
        duration: "7 weeks",
        lessons: 38,
        progress: 0,
        icon: "C",
        description:
            "Understand C programming, memory, functions, arrays, pointers and problem solving.",
        tags: ["C", "Programming", "Beginner"]
    },

    {
        id: "cpp",
        title: "C++ Programming",
        category: "programming",
        level: "Intermediate",
        duration: "9 weeks",
        lessons: 45,
        progress: 0,
        icon: "C++",
        description:
            "Learn modern C++, object-oriented programming, STL and competitive programming fundamentals.",
        tags: ["C++", "OOP", "STL"]
    },

    {
        id: "aiml",
        title: "AI & Machine Learning",
        category: "ai",
        level: "Intermediate",
        duration: "12 weeks",
        lessons: 64,
        progress: 0,
        icon: "🤖",
        description:
            "Explore artificial intelligence, machine learning concepts, datasets, models and evaluation.",
        tags: ["AI", "ML", "Python"]
    },

    {
        id: "web",
        title: "Modern Web Development",
        category: "web",
        level: "Beginner",
        duration: "10 weeks",
        lessons: 55,
        progress: 0,
        icon: "🌐",
        description:
            "Learn HTML, CSS, JavaScript, responsive design and modern frontend development.",
        tags: ["HTML", "CSS", "JavaScript"]
    },

    {
        id: "data",
        title: "Data Science Foundations",
        category: "data",
        level: "Intermediate",
        duration: "11 weeks",
        lessons: 58,
        progress: 0,
        icon: "📊",
        description:
            "Learn data analysis, visualization, statistics and the foundations of data science.",
        tags: ["Data", "Python", "Statistics"]
    },

    {
        id: "cyber",
        title: "Cybersecurity Fundamentals",
        category: "security",
        level: "Beginner",
        duration: "8 weeks",
        lessons: 40,
        progress: 0,
        icon: "🔐",
        description:
            "Understand cybersecurity fundamentals, digital safety, networks and defensive concepts.",
        tags: ["Security", "Networks", "Safety"]
    }

];


/* ================================================================
   04. DOM HELPERS
================================================================ */

const $ = (selector, parent = document) => {
    return parent.querySelector(selector);
};

const $$ = (selector, parent = document) => {
    return Array.from(parent.querySelectorAll(selector));
};

const createElement = (tag, className = "", text = "") => {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text) {
        element.textContent = text;
    }

    return element;
};


/* ================================================================
   05. SAFE STORAGE
================================================================ */

const Storage = {

    get(key, fallback = null) {

        if (!ADOPT_CONFIG.features.localStorage) {
            return fallback;
        }

        try {

            const value =
                localStorage.getItem(key);

            if (value === null) {
                return fallback;
            }

            return JSON.parse(value);

        } catch (error) {

            console.warn(
                "Storage read failed:",
                error
            );

            return fallback;
        }
    },

    set(key, value) {

        if (!ADOPT_CONFIG.features.localStorage) {
            return;
        }

        try {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );

        } catch (error) {

            console.warn(
                "Storage write failed:",
                error
            );
        }
    },

    remove(key) {

        try {

            localStorage.removeItem(key);

        } catch (error) {

            console.warn(
                "Storage removal failed:",
                error
            );
        }
    }
};


/* ================================================================
   06. INITIALIZATION
================================================================ */

document.addEventListener(
    "DOMContentLoaded",
    initializeApplication
);


async function initializeApplication() {

    if (AppState.initialized) {
        return;
    }

    try {

        loadSavedSettings();

        loadUser();

        loadCourses();

        loadProgress();

        loadNotifications();

        loadChatHistory();

        initializeTheme();

        initializeSidebar();

        initializeNavigation();

        initializeCourseSystem();

        initializeProfileSystem();

        initializeNotificationSystem();

        initializeAITutor();

        initializeSearch();

        initializeKeyboardControls();

        initializeAnalyticsHooks();

        renderApplication();

        AppState.initialized = true;

        emitApplicationEvent(
            "application_initialized"
        );

    } catch (error) {

        console.error(
            "Application initialization failed:",
            error
        );

        showToast(
            "Some application features could not be initialized.",
            "error"
        );
    }
}


/* ================================================================
   07. SETTINGS
================================================================ */

function loadSavedSettings() {

    const settings =
        Storage.get(
            ADOPT_CONFIG.storage.settings,
            {}
        );

    if (settings.theme) {
        AppState.theme = settings.theme;
    }

}


function saveSettings() {

    Storage.set(
        ADOPT_CONFIG.storage.settings,
        {
            theme: AppState.theme
        }
    );
}


/* ================================================================
   08. USER
================================================================ */

function loadUser() {

    const savedUser =
        Storage.get(
            ADOPT_CONFIG.storage.user,
            null
        );

    if (savedUser) {

        AppState.user = {
            ...AppState.user,
            ...savedUser
        };

    }
}


function saveUser() {

    Storage.set(
        ADOPT_CONFIG.storage.user,
        AppState.user
    );
}


function updateUser(userData = {}) {

    AppState.user = {
        ...AppState.user,
        ...userData
    };

    saveUser();

    renderUserInterface();
}


/* ================================================================
   09. THEME SYSTEM
================================================================ */

function initializeTheme() {

    document.documentElement.dataset.theme =
        AppState.theme;

}


function toggleTheme() {

    AppState.theme =
        AppState.theme === "dark"
            ? "light"
            : "dark";

    document.documentElement.dataset.theme =
        AppState.theme;

    saveSettings();

    emitApplicationEvent(
        "theme_changed",
        {
            theme: AppState.theme
        }
    );
}


/* ================================================================
   10. SIDEBAR
================================================================ */

function initializeSidebar() {

    const menuButton =
        $(
            ".mobile-menu-btn"
        );

    const overlay =
        $(
            ".sidebar-overlay"
        );

    if (menuButton) {

        menuButton.addEventListener(
            "click",
            toggleSidebar
        );
    }

    if (overlay) {

        overlay.addEventListener(
            "click",
            closeSidebar
        );
    }


    $$(".sidebar-close").forEach(
        button => {

            button.addEventListener(
                "click",
                closeSidebar
            );

        }
    );
}


function toggleSidebar() {

    AppState.sidebarOpen =
        !AppState.sidebarOpen;

    updateSidebarState();
}


function closeSidebar() {

    AppState.sidebarOpen = false;

    updateSidebarState();
}


function updateSidebarState() {

    const sidebar =
        $(".sidebar");

    const overlay =
        $(".sidebar-overlay");

    if (sidebar) {

        sidebar.classList.toggle(
            "mobile-open",
            AppState.sidebarOpen
        );
    }

    if (overlay) {

        overlay.classList.toggle(
            "active",
            AppState.sidebarOpen
        );
    }

    document.body.classList.toggle(
        "sidebar-open",
        AppState.sidebarOpen
    );
}


/* ================================================================
   11. NAVIGATION
================================================================ */

function initializeNavigation() {

    $$(".nav-link").forEach(
        link => {

            link.addEventListener(
                "click",
                event => {

                    const page =
                        link.dataset.page;

                    if (!page) {
                        return;
                    }

                    event.preventDefault();

                    navigateTo(
                        page
                    );

                }
            );

        }
    );
}


function navigateTo(page) {

    AppState.currentPage =
        page;

    closeSidebar();

    $$(".nav-link").forEach(
        link => {

            link.classList.toggle(
                "active",
                link.dataset.page === page
            );

        }
    );

    $$(".dashboard-page").forEach(
        section => {

            section.classList.toggle(
                "active",
                section.dataset.page === page
            );

        }
    );

    emitApplicationEvent(
        "navigation",
        {
            page
        }
    );
}


/* ================================================================
   12. COURSE SYSTEM
================================================================ */

function loadCourses() {

    const savedCourses =
        Storage.get(
            ADOPT_CONFIG.storage.courses,
            null
        );

    if (
        Array.isArray(savedCourses) &&
        savedCourses.length
    ) {

        AppState.courses =
            savedCourses;

    } else {

        AppState.courses =
            DEFAULT_COURSES.map(
                course => ({
                    ...course
                })
            );

        Storage.set(
            ADOPT_CONFIG.storage.courses,
            AppState.courses
        );
    }

    AppState.filteredCourses =
        [...AppState.courses];
}


function saveCourses() {

    Storage.set(
        ADOPT_CONFIG.storage.courses,
        AppState.courses
    );
}


/* ================================================================
   13. COURSE FILTERING
================================================================ */

function initializeCourseSystem() {

    $$(".course-filter").forEach(
        filter => {

            filter.addEventListener(
                "click",
                () => {

                    const category =
                        filter.dataset.category ||
                        "all";

                    filterCourses(
                        category
                    );

                }
            );
        }
    );

    $$(".start-course-btn").forEach(
        button => {

            button.addEventListener(
                "click",
                handleStartCourse
            );

        }
    );
}


function filterCourses(category = "all") {

    AppState.activeCategory =
        category;

    const query =
        AppState.searchQuery
            .trim()
            .toLowerCase();

    AppState.filteredCourses =
        AppState.courses.filter(
            course => {

                const categoryMatch =
                    category === "all" ||
                    course.category === category;

                const searchable =
                    [
                        course.title,
                        course.description,
                        course.level,
                        ...(course.tags || [])
                    ]
                    .join(" ")
                    .toLowerCase();

                const searchMatch =
                    !query ||
                    searchable.includes(query);

                return (
                    categoryMatch &&
                    searchMatch
                );
            }
        );

    updateFilterButtons();

    renderCourses();
}


function updateFilterButtons() {

    $$(".course-filter").forEach(
        button => {

            button.classList.toggle(
                "active",
                (
                    button.dataset.category ||
                    "all"
                ) === AppState.activeCategory
            );

        }
    );
}


/* ================================================================
   14. COURSE RENDERING
================================================================ */

function renderCourses() {

    const container =
        $(".course-grid");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (
        !AppState.filteredCourses.length
    ) {

        const empty =
            createElement(
                "div",
                "course-empty"
            );

        empty.textContent =
            "No courses found.";

        container.appendChild(
            empty
        );

        return;
    }


    AppState.filteredCourses.forEach(
        course => {

            container.appendChild(
                createCourseCard(course)
            );

        }
    );
}


function createCourseCard(course) {

    const card =
        createElement(
            "article",
            "course-card"
        );

    card.dataset.courseId =
        course.id;

    card.dataset.category =
        course.category;


    const icon =
        createElement(
            "div",
            "course-icon",
            course.icon
        );


    const content =
        createElement(
            "div",
            "course-content"
        );


    const title =
        createElement(
            "h3",
            "course-title",
            course.title
        );


    const description =
        createElement(
            "p",
            "course-description",
            course.description
        );


    const metadata =
        createElement(
            "div",
            "course-meta"
        );

    metadata.innerHTML = `
        <span>${escapeHTML(course.level)}</span>
        <span>${escapeHTML(course.duration)}</span>
        <span>${course.lessons} lessons</span>
    `;


    const progress =
        createElement(
            "div",
            "course-progress"
        );

    progress.innerHTML = `
        <div class="progress-header">
            <span>Progress</span>
            <strong>${course.progress || 0}%</strong>
        </div>

        <div class="progress-track">
            <div
                class="progress-fill"
                style="width:${course.progress || 0}%"
            ></div>
        </div>
    `;


    const actions =
        createElement(
            "div",
            "course-actions"
        );


    const button =
        createElement(
            "button",
            "start-course-btn",
            course.progress > 0
                ? "Continue Course"
                : "Start Course"
        );

    button.type =
        "button";

    button.dataset.courseId =
        course.id;

    button.addEventListener(
        "click",
        handleStartCourse
    );


    actions.appendChild(
        button
    );


    content.appendChild(
        title
    );

    content.appendChild(
        description
    );

    content.appendChild(
        metadata
    );

    content.appendChild(
        progress
    );

    content.appendChild(
        actions
    );


    card.appendChild(
        icon
    );

    card.appendChild(
        content
    );


    return card;
}


/* ================================================================
   15. START COURSE
================================================================ */

function handleStartCourse(event) {

    const button =
        event.currentTarget;

    const courseId =
        button.dataset.courseId;

    if (!courseId) {
        return;
    }

    const course =
        AppState.courses.find(
            item =>
                item.id === courseId
        );

    if (!course) {
        return;
    }

    AppState.activeCourse =
        course;

    emitApplicationEvent(
        "course_started",
        {
            courseId: course.id,
            courseTitle: course.title
        }
    );

    showToast(
        `Opening ${course.title}...`,
        "success"
    );

    openCourse(course);
}


function openCourse(course) {

    if (!course) {
        return;
    }

    const courseUrl =
        course.url || "";

    if (courseUrl) {

        window.location.href =
            courseUrl;

        return;
    }

    const modal =
        $("#courseModal");

    if (modal) {

        modal.classList.add(
            "open"
        );

        const title =
            $(".course-modal-title");

        if (title) {

            title.textContent =
                course.title;
        }

    }
}


/* ================================================================
   16. PROGRESS SYSTEM
================================================================ */

function loadProgress() {

    AppState.progress =
        Storage.get(
            ADOPT_CONFIG.storage.progress,
            {}
        );

    Object.entries(
        AppState.progress
    ).forEach(
        ([courseId, progress]) => {

            const course =
                AppState.courses.find(
                    item =>
                        item.id === courseId
                );

            if (course) {

                course.progress =
                    clamp(
                        Number(progress),
                        0,
                        100
                    );
            }

        }
    );
}


function saveProgress() {

    Storage.set(
        ADOPT_CONFIG.storage.progress,
        AppState.progress
    );
}


function updateCourseProgress(
    courseId,
    percentage
) {

    const course =
        AppState.courses.find(
            item =>
                item.id === courseId
        );

    if (!course) {
        return;
    }

    const value =
        clamp(
            Number(percentage),
            0,
            100
        );

    course.progress =
        value;

    AppState.progress[
        courseId
    ] = value;

    saveProgress();

    saveCourses();

    renderCourses();

    emitApplicationEvent(
        "course_progress_updated",
        {
            courseId,
            progress: value
        }
    );
}


/* ================================================================
   17. SEARCH
================================================================ */

function initializeSearch() {

    const searchInput =
        $(
            "#courseSearch"
        );

    if (!searchInput) {
        return;
    }

    searchInput.addEventListener(
        "input",
        event => {

            AppState.searchQuery =
                event.target.value;

            filterCourses(
                AppState.activeCategory
            );

        }
    );
}


/* ================================================================
   18. PROFILE SYSTEM
================================================================ */

function initializeProfileSystem() {

    const profileButton =
        $(".profile-button");

    const profileDropdown =
        $(".profile-dropdown");

    if (profileButton) {

        profileButton.addEventListener(
            "click",
            event => {

                event.stopPropagation();

                AppState.profileOpen =
                    !AppState.profileOpen;

                if (profileDropdown) {

                    profileDropdown.classList.toggle(
                        "open",
                        AppState.profileOpen
                    );
                }

            }
        );
    }


    $$(".profile-action").forEach(
        action => {

            action.addEventListener(
                "click",
                () => {

                    const actionName =
                        action.dataset.action;

                    handleProfileAction(
                        actionName
                    );

                }
            );

        }
    );
}


function handleProfileAction(
    action
) {

    switch (action) {

        case "settings":

            navigateTo(
                "settings"
            );

            break;

        case "profile":

            navigateTo(
                "profile"
            );

            break;

        case "logout":

            logoutUser();

            break;

        default:

            break;
    }
}


function logoutUser() {

    /*
       Dashboard authentication will be connected later.

       AUTHENTICATION_ENDPOINT:
       ""

       Do not place private authentication
       secrets inside this browser file.
    */

    showToast(
        "Logout service is not connected yet.",
        "info"
    );
}


/* ================================================================
   19. NOTIFICATIONS
================================================================ */

function loadNotifications() {

    AppState.notifications =
        Storage.get(
            "adopt_skill_notifications",
            [
                {
                    id: "welcome",
                    title: "Welcome to ADOPT SKILL",
                    message:
                        "Your learning dashboard is ready.",
                    read: false
                }
            ]
        );
}


function initializeNotificationSystem() {

    const button =
        $(".notification-button");

    const panel =
        $(".notification-panel");

    if (!button) {
        return;
    }

    button.addEventListener(
        "click",
        event => {

            event.stopPropagation();

            AppState.notificationsOpen =
                !AppState.notificationsOpen;

            if (panel) {

                panel.classList.toggle(
                    "open",
                    AppState.notificationsOpen
                );
            }

        }
    );
}


function markAllNotificationsRead() {

    AppState.notifications =
        AppState.notifications.map(
            notification => ({
                ...notification,
                read: true
            })
        );

    Storage.set(
        "adopt_skill_notifications",
        AppState.notifications
    );

    renderNotifications();
}


function renderNotifications() {

    const container =
        $(".notification-list");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    AppState.notifications.forEach(
        notification => {

            const item =
                createElement(
                    "div",
                    "notification-item"
                );

            item.classList.toggle(
                "unread",
                !notification.read
            );

            item.innerHTML = `
                <strong>
                    ${escapeHTML(notification.title)}
                </strong>

                <p>
                    ${escapeHTML(notification.message)}
                </p>
            `;

            container.appendChild(
                item
            );

        }
    );
}


/* ================================================================
   20. AI TUTOR INITIALIZATION
================================================================ */

function initializeAITutor() {

    const button =
        $(
            ".ai-tutor-button"
        );

    const closeButton =
        $(
            ".ai-chat-close"
        );

    const sendButton =
        $(
            ".ai-send-button"
        );

    const input =
        $(
            ".ai-chat-input"
        );


    if (button) {

        button.addEventListener(
            "click",
            toggleAITutor
        );
    }


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closeAITutor
        );
    }


    if (sendButton) {

        sendButton.addEventListener(
            "click",
            sendAIMessage
        );
    }


    if (input) {

        input.addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "Enter" &&
                    !event.shiftKey
                ) {

                    event.preventDefault();

                    sendAIMessage();
                }

            }
        );
    }


    initializeQuickPrompts();

    renderChatHistory();
}


function toggleAITutor() {

    AppState.aiOpen =
        !AppState.aiOpen;

    updateAIInterface();
}


function closeAITutor() {

    AppState.aiOpen = false;

    updateAIInterface();
}


function updateAIInterface() {

    const chat =
        $(".ai-chat-window");

    if (chat) {

        chat.classList.toggle(
            "open",
            AppState.aiOpen
        );
    }
}


/* ================================================================
   21. AI QUICK PROMPTS
================================================================ */

function initializeQuickPrompts() {

    $$(".ai-quick-prompt").forEach(
        prompt => {

            prompt.addEventListener(
                "click",
                () => {

                    const text =
                        prompt.dataset.prompt ||
                        prompt.textContent.trim();

                    sendAIMessage(
                        text
                    );

                }
            );

        }
    );
}


/* ================================================================
   22. AI CHAT HISTORY
================================================================ */

function loadChatHistory() {

    const history =
        Storage.get(
            ADOPT_CONFIG.storage.history,
            []
        );

    if (Array.isArray(history)) {

        AppState.chat.messages =
            history;
    }

    AppState.chat.historyLoaded =
        true;
}


function saveChatHistory() {

    Storage.set(
        ADOPT_CONFIG.storage.history,
        AppState.chat.messages
    );
}


function clearChatHistory() {

    AppState.chat.messages =
        [];

    Storage.remove(
        ADOPT_CONFIG.storage.history
    );

    renderChatHistory();
}


/* ================================================================
   23. AI MESSAGE SENDING
================================================================ */

async function sendAIMessage(
    suppliedText = null
) {

    const input =
        $(".ai-chat-input");

    const text =
        suppliedText !== null
            ? String(suppliedText).trim()
            : input
                ? input.value.trim()
                : "";

    if (!text) {
        return;
    }

    if (input) {
        input.value = "";
    }


    addChatMessage(
        "user",
        text
    );


    showAITyping();


    try {

        const response =
            await requestAIResponse(
                text
            );

        hideAITyping();

        addChatMessage(
            "assistant",
            response
        );

    } catch (error) {

        console.error(
            "AI request failed:",
            error
        );

        hideAITyping();

        addChatMessage(
            "assistant",
            "The AI service is not connected yet. Add your approved backend AI endpoint in the configuration when you are ready."
        );
    }
}


/* ================================================================
   24. AI SERVICE INTEGRATION STRUCTURE
================================================================ */

async function requestAIResponse(
    message
) {

    /*
       ============================================================
       AI BACKEND PLACEHOLDER

       Put your backend endpoint here later:

       ADOPT_CONFIG.api.aiEndpoint = "";

       Example structure:

       const response = await fetch(
           ADOPT_CONFIG.api.aiEndpoint,
           {
               method: "POST",
               headers: {
                   "Content-Type": "application/json"
               },
               body: JSON.stringify({
                   message,
                   conversationId:
                       AppState.chat.conversationId
               })
           }
       );

       IMPORTANT:
       Never place a private AI provider API key
       directly inside this frontend file.

       The browser should communicate with YOUR
       backend, and your backend should securely
       communicate with the AI provider.
       ============================================================
    */


    if (
        !ADOPT_CONFIG.api.aiEndpoint
    ) {

        return generateLocalTutorResponse(
            message
        );
    }


    const response =
        await fetch(
            ADOPT_CONFIG.api.aiEndpoint,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({

                    message,

                    conversationId:
                        AppState.chat.conversationId,

                    userId:
                        AppState.user.id || "",

                    courseId:
                        AppState.activeCourse
                            ? AppState.activeCourse.id
                            : ""

                })
            }
        );


    if (!response.ok) {

        throw new Error(
            `AI service returned ${response.status}`
        );
    }


    const data =
        await response.json();


    return (
        data.message ||
        data.response ||
        data.answer ||
        "I received your message, but the AI service returned no answer."
    );
}


/* ================================================================
   25. LOCAL AI TUTOR FALLBACK
================================================================ */

function generateLocalTutorResponse(
    message
) {

    const text =
        message.toLowerCase();


    if (
        text.includes("python")
    ) {

        return (
            "I can help you learn Python step by step. " +
            "Start with variables, data types, conditions, loops, functions and then move into projects."
        );
    }


    if (
        text.includes("java")
    ) {

        return (
            "For Java, a good learning sequence is: syntax, variables, control flow, methods, classes, objects, inheritance and collections."
        );
    }


    if (
        text.includes("html")
    ) {

        return (
            "HTML provides the structure of a webpage. A useful next step is learning semantic elements such as header, nav, main, section and footer."
        );
    }


    if (
        text.includes("css")
    ) {

        return (
            "CSS controls presentation. Focus first on selectors, box model, Flexbox, Grid, responsive design and then animations."
        );
    }


    if (
        text.includes("javascript") ||
        text.includes("js")
    ) {

        return (
            "JavaScript adds behaviour to webpages. Learn variables, functions, arrays, objects, DOM manipulation, events and asynchronous programming."
        );
    }


    if (
        text.includes("ai") ||
        text.includes("machine learning")
    ) {

        return (
            "AI and machine learning can be learned progressively: Python, mathematics foundations, data preparation, supervised learning, evaluation and practical projects."
        );
    }


    return (
        "I'm ready to help you learn. Ask me about a course, programming concept, project, study plan or coding problem."
    );
}


/* ================================================================
   26. CHAT MESSAGE CREATION
================================================================ */

function addChatMessage(
    role,
    content
) {

    const message = {

        id:
            generateId(),

        role,

        content,

        timestamp:
            new Date().toISOString()

    };


    AppState.chat.messages.push(
        message
    );


    saveChatHistory();

    renderChatMessage(
        message
    );
}


function renderChatHistory() {

    const container =
        $(
            ".ai-chat-messages"
        );

    if (!container) {
        return;
    }

    container.innerHTML = "";


    AppState.chat.messages.forEach(
        message => {

            renderChatMessage(
                message,
                container
            );

        }
    );


    scrollChatToBottom();
}


function renderChatMessage(
    message,
    container = null
) {

    const target =
        container ||
        $(".ai-chat-messages");

    if (!target) {
        return;
    }


    const wrapper =
        createElement(
            "div",
            `chat-message ${message.role}`
        );


    const bubble =
        createElement(
            "div",
            "chat-bubble"
        );


    bubble.textContent =
        message.content;


    wrapper.appendChild(
        bubble
    );


    target.appendChild(
        wrapper
    );


    scrollChatToBottom();
}


/* ================================================================
   27. AI TYPING INDICATOR
================================================================ */

function showAITyping() {

    AppState.chat.isTyping =
        true;

    const indicator =
        $(".ai-typing-indicator");

    if (indicator) {

        indicator.classList.add(
            "active"
        );
    }
}


function hideAITyping() {

    AppState.chat.isTyping =
        false;

    const indicator =
        $(".ai-typing-indicator");

    if (indicator) {

        indicator.classList.remove(
            "active"
        );
    }
}


function scrollChatToBottom() {

    const container =
        $(".ai-chat-messages");

    if (!container) {
        return;
    }

    requestAnimationFrame(
        () => {

            container.scrollTop =
                container.scrollHeight;

        }
    );
}


/* ================================================================
   28. CLICK OUTSIDE
================================================================ */

document.addEventListener(
    "click",
    event => {

        const profile =
            $(".profile-dropdown");

        const profileButton =
            $(".profile-button");

        const notifications =
            $(".notification-panel");

        const notificationButton =
            $(".notification-button");


        if (
            profile &&
            !profile.contains(event.target) &&
            !(
                profileButton &&
                profileButton.contains(event.target)
            )
        ) {

            AppState.profileOpen =
                false;

            profile.classList.remove(
                "open"
            );
        }


        if (
            notifications &&
            !notifications.contains(event.target) &&
            !(
                notificationButton &&
                notificationButton.contains(event.target)
            )
        ) {

            AppState.notificationsOpen =
                false;

            notifications.classList.remove(
                "open"
            );
        }

    }
);


/* ================================================================
   29. KEYBOARD CONTROLS
================================================================ */

function initializeKeyboardControls() {

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape"
            ) {

                closeSidebar();

                closeAITutor();

                closeAllPanels();

            }

        }
    );
}


function closeAllPanels() {

    AppState.profileOpen =
        false;

    AppState.notificationsOpen =
        false;

    const profile =
        $(".profile-dropdown");

    const notifications =
        $(".notification-panel");


    if (profile) {

        profile.classList.remove(
            "open"
        );
    }


    if (notifications) {

        notifications.classList.remove(
            "open"
        );
    }
}


/* ================================================================
   30. ANALYTICS EVENT SYSTEM
================================================================ */

function initializeAnalyticsHooks() {

    document.addEventListener(
        "adopt:course_started",
        event => {

            trackEvent(
                "course_started",
                event.detail
            );

        }
    );
}


function trackEvent(
    eventName,
    parameters = {}
) {

    /*
       Google Analytics can be connected later.

       Example:

       if (typeof window.gtag === "function") {
           window.gtag(
               "event",
               eventName,
               parameters
           );
       }

       No measurement ID is hardcoded here.
    */


    console.info(
        "[Analytics]",
        eventName,
        parameters
    );
}


/* ================================================================
   31. APPLICATION EVENTS
================================================================ */

function emitApplicationEvent(
    eventName,
    detail = {}
) {

    const event =
        new CustomEvent(
            `adopt:${eventName}`,
            {
                detail
            }
        );

    document.dispatchEvent(
        event
    );
}


/* ================================================================
   32. DASHBOARD RENDER
================================================================ */

function renderApplication() {

    renderCourses();

    renderNotifications();

    renderUserInterface();

    updateSidebarState();

    updateFilterButtons();

    updateAIInterface();

    updateDashboardStatistics();
}


function renderUserInterface() {

    const userNameElements =
        $$(
            "[data-user-name]"
        );

    userNameElements.forEach(
        element => {

            element.textContent =
                AppState.user.name ||
                "Student";

        }
    );


    const emailElements =
        $$(
            "[data-user-email]"
        );

    emailElements.forEach(
        element => {

            element.textContent =
                AppState.user.email ||
                "";

        }
    );
}


/* ================================================================
   33. DASHBOARD STATISTICS
================================================================ */

function updateDashboardStatistics() {

    const totalCourses =
        AppState.courses.length;


    const completedCourses =
        AppState.courses.filter(
            course =>
                Number(course.progress) >= 100
        ).length;


    const activeCourses =
        AppState.courses.filter(
            course =>
                Number(course.progress) > 0 &&
                Number(course.progress) < 100
        ).length;


    const averageProgress =
        totalCourses
            ? Math.round(
                AppState.courses.reduce(
                    (
                        total,
                        course
                    ) =>
                        total +
                        Number(course.progress || 0),
                    0
                ) / totalCourses
            )
            : 0;


    setStatistic(
        "total-courses",
        totalCourses
    );

    setStatistic(
        "completed-courses",
        completedCourses
    );

    setStatistic(
        "active-courses",
        activeCourses
    );

    setStatistic(
        "average-progress",
        `${averageProgress}%`
    );
}


function setStatistic(
    name,
    value
) {

    const elements =
        $$(
            `[data-stat="${name}"]`
        );

    elements.forEach(
        element => {

            element.textContent =
                value;

        }
    );
}


/* ================================================================
   34. TOAST SYSTEM
================================================================ */

function showToast(
    message,
    type = "info"
) {

    let container =
        $(".toast-container");


    if (!container) {

        container =
            createElement(
                "div",
                "toast-container"
            );

        document.body.appendChild(
            container
        );
    }


    const toast =
        createElement(
            "div",
            `toast toast-${type}`
        );


    toast.textContent =
        message;


    container.appendChild(
        toast
    );


    requestAnimationFrame(
        () => {

            toast.classList.add(
                "show"
            );

        }
    );


    setTimeout(
        () => {

            toast.classList.remove(
                "show"
            );

            setTimeout(
                () => {

                    toast.remove();

                },
                300
            );

        },
        3500
    );
}


/* ================================================================
   35. MODAL SYSTEM
================================================================ */

function openModal(
    selector
) {

    const modal =
        $(selector);

    if (!modal) {
        return;
    }

    modal.classList.add(
        "open"
    );

    document.body.classList.add(
        "modal-open"
    );
}


function closeModal(
    selector
) {

    const modal =
        $(selector);

    if (!modal) {
        return;
    }

    modal.classList.remove(
        "open"
    );

    document.body.classList.remove(
        "modal-open"
    );
}


$$(".modal-close").forEach(
    button => {

        button.addEventListener(
            "click",
            () => {

                const modal =
                    button.closest(
                        ".modal"
                    );

                if (modal) {

                    modal.classList.remove(
                        "open"
                    );

                }

            }
        );

    }
);


/* ================================================================
   36. UTILITY FUNCTIONS
================================================================ */

function clamp(
    value,
    minimum,
    maximum
) {

    return Math.min(
        Math.max(
            value,
            minimum
        ),
        maximum
    );
}


function generateId() {

    return (
        Date.now().toString(36) +
        Math.random()
            .toString(36)
            .slice(2)
    );
}


function escapeHTML(
    value
) {

    const div =
        document.createElement(
            "div"
        );

    div.textContent =
        String(value ?? "");

    return div.innerHTML;
}


/* ================================================================
   37. ONLINE/OFFLINE STATUS
================================================================ */

window.addEventListener(
    "online",
    () => {

        showToast(
            "Internet connection restored.",
            "success"
        );

        emitApplicationEvent(
            "connection_restored"
        );

    }
);


window.addEventListener(
    "offline",
    () => {

        showToast(
            "You are offline. Saved dashboard features remain available.",
            "info"
        );

        emitApplicationEvent(
            "connection_lost"
        );

    }
);


/* ================================================================
   38. PAGE VISIBILITY
================================================================ */

document.addEventListener(
    "visibilitychange",
    () => {

        if (
            document.visibilityState ===
            "visible"
        ) {

            emitApplicationEvent(
                "page_visible"
            );

        } else {

            emitApplicationEvent(
                "page_hidden"
            );
        }

    }
);


/* ================================================================
   39. GLOBAL DEBUG API
================================================================ */

window.ADOPT_SKILL = {

    state:
        AppState,

    config:
        ADOPT_CONFIG,

    courses:
        AppState.courses,

    navigate:
        navigateTo,

    filter:
        filterCourses,

    startCourse:
        handleStartCourse,

    updateProgress:
        updateCourseProgress,

    openAI:
        toggleAITutor,

    closeAI:
        closeAITutor,

    sendAI:
        sendAIMessage,

    clearChat:
        clearChatHistory,

    toggleTheme:
        toggleTheme,

    showToast:
        showToast
};


/* ================================================================
   40. FUTURE BACKEND PLACEHOLDER
================================================================ */

/*

    ================================================================
    DASHBOARD BACKEND CONNECTION
    ================================================================

    Fill these later:

    API_BASE_URL:
    ""

    AUTH_ENDPOINT:
    ""

    USER_ENDPOINT:
    ""

    COURSES_ENDPOINT:
    ""

    PROGRESS_ENDPOINT:
    ""

    CERTIFICATES_ENDPOINT:
    ""

    NOTIFICATIONS_ENDPOINT:
    ""

    AI_ENDPOINT:
    ""

    ================================================================

    Recommended architecture:

        Browser
           |
           v
        ADOPT SKILL Frontend
           |
           v
        Your Backend API
           |
           +------> Database
           |
           +------> Authentication
           |
           +------> AI Service
           |
           +------> Course Service
           |
           +------> Progress Service
           |
           +------> Certificate Service

    Do NOT put private database credentials,
    private AI keys, authentication secrets,
    or server credentials in this file.

*/


/* ================================================================
   41. FUTURE AUTHENTICATION PLACEHOLDER
================================================================ */

const AUTH_CONFIG = {

    loginUrl: "",

    registerUrl: "",

    logoutUrl: "",

    refreshUrl: "",

    profileUrl: "",

    clientId: "",

    redirectUri: ""

};


/* ================================================================
   42. FUTURE AI PROVIDER PLACEHOLDER
================================================================ */

const AI_SERVICE_CONFIG = {

    endpoint: "",

    provider: "",

    model: "",

    apiVersion: "",

    assistantId: "",

    publicClientId: ""

};


/* ================================================================
   43. FUTURE DASHBOARD CONFIGURATION
================================================================ */

const DASHBOARD_CONFIG = {

    dashboardUrl: "",

    coursesUrl: "",

    certificatesUrl: "",

    profileUrl: "",

    settingsUrl: "",

    helpUrl: ""

};


/* ================================================================
   44. ERROR HANDLING
================================================================ */

window.addEventListener(
    "error",
    event => {

        console.error(
            "ADOPT SKILL error:",
            event.error || event.message
        );

    }
);


window.addEventListener(
    "unhandledrejection",
    event => {

        console.error(
            "ADOPT SKILL promise error:",
            event.reason
        );

    }
);


/* ================================================================
   45. FINAL APPLICATION READY EVENT
================================================================ */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        window.dispatchEvent(
            new CustomEvent(
                "adoptSkillReady"
            )
        );

    }
);


/* ================================================================
   END OF PART 7
   ================================================================ */
 /* ============================================================
   ADOPT SKILL — PART 8
   DASHBOARD + COURSE SYSTEM
   ============================================================

   PURPOSE
   -------
   This part handles:

   1. Dashboard initialization
   2. Course data
   3. Course rendering
   4. Course filtering
   5. Course searching
   6. Course sorting
   7. Course progress
   8. Course enrollment
   9. Continue-learning functionality
   10. Course details
   11. Dashboard statistics
   12. Recent activity
   13. Progress persistence
   14. Dashboard state management
   15. Future API integration structure

   IMPORTANT
   ---------
   Replace placeholder values later.

   API_KEY:
   ""
   
   API_BASE_URL:
   ""

   DASHBOARD_URL:
   ""

   AUTH_TOKEN:
   ""

   Do NOT place private API keys directly into frontend
   JavaScript in a production application.
*/


"use strict";


/* ============================================================
   01 — CONFIGURATION
   ============================================================ */

const DASHBOARD_CONFIG = {

    APP_NAME: "ADOPT SKILL",

    API_BASE_URL: "",

    API_KEY: "",

    AUTH_TOKEN: "",

    DASHBOARD_URL: "",

    DEFAULT_CATEGORY: "all",

    DEFAULT_SORT: "featured",

    STORAGE_KEY: "adopt_skill_dashboard",

    COURSE_STORAGE_KEY: "adopt_skill_courses",

    PROGRESS_STORAGE_KEY: "adopt_skill_progress",

    MAX_RECENT_COURSES: 6,

    SEARCH_DELAY: 250,

    ANIMATION_DELAY: 40

};


/* ============================================================
   02 — DASHBOARD STATE
   ============================================================ */

const dashboardState = {

    initialized: false,

    currentCategory: "all",

    currentSort: "featured",

    searchQuery: "",

    selectedCourse: null,

    enrolledCourses: [],

    recentCourses: [],

    completedCourses: [],

    favoriteCourses: [],

    courseProgress: {},

    loading: false,

    error: null,

    user: {

        name: "Student",

        email: "",

        avatar: "",

        level: "Beginner",

        streak: 0,

        points: 0

    }

};


/* ============================================================
   03 — COURSE DATABASE
   ============================================================ */

const COURSE_DATABASE = [

    {
        id: "python-foundations",

        title: "Python Foundations",

        category: "python",

        level: "Beginner",

        duration: "8 Weeks",

        lessons: 42,

        rating: 4.9,

        students: 0,

        progress: 0,

        featured: true,

        icon: "🐍",

        description:
            "Learn Python programming from the fundamentals through practical projects.",

        skills: [
            "Variables",
            "Functions",
            "Loops",
            "Data Structures",
            "OOP"
        ]

    },


    {
        id: "java-core",

        title: "Java Core Programming",

        category: "java",

        level: "Beginner",

        duration: "10 Weeks",

        lessons: 55,

        rating: 4.8,

        students: 0,

        progress: 0,

        featured: true,

        icon: "☕",

        description:
            "Build a strong foundation in Java programming and object-oriented design.",

        skills: [
            "Java Syntax",
            "OOP",
            "Collections",
            "Exceptions",
            "Projects"
        ]

    },


    {
        id: "c-programming",

        title: "C Programming",

        category: "c",

        level: "Beginner",

        duration: "7 Weeks",

        lessons: 38,

        rating: 4.8,

        students: 0,

        progress: 0,

        featured: false,

        icon: "©️",

        description:
            "Understand programming fundamentals and problem solving using C.",

        skills: [
            "Pointers",
            "Arrays",
            "Functions",
            "Memory",
            "Algorithms"
        ]

    },


    {
        id: "cpp-programming",

        title: "C++ Mastery",

        category: "cpp",

        level: "Intermediate",

        duration: "10 Weeks",

        lessons: 62,

        rating: 4.9,

        students: 0,

        progress: 0,

        featured: true,

        icon: "⚙️",

        description:
            "Develop strong C++ programming and object-oriented programming skills.",

        skills: [
            "STL",
            "OOP",
            "Templates",
            "Memory",
            "Algorithms"
        ]

    },


    {
        id: "ai-machine-learning",

        title: "AI & Machine Learning",

        category: "ai",

        level: "Intermediate",

        duration: "12 Weeks",

        lessons: 70,

        rating: 4.9,

        students: 0,

        progress: 0,

        featured: true,

        icon: "🤖",

        description:
            "Explore artificial intelligence, machine learning and practical model building.",

        skills: [
            "Python",
            "ML",
            "Data",
            "Models",
            "Projects"
        ]

    },


    {
        id: "web-development",

        title: "Modern Web Development",

        category: "web",

        level: "Beginner",

        duration: "9 Weeks",

        lessons: 50,

        rating: 4.9,

        students: 0,

        progress: 0,

        featured: true,

        icon: "🌐",

        description:
            "Learn how modern websites are designed, structured and made interactive.",

        skills: [
            "HTML",
            "CSS",
            "JavaScript",
            "Responsive Design",
            "Projects"
        ]

    },


    {
        id: "data-structures",

        title: "Data Structures & Algorithms",

        category: "dsa",

        level: "Intermediate",

        duration: "12 Weeks",

        lessons: 75,

        rating: 4.9,

        students: 0,

        progress: 0,

        featured: true,

        icon: "🧠",

        description:
            "Develop algorithmic thinking and learn important data structures.",

        skills: [
            "Arrays",
            "Trees",
            "Graphs",
            "Sorting",
            "Searching"
        ]

    },


    {
        id: "cyber-security",

        title: "Cyber Security Fundamentals",

        category: "cyber",

        level: "Beginner",

        duration: "8 Weeks",

        lessons: 45,

        rating: 4.8,

        students: 0,

        progress: 0,

        featured: false,

        icon: "🔐",

        description:
            "Learn the foundations of cybersecurity and secure computing.",

        skills: [
            "Security",
            "Networks",
            "Authentication",
            "Privacy",
            "Defence"
        ]

    }

];


/* ============================================================
   04 — DOM HELPERS
   ============================================================ */

const $ = (selector, parent = document) => {

    return parent.querySelector(selector);

};


const $$ = (selector, parent = document) => {

    return Array.from(
        parent.querySelectorAll(selector)
    );

};


const createElement = (tag, className = "", text = "") => {

    const element = document.createElement(tag);

    if (className) {

        element.className = className;

    }

    if (text) {

        element.textContent = text;

    }

    return element;

};


/* ============================================================
   05 — SAFE HTML UTILITY
   ============================================================ */

const escapeHTML = (value) => {

    const temporary = document.createElement("div");

    temporary.textContent = String(value ?? "");

    return temporary.innerHTML;

};


/* ============================================================
   06 — LOCAL STORAGE
   ============================================================ */

const storage = {

    get(key, fallback = null) {

        try {

            const value = localStorage.getItem(key);

            if (!value) {

                return fallback;

            }

            return JSON.parse(value);

        } catch (error) {

            console.warn(
                "Storage read failed:",
                error
            );

            return fallback;

        }

    },


    set(key, value) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );

            return true;

        } catch (error) {

            console.warn(
                "Storage write failed:",
                error
            );

            return false;

        }

    },


    remove(key) {

        try {

            localStorage.removeItem(key);

        } catch (error) {

            console.warn(
                "Storage removal failed:",
                error
            );

        }

    }

};


/* ============================================================
   07 — LOAD DASHBOARD STATE
   ============================================================ */

function loadDashboardState() {

    const savedState = storage.get(
        DASHBOARD_CONFIG.STORAGE_KEY,
        null
    );


    if (!savedState) {

        return;

    }


    if (savedState.user) {

        dashboardState.user = {

            ...dashboardState.user,

            ...savedState.user

        };

    }


    dashboardState.enrolledCourses =
        savedState.enrolledCourses || [];


    dashboardState.recentCourses =
        savedState.recentCourses || [];


    dashboardState.completedCourses =
        savedState.completedCourses || [];


    dashboardState.favoriteCourses =
        savedState.favoriteCourses || [];


    dashboardState.courseProgress =
        savedState.courseProgress || {};

}


/* ============================================================
   08 — SAVE DASHBOARD STATE
   ============================================================ */

function saveDashboardState() {

    storage.set(

        DASHBOARD_CONFIG.STORAGE_KEY,

        {

            user: dashboardState.user,

            enrolledCourses:
                dashboardState.enrolledCourses,

            recentCourses:
                dashboardState.recentCourses,

            completedCourses:
                dashboardState.completedCourses,

            favoriteCourses:
                dashboardState.favoriteCourses,

            courseProgress:
                dashboardState.courseProgress

        }

    );

}


/* ============================================================
   09 — GET COURSE
   ============================================================ */

function getCourse(courseId) {

    return COURSE_DATABASE.find(

        course => course.id === courseId

    );

}


/* ============================================================
   10 — GET COURSE PROGRESS
   ============================================================ */

function getCourseProgress(courseId) {

    return Number(

        dashboardState.courseProgress[courseId] || 0

    );

}


/* ============================================================
   11 — UPDATE COURSE PROGRESS
   ============================================================ */

function updateCourseProgress(courseId, progress) {

    const course = getCourse(courseId);

    if (!course) {

        return;

    }


    const safeProgress = Math.min(

        100,

        Math.max(

            0,

            Number(progress) || 0

        )

    );


    dashboardState.courseProgress[courseId] =
        safeProgress;


    course.progress =
        safeProgress;


    if (

        safeProgress >= 100 &&

        !dashboardState.completedCourses.includes(courseId)

    ) {

        dashboardState.completedCourses.push(
            courseId
        );

    }


    saveDashboardState();

    renderDashboardStatistics();

    renderCourses();

}


/* ============================================================
   12 — ENROLL COURSE
   ============================================================ */

function enrollInCourse(courseId) {

    const course = getCourse(courseId);

    if (!course) {

        return;

    }


    if (

        !dashboardState.enrolledCourses.includes(courseId)

    ) {

        dashboardState.enrolledCourses.push(
            courseId
        );

    }


    addRecentCourse(courseId);

    saveDashboardState();

    renderDashboardStatistics();

    renderCourses();

    showDashboardNotification(

        `You are enrolled in ${course.title}.`

    );


    trackDashboardEvent(

        "course_enrolled",

        {

            course_id: courseId,

            course_title: course.title

        }

    );

}


/* ============================================================
   13 — ADD RECENT COURSE
   ============================================================ */

function addRecentCourse(courseId) {

    dashboardState.recentCourses =

        dashboardState.recentCourses.filter(

            id => id !== courseId

        );


    dashboardState.recentCourses.unshift(
        courseId
    );


    dashboardState.recentCourses =

        dashboardState.recentCourses.slice(

            0,

            DASHBOARD_CONFIG.MAX_RECENT_COURSES

        );

}


/* ============================================================
   14 — FAVORITE COURSE
   ============================================================ */

function toggleFavoriteCourse(courseId) {

    const index =
        dashboardState.favoriteCourses.indexOf(
            courseId
        );


    if (index === -1) {

        dashboardState.favoriteCourses.push(
            courseId
        );

    } else {

        dashboardState.favoriteCourses.splice(
            index,
            1
        );

    }


    saveDashboardState();

    renderCourses();


    trackDashboardEvent(

        "course_favorite_toggle",

        {

            course_id: courseId,

            favorite:
                index === -1

        }

    );

}


/* ============================================================
   15 — FILTER COURSES
   ============================================================ */

function filterCourses() {

    const query =
        dashboardState.searchQuery
            .trim()
            .toLowerCase();


    const category =
        dashboardState.currentCategory;


    return COURSE_DATABASE.filter(course => {

        const categoryMatches =

            category === "all" ||

            course.category === category;


        const searchMatches =

            !query ||

            course.title
                .toLowerCase()
                .includes(query) ||

            course.description
                .toLowerCase()
                .includes(query) ||

            course.skills.some(

                skill =>

                    skill
                        .toLowerCase()
                        .includes(query)

            );


        return (

            categoryMatches &&

            searchMatches

        );

    });

}


/* ============================================================
   16 — SORT COURSES
   ============================================================ */

function sortCourses(courses) {

    const sorted = [...courses];


    switch (

        dashboardState.currentSort

    ) {

        case "rating":

            return sorted.sort(

                (a, b) =>

                    b.rating - a.rating

            );


        case "duration":

            return sorted.sort(

                (a, b) =>

                    a.lessons - b.lessons

            );


        case "progress":

            return sorted.sort(

                (a, b) =>

                    getCourseProgress(b.id) -

                    getCourseProgress(a.id)

            );


        case "alphabetical":

            return sorted.sort(

                (a, b) =>

                    a.title.localeCompare(
                        b.title
                    )

            );


        case "featured":

        default:

            return sorted.sort(

                (a, b) =>

                    Number(b.featured) -

                    Number(a.featured)

            );

    }

}


/* ============================================================
   17 — COURSE CARD
   ============================================================ */

function createCourseCard(course) {

    const progress =
        getCourseProgress(course.id);


    const enrolled =
        dashboardState.enrolledCourses.includes(
            course.id
        );


    const favorite =
        dashboardState.favoriteCourses.includes(
            course.id
        );


    const card =
        createElement(
            "article",
            "course-card"
        );


    card.dataset.courseId =
        course.id;

    card.dataset.category =
        course.category;


    card.innerHTML = `

        <div class="course-card-header">

            <div class="course-icon">

                ${escapeHTML(course.icon)}

            </div>

            <button
                type="button"
                class="course-favorite-btn"
                data-action="favorite"
                data-course-id="${escapeHTML(course.id)}"
                aria-label="Favorite course"
            >

                ${favorite ? "★" : "☆"}

            </button>

        </div>


        <div class="course-card-body">

            <span class="course-category">

                ${escapeHTML(course.category)}

            </span>


            <h3 class="course-title">

                ${escapeHTML(course.title)}

            </h3>


            <p class="course-description">

                ${escapeHTML(course.description)}

            </p>


            <div class="course-meta">

                <span>

                    ${escapeHTML(course.level)}

                </span>

                <span>

                    ${escapeHTML(course.duration)}

                </span>

                <span>

                    ${course.lessons} Lessons

                </span>

            </div>


            <div class="course-rating">

                ★ ${course.rating}

            </div>


            <div class="course-progress">

                <div class="course-progress-top">

                    <span>Progress</span>

                    <span>${progress}%</span>

                </div>


                <div class="progress-track">

                    <div
                        class="progress-fill"
                        style="width:${progress}%"
                    ></div>

                </div>

            </div>


            <div class="course-actions">

                <button
                    type="button"
                    class="start-course-btn"
                    data-action="start"
                    data-course-id="${escapeHTML(course.id)}"
                >

                    ${
                        enrolled
                            ? "Continue Course"
                            : "Start Course"
                    }

                </button>


                <button
                    type="button"
                    class="course-details-btn"
                    data-action="details"
                    data-course-id="${escapeHTML(course.id)}"
                >

                    Details

                </button>

            </div>

        </div>

    `;


    return card;

}


/* ============================================================
   18 — RENDER COURSES
   ============================================================ */

function renderCourses() {

    const courseGrid =

        $("#courseGrid") ||

        $(".course-grid");


    if (!courseGrid) {

        return;

    }


    const courses = sortCourses(

        filterCourses()

    );


    courseGrid.innerHTML = "";


    if (!courses.length) {

        const emptyState =

            createElement(

                "div",

                "course-empty-state"

            );


        emptyState.innerHTML = `

            <div class="empty-icon">
                🔎
            </div>

            <h3>
                No courses found
            </h3>

            <p>
                Try another search or category.
            </p>

        `;


        courseGrid.appendChild(
            emptyState
        );

        return;

    }


    courses.forEach(course => {

        courseGrid.appendChild(

            createCourseCard(course)

        );

    });


    bindCourseActions();

}


/* ============================================================
   19 — COURSE ACTIONS
   ============================================================ */

function bindCourseActions() {

    $$(".course-card").forEach(card => {

        card.addEventListener(
            "click",
            handleCourseCardClick
        );

    });

}


/* ============================================================
   20 — COURSE CARD CLICK
   ============================================================ */

function handleCourseCardClick(event) {

    const button =
        event.target.closest(
            "[data-action]"
        );


    if (!button) {

        return;

    }


    const action =
        button.dataset.action;


    const courseId =
        button.dataset.courseId;


    if (!courseId) {

        return;

    }


    switch (action) {

        case "start":

            startCourse(courseId);

            break;


        case "details":

            openCourseDetails(courseId);

            break;


        case "favorite":

            toggleFavoriteCourse(courseId);

            break;

    }

}


/* ============================================================
   21 — START COURSE
   ============================================================ */

function startCourse(courseId) {

    const course = getCourse(courseId);

    if (!course) {

        return;

    }


    enrollInCourse(courseId);


    const progress =
        getCourseProgress(courseId);


    dashboardState.selectedCourse =
        courseId;


    trackDashboardEvent(

        "course_started",

        {

            course_id: courseId,

            progress

        }

    );


    openCourseDetails(courseId);

}


/* ============================================================
   22 — COURSE DETAILS
   ============================================================ */

function openCourseDetails(courseId) {

    const course = getCourse(courseId);

    if (!course) {

        return;

    }


    dashboardState.selectedCourse =
        courseId;


    const progress =
        getCourseProgress(courseId);


    const modal =
        $("#courseDetailsModal");


    if (!modal) {

        showDashboardNotification(

            `${course.title} — ${progress}% complete`

        );

        return;

    }


    const title =
        modal.querySelector(
            ".course-modal-title"
        );


    const description =
        modal.querySelector(
            ".course-modal-description"
        );


    const content =
        modal.querySelector(
            ".course-modal-content"
        );


    if (title) {

        title.textContent =
            course.title;

    }


    if (description) {

        description.textContent =
            course.description;

    }


    if (content) {

        content.innerHTML = `

            <div class="course-modal-meta">

                <span>
                    ${escapeHTML(course.level)}
                </span>

                <span>
                    ${escapeHTML(course.duration)}
                </span>

                <span>
                    ${course.lessons} Lessons
                </span>

            </div>


            <h4>Skills covered</h4>


            <ul>

                ${course.skills.map(

                    skill =>

                        `<li>
                            ${escapeHTML(skill)}
                        </li>`

                ).join("")}

            </ul>


            <div class="course-modal-progress">

                Current progress:
                <strong>${progress}%</strong>

            </div>

        `;

    }


    modal.classList.add("open");

    modal.setAttribute(
        "aria-hidden",
        "false"
    );

}


/* ============================================================
   23 — CLOSE COURSE DETAILS
   ============================================================ */

function closeCourseDetails() {

    const modal =
        $("#courseDetailsModal");


    if (!modal) {

        return;

    }


    modal.classList.remove("open");

    modal.setAttribute(
        "aria-hidden",
        "true"
    );

}


/* ============================================================
   24 — CATEGORY FILTER
   ============================================================ */

function initializeCourseFilters() {

    const filterButtons = $$(
        "[data-category-filter]"
    );


    filterButtons.forEach(button => {

        button.addEventListener(
            "click",
            () => {

                dashboardState.currentCategory =

                    button.dataset.categoryFilter ||

                    "all";


                filterButtons.forEach(
                    item => {

                        item.classList.remove(
                            "active"
                        );

                    }
                );


                button.classList.add(
                    "active"
                );


                renderCourses();


                trackDashboardEvent(

                    "course_filter",

                    {

                        category:
                            dashboardState.currentCategory

                    }

                );

            }
        );

    });

}


/* ============================================================
   25 — SEARCH
   ============================================================ */

function initializeCourseSearch() {

    const searchInput =

        $("#courseSearch") ||

        $(".course-search-input");


    if (!searchInput) {

        return;

    }


    let timeout;


    searchInput.addEventListener(
        "input",
        event => {

            clearTimeout(timeout);


            timeout = setTimeout(

                () => {

                    dashboardState.searchQuery =
                        event.target.value;


                    renderCourses();

                },

                DASHBOARD_CONFIG.SEARCH_DELAY

            );

        }
    );

}


/* ============================================================
   26 — SORTING
   ============================================================ */

function initializeCourseSorting() {

    const sortSelect =

        $("#courseSort") ||

        $(".course-sort-select");


    if (!sortSelect) {

        return;

    }


    sortSelect.addEventListener(

        "change",

        event => {

            dashboardState.currentSort =
                event.target.value;


            renderCourses();

        }

    );

}


/* ============================================================
   27 — DASHBOARD STATISTICS
   ============================================================ */

function calculateDashboardStatistics() {

    const enrolled =
        dashboardState.enrolledCourses.length;


    const completed =
        dashboardState.completedCourses.length;


    const totalProgress =

        dashboardState.enrolledCourses.reduce(

            (total, courseId) =>

                total +
                getCourseProgress(courseId),

            0

        );


    const averageProgress =

        enrolled

            ? Math.round(
                totalProgress / enrolled
            )

            : 0;


    return {

        enrolled,

        completed,

        averageProgress,

        streak:
            dashboardState.user.streak,

        points:
            dashboardState.user.points

    };

}


/* ============================================================
   28 — RENDER STATISTICS
   ============================================================ */

function renderDashboardStatistics() {

    const stats =
        calculateDashboardStatistics();


    const mappings = {

        enrolled:
            [
                "#enrolledCourses",
                "[data-stat='enrolled']"
            ],

        completed:
            [
                "#completedCourses",
                "[data-stat='completed']"
            ],

        averageProgress:
            [
                "#overallProgress",
                "[data-stat='progress']"
            ],

        streak:
            [
                "#learningStreak",
                "[data-stat='streak']"
            ],

        points:
            [
                "#studentPoints",
                "[data-stat='points']"
            ]

    };


    Object.entries(mappings).forEach(

        ([key, selectors]) => {

            selectors.forEach(selector => {

                const element =
                    $(selector);


                if (!element) {

                    return;

                }


                element.textContent =
                    key === "averageProgress"

                        ? `${stats[key]}%`

                        : stats[key];

            });

        }

    );


    const progressBars = $$(
        "[data-overall-progress]"
    );


    progressBars.forEach(bar => {

        bar.style.width =
            `${stats.averageProgress}%`;

    });

}


/* ============================================================
   29 — WELCOME MESSAGE
   ============================================================ */

function renderWelcomeMessage() {

    const welcomeElements = $$(
        "[data-user-name]"
    );


    welcomeElements.forEach(element => {

        element.textContent =
            dashboardState.user.name;

    });


    const welcomeTitle =
        $("#welcomeTitle");


    if (welcomeTitle) {

        welcomeTitle.textContent =

            `Welcome back, ${dashboardState.user.name}`;

    }

}


/* ============================================================
   30 — CONTINUE LEARNING
   ============================================================ */

function getContinueLearningCourse() {

    const recent =
        dashboardState.recentCourses;


    for (const courseId of recent) {

        const progress =
            getCourseProgress(courseId);


        if (

            dashboardState.enrolledCourses.includes(
                courseId
            ) &&

            progress < 100

        ) {

            return getCourse(courseId);

        }

    }


    for (
        const courseId of dashboardState.enrolledCourses
    ) {

        const progress =
            getCourseProgress(courseId);


        if (progress < 100) {

            return getCourse(courseId);

        }

    }


    return null;

}


/* ============================================================
   31 — RENDER CONTINUE LEARNING
   ============================================================ */

function renderContinueLearning() {

    const container =
        $("#continueLearning") ||

        $(".continue-learning-card");


    if (!container) {

        return;

    }


    const course =
        getContinueLearningCourse();


    if (!course) {

        container.innerHTML = `

            <div class="continue-empty">

                <h3>
                    Start your learning journey
                </h3>

                <p>
                    Choose a course to begin.
                </p>

            </div>

        `;

        return;

    }


    const progress =
        getCourseProgress(course.id);


    container.innerHTML = `

        <div class="continue-course-icon">

            ${escapeHTML(course.icon)}

        </div>


        <div class="continue-course-info">

            <span>
                Continue Learning
            </span>

            <h3>
                ${escapeHTML(course.title)}
            </h3>


            <div class="progress-track">

                <div
                    class="progress-fill"
                    style="width:${progress}%"
                ></div>

            </div>


            <small>
                ${progress}% completed
            </small>

        </div>


        <button
            type="button"
            class="continue-course-btn"
            data-continue-course="${escapeHTML(course.id)}"
        >

            Continue

        </button>

    `;


    const button =
        container.querySelector(
            "[data-continue-course]"
        );


    if (button) {

        button.addEventListener(

            "click",

            () => startCourse(course.id)

        );

    }

}


/* ============================================================
   32 — RECENT ACTIVITY
   ============================================================ */

function renderRecentActivity() {

    const container =
        $("#recentActivity");


    if (!container) {

        return;

    }


    const recent =
        dashboardState.recentCourses

            .map(id => getCourse(id))

            .filter(Boolean)

            .slice(0, 5);


    if (!recent.length) {

        container.innerHTML = `

            <div class="activity-empty">

                No learning activity yet.

            </div>

        `;

        return;

    }


    container.innerHTML = recent.map(

        course => {

            const progress =
                getCourseProgress(course.id);


            return `

                <div
                    class="activity-item"
                    data-course-id="${escapeHTML(course.id)}"
                >

                    <div class="activity-icon">

                        ${escapeHTML(course.icon)}

                    </div>


                    <div class="activity-content">

                        <strong>

                            ${escapeHTML(course.title)}

                        </strong>

                        <span>

                            ${progress}% completed

                        </span>

                    </div>

                </div>

            `;

        }

    ).join("");

}


/* ============================================================
   33 — DASHBOARD NOTIFICATION
   ============================================================ */

function showDashboardNotification(message) {

    let container =
        $("#dashboardNotifications");


    if (!container) {

        container =
            createElement(
                "div",
                "dashboard-notifications"
            );

        container.id =
            "dashboardNotifications";


        document.body.appendChild(
            container
        );

    }


    const notification =
        createElement(
            "div",
            "dashboard-notification"
        );


    notification.textContent =
        message;


    container.appendChild(
        notification
    );


    requestAnimationFrame(() => {

        notification.classList.add(
            "visible"
        );

    });


    setTimeout(() => {

        notification.classList.remove(
            "visible"
        );


        setTimeout(() => {

            notification.remove();

        }, 300);

    }, 3000);

}


/* ============================================================
   34 — ANALYTICS EVENT SYSTEM
   ============================================================ */

function trackDashboardEvent(
    eventName,
    parameters = {}
) {

    try {

        if (

            typeof window.gtag ===
            "function"

        ) {

            window.gtag(

                "event",

                eventName,

                parameters

            );

        }

    } catch (error) {

        console.warn(
            "Analytics event failed:",
            error
        );

    }


    console.debug(

        `[ADOPT SKILL] ${eventName}`,

        parameters

    );

}


/* ============================================================
   35 — COURSE MODAL EVENTS
   ============================================================ */

function initializeCourseModal() {

    const modal =
        $("#courseDetailsModal");


    if (!modal) {

        return;

    }


    const closeButtons = $$(
        "[data-close-course-modal]",
        modal
    );


    closeButtons.forEach(button => {

        button.addEventListener(

            "click",

            closeCourseDetails

        );

    });


    modal.addEventListener(

        "click",

        event => {

            if (
                event.target === modal
            ) {

                closeCourseDetails();

            }

        }

    );


    document.addEventListener(

        "keydown",

        event => {

            if (
                event.key === "Escape"
            ) {

                closeCourseDetails();

            }

        }

    );

}


/* ============================================================
   36 — DASHBOARD API STRUCTURE
   ============================================================ */

/*
    FUTURE BACKEND INTEGRATION

    Do not put secret API keys here.

    The frontend should communicate with your own backend.

    Example:

        Browser
           |
           v
        ADOPT SKILL API
           |
           v
        Database / AI service

    Future API base URL:

        ""

    Future authenticated request:

        Authorization:
        Bearer [TOKEN]

    Keep real credentials on the server.
*/


const dashboardAPI = {


    async request(endpoint, options = {}) {

        if (!DASHBOARD_CONFIG.API_BASE_URL) {

            console.info(
                "Dashboard API is not configured yet."
            );

            return null;

        }


        const headers = {

            "Content-Type":
                "application/json",

            ...(options.headers || {})

        };


        if (DASHBOARD_CONFIG.AUTH_TOKEN) {

            headers.Authorization =

                `Bearer ${DASHBOARD_CONFIG.AUTH_TOKEN}`;

        }


        const response = await fetch(

            `${DASHBOARD_CONFIG.API_BASE_URL}${endpoint}`,

            {

                ...options,

                headers

            }

        );


        if (!response.ok) {

            throw new Error(

                `API request failed: ${response.status}`

            );

        }


        return response.json();

    },


    async getCourses() {

        return this.request(
            "/courses"
        );

    },


    async getUserDashboard() {

        return this.request(
            "/dashboard"
        );

    },


    async updateProgress(
        courseId,
        progress
    ) {

        return this.request(

            `/courses/${courseId}/progress`,

            {

                method: "POST",

                body: JSON.stringify({

                    progress

                })

            }

        );

    }

};


/* ============================================================
   37 — KEYBOARD ACCESSIBILITY
   ============================================================ */

function initializeDashboardKeyboardSupport() {

    document.addEventListener(

        "keydown",

        event => {

            if (
                event.key === "/"
            ) {

                const target =
                    event.target;


                const isTyping =

                    target instanceof
                        HTMLInputElement ||

                    target instanceof
                        HTMLTextAreaElement;


                if (isTyping) {

                    return;

                }


                const searchInput =

                    $("#courseSearch") ||

                    $(".course-search-input");


                if (searchInput) {

                    event.preventDefault();

                    searchInput.focus();

                }

            }

        }

    );

}


/* ============================================================
   38 — DASHBOARD REFRESH
   ============================================================ */

function refreshDashboard() {

    renderWelcomeMessage();

    renderDashboardStatistics();

    renderCourses();

    renderContinueLearning();

    renderRecentActivity();

}


/* ============================================================
   39 — DASHBOARD INITIALIZATION
   ============================================================ */

function initializeDashboard() {

    if (
        dashboardState.initialized
    ) {

        return;

    }


    dashboardState.loading =
        true;


    try {

        loadDashboardState();

        initializeCourseFilters();

        initializeCourseSearch();

        initializeCourseSorting();

        initializeCourseModal();

        initializeDashboardKeyboardSupport();

        refreshDashboard();


        dashboardState.initialized =
            true;


        trackDashboardEvent(

            "dashboard_loaded",

            {

                course_count:
                    COURSE_DATABASE.length,

                enrolled_count:
                    dashboardState.enrolledCourses.length

            }

        );

    } catch (error) {

        dashboardState.error =
            error;


        console.error(

            "Dashboard initialization failed:",

            error

        );

    } finally {

        dashboardState.loading =
            false;

    }

}


/* ============================================================
   40 — DOM READY
   ============================================================ */

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(

        "DOMContentLoaded",

        initializeDashboard

    );

} else {

    initializeDashboard();

}


/* ============================================================
   END OF PART 8
   ============================================================ */
/* ============================================================
   ADOPT SKILL
   PART 9 — DATA, PROGRESS, CERTIFICATES & DASHBOARD INTEGRATION
   ============================================================

   IMPORTANT:
   - This file is designed to work with the previous parts.
   - Replace placeholder values later.
   - NEVER put private API keys directly into frontend JavaScript.
   - Backend/server environment variables should be used for secrets.
   - This part uses localStorage for the initial frontend prototype.
   - A real production database can be connected later.
   ============================================================ */

"use strict";

/* ============================================================
   1. CONFIGURATION
   ============================================================ */

const ADOPT_CONFIG = {

    APP_NAME: "ADOPT SKILL",

    VERSION: "1.0.0",

    /* --------------------------------------------------------
       Dashboard URL
       -------------------------------------------------------- */

    DASHBOARD_URL: "",

    /* --------------------------------------------------------
       Backend/API URL
       -------------------------------------------------------- */

    API_BASE_URL: "",

    /* --------------------------------------------------------
       Authentication endpoint
       -------------------------------------------------------- */

    AUTH_ENDPOINT: "",

    /* --------------------------------------------------------
       Progress endpoint
       -------------------------------------------------------- */

    PROGRESS_ENDPOINT: "",

    /* --------------------------------------------------------
       Certificate endpoint
       -------------------------------------------------------- */

    CERTIFICATE_ENDPOINT: "",

    /* --------------------------------------------------------
       AI service endpoint
       -------------------------------------------------------- */

    AI_ENDPOINT: "",

    /* --------------------------------------------------------
       Public configuration placeholder
       -------------------------------------------------------- */

    PUBLIC_KEY: "",

    /* --------------------------------------------------------
       DO NOT PLACE PRIVATE API KEYS HERE.
       -------------------------------------------------------- */

    PRIVATE_API_KEY: "",

    /* --------------------------------------------------------
       Storage namespace
       -------------------------------------------------------- */

    STORAGE_PREFIX: "adopt_skill_"

};


/* ============================================================
   2. STORAGE KEYS
   ============================================================ */

const STORAGE_KEYS = {

    USER: `${ADOPT_CONFIG.STORAGE_PREFIX}user`,

    COURSES: `${ADOPT_CONFIG.STORAGE_PREFIX}courses`,

    PROGRESS: `${ADOPT_CONFIG.STORAGE_PREFIX}progress`,

    CERTIFICATES: `${ADOPT_CONFIG.STORAGE_PREFIX}certificates`,

    SETTINGS: `${ADOPT_CONFIG.STORAGE_PREFIX}settings`,

    CHAT_HISTORY: `${ADOPT_CONFIG.STORAGE_PREFIX}chat_history`,

    NOTIFICATIONS: `${ADOPT_CONFIG.STORAGE_PREFIX}notifications`,

    RECENT_COURSES: `${ADOPT_CONFIG.STORAGE_PREFIX}recent_courses`

};


/* ============================================================
   3. SAFE STORAGE HELPERS
   ============================================================ */

const StorageManager = {

    get(key, fallback = null) {

        try {

            const value = localStorage.getItem(key);

            if (value === null) {

                return fallback;

            }

            return JSON.parse(value);

        } catch (error) {

            console.error(
                "Storage read error:",
                error
            );

            return fallback;

        }

    },


    set(key, value) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );

            return true;

        } catch (error) {

            console.error(
                "Storage write error:",
                error
            );

            return false;

        }

    },


    remove(key) {

        try {

            localStorage.removeItem(key);

            return true;

        } catch (error) {

            console.error(
                "Storage removal error:",
                error
            );

            return false;

        }

    },


    clearAdoptSkillData() {

        Object.values(STORAGE_KEYS).forEach(
            key => {

                localStorage.removeItem(key);

            }
        );

    }

};


/* ============================================================
   4. DEFAULT USER
   ============================================================ */

const DEFAULT_USER = {

    id: "",

    name: "Student",

    email: "",

    avatar: "",

    role: "student",

    joinedAt: null,

    lastLogin: null,

    level: 1,

    points: 0,

    streak: 0

};


/* ============================================================
   5. USER MANAGER
   ============================================================ */

const UserManager = {

    getUser() {

        return StorageManager.get(
            STORAGE_KEYS.USER,
            DEFAULT_USER
        );

    },


    saveUser(user) {

        return StorageManager.set(
            STORAGE_KEYS.USER,
            user
        );

    },


    updateUser(updates) {

        const currentUser =
            this.getUser();

        const updatedUser = {

            ...currentUser,

            ...updates

        };

        this.saveUser(
            updatedUser
        );

        EventBus.emit(
            "userUpdated",
            updatedUser
        );

        return updatedUser;

    },


    initialize() {

        const existingUser =
            StorageManager.get(
                STORAGE_KEYS.USER
            );

        if (!existingUser) {

            this.saveUser(
                DEFAULT_USER
            );

        }

    }

};


/* ============================================================
   6. EVENT BUS
   ============================================================ */

const EventBus = {

    events: {},


    on(eventName, callback) {

        if (
            !this.events[eventName]
        ) {

            this.events[eventName] = [];

        }

        this.events[eventName].push(
            callback
        );

    },


    emit(eventName, data) {

        const listeners =
            this.events[eventName];

        if (!listeners) {

            return;

        }

        listeners.forEach(
            callback => {

                try {

                    callback(data);

                } catch (error) {

                    console.error(
                        `Event error: ${eventName}`,
                        error
                    );

                }

            }
        );

    },


    off(eventName, callback) {

        if (
            !this.events[eventName]
        ) {

            return;

        }

        this.events[eventName] =
            this.events[eventName]
                .filter(
                    listener =>
                        listener !== callback
                );

    }

};


/* ============================================================
   7. COURSE DATABASE
   ============================================================ */

const DEFAULT_COURSES = [

    {
        id: "python",

        title: "Python Programming",

        category: "programming",

        level: "beginner",

        description:
            "Learn Python fundamentals, functions, data structures and practical programming.",

        duration: "40 hours",

        lessons: 40,

        icon: "🐍",

        color: "blue"

    },


    {
        id: "java",

        title: "Java Programming",

        category: "programming",

        level: "beginner",

        description:
            "Build a strong foundation in Java programming and object-oriented concepts.",

        duration: "45 hours",

        lessons: 45,

        icon: "☕",

        color: "orange"

    },


    {
        id: "c",

        title: "C Programming",

        category: "programming",

        level: "beginner",

        description:
            "Master C programming fundamentals, pointers, functions and memory concepts.",

        duration: "35 hours",

        lessons: 35,

        icon: "C",

        color: "purple"

    },


    {
        id: "cpp",

        title: "C++ Programming",

        category: "programming",

        level: "intermediate",

        description:
            "Learn modern C++ concepts, OOP, STL and problem-solving techniques.",

        duration: "45 hours",

        lessons: 45,

        icon: "C++",

        color: "cyan"

    },


    {
        id: "ai-ml",

        title: "AI & Machine Learning",

        category: "ai",

        level: "intermediate",

        description:
            "Explore artificial intelligence, machine learning concepts and practical workflows.",

        duration: "60 hours",

        lessons: 60,

        icon: "🤖",

        color: "green"

    },


    {
        id: "web-development",

        title: "Web Development",

        category: "web",

        level: "beginner",

        description:
            "Learn HTML, CSS and JavaScript while building responsive websites.",

        duration: "50 hours",

        lessons: 50,

        icon: "🌐",

        color: "blue"

    },

    {
        id: "data-structures",

        title: "Data Structures",

        category: "computer-science",

        level: "intermediate",

        description:
            "Understand arrays, linked lists, stacks, queues, trees and graphs.",

        duration: "50 hours",

        lessons: 50,

        icon: "🧠",

        color: "purple"

    }

];


/* ============================================================
   8. COURSE MANAGER
   ============================================================ */

const CourseManager = {

    initialize() {

        const courses =
            StorageManager.get(
                STORAGE_KEYS.COURSES
            );

        if (!courses) {

            StorageManager.set(
                STORAGE_KEYS.COURSES,
                DEFAULT_COURSES
            );

        }

    },


    getAll() {

        return StorageManager.get(
            STORAGE_KEYS.COURSES,
            DEFAULT_COURSES
        );

    },


    getById(courseId) {

        return this
            .getAll()
            .find(
                course =>
                    course.id === courseId
            );

    },


    search(query) {

        const normalizedQuery =
            String(query)
                .trim()
                .toLowerCase();

        if (!normalizedQuery) {

            return this.getAll();

        }

        return this
            .getAll()
            .filter(course => {

                return (

                    course.title
                        .toLowerCase()
                        .includes(
                            normalizedQuery
                        )

                    ||

                    course.description
                        .toLowerCase()
                        .includes(
                            normalizedQuery
                        )

                );

            });

    },


    filterByCategory(category) {

        if (
            !category ||
            category === "all"
        ) {

            return this.getAll();

        }

        return this
            .getAll()
            .filter(
                course =>
                    course.category ===
                    category
            );

    }

};


/* ============================================================
   9. PROGRESS MODEL
   ============================================================ */

function createDefaultProgress(courseId) {

    return {

        courseId,

        completedLessons: 0,

        totalLessons: 0,

        percentage: 0,

        started: false,

        completed: false,

        startedAt: null,

        completedAt: null,

        lastAccessedAt: null,

        currentLesson: 1

    };

}


/* ============================================================
   10. PROGRESS MANAGER
   ============================================================ */

const ProgressManager = {

    getAll() {

        return StorageManager.get(
            STORAGE_KEYS.PROGRESS,
            {}
        );

    },


    saveAll(progress) {

        StorageManager.set(
            STORAGE_KEYS.PROGRESS,
            progress
        );

    },


    get(courseId) {

        const progress =
            this.getAll();

        return (
            progress[courseId] ||
            createDefaultProgress(
                courseId
            )
        );

    },


    startCourse(courseId) {

        const allProgress =
            this.getAll();

        const existing =
            this.get(courseId);

        const updated = {

            ...existing,

            courseId,

            started: true,

            startedAt:
                existing.startedAt ||
                new Date().toISOString(),

            lastAccessedAt:
                new Date().toISOString()

        };

        allProgress[courseId] =
            updated;

        this.saveAll(
            allProgress
        );

        this.addRecentCourse(
            courseId
        );

        EventBus.emit(
            "courseStarted",
            updated
        );

        return updated;

    },


    completeLesson(
        courseId,
        lessonNumber,
        totalLessons
    ) {

        const allProgress =
            this.getAll();

        const current =
            this.get(courseId);

        const safeTotal =
            Math.max(
                1,
                Number(totalLessons) || 1
            );

        const safeLesson =
            Math.min(
                safeTotal,
                Math.max(
                    0,
                    Number(lessonNumber) || 0
                )
            );

        const percentage =
            Math.round(
                (
                    safeLesson /
                    safeTotal
                ) * 100
            );

        const completed =
            safeLesson >= safeTotal;

        const updated = {

            ...current,

            courseId,

            completedLessons:
                safeLesson,

            totalLessons:
                safeTotal,

            percentage,

            started: true,

            completed,

            currentLesson:
                completed
                    ? safeTotal
                    : safeLesson + 1,

            lastAccessedAt:
                new Date().toISOString(),

            completedAt:
                completed
                    ? new Date().toISOString()
                    : null

        };

        allProgress[courseId] =
            updated;

        this.saveAll(
            allProgress
        );

        this.addRecentCourse(
            courseId
        );

        EventBus.emit(
            "progressUpdated",
            updated
        );

        if (completed) {

            CertificateManager
                .createCertificate(
                    courseId
                );

        }

        return updated;

    },


    getPercentage(courseId) {

        return this
            .get(courseId)
            .percentage || 0;

    },


    getOverallProgress() {

        const courses =
            CourseManager.getAll();

        if (!courses.length) {

            return 0;

        }

        const total =
            courses.reduce(
                (
                    sum,
                    course
                ) => {

                    return (
                        sum +
                        this.getPercentage(
                            course.id
                        )
                    );

                },
                0
            );

        return Math.round(
            total /
            courses.length
        );

    },


    addRecentCourse(courseId) {

        let recent =
            StorageManager.get(
                STORAGE_KEYS.RECENT_COURSES,
                []
            );

        recent =
            recent.filter(
                id =>
                    id !== courseId
            );

        recent.unshift(
            courseId
        );

        recent =
            recent.slice(
                0,
                5
            );

        StorageManager.set(
            STORAGE_KEYS.RECENT_COURSES,
            recent
        );

    },


    getRecentCourses() {

        const ids =
            StorageManager.get(
                STORAGE_KEYS.RECENT_COURSES,
                []
            );

        return ids
            .map(
                id =>
                    CourseManager
                        .getById(id)
            )
            .filter(Boolean);

    }

};


/* ============================================================
   11. CERTIFICATE MANAGER
   ============================================================ */

const CertificateManager = {

    getAll() {

        return StorageManager.get(
            STORAGE_KEYS.CERTIFICATES,
            []
        );

    },


    saveAll(certificates) {

        StorageManager.set(
            STORAGE_KEYS.CERTIFICATES,
            certificates
        );

    },


    getByCourse(courseId) {

        return this
            .getAll()
            .find(
                certificate =>
                    certificate.courseId ===
                    courseId
            );

    },


    createCertificate(courseId) {

        const existing =
            this.getByCourse(
                courseId
            );

        if (existing) {

            return existing;

        }

        const course =
            CourseManager
                .getById(
                    courseId
                );

        if (!course) {

            return null;

        }

        const user =
            UserManager.getUser();

        const certificate = {

            id:
                `CERT-${Date.now()}-${courseId}`,

            courseId,

            courseTitle:
                course.title,

            studentName:
                user.name,

            issuedAt:
                new Date().toISOString(),

            verificationCode:
                this.generateVerificationCode(),

            status:
                "issued"

        };

        const certificates =
            this.getAll();

        certificates.push(
            certificate
        );

        this.saveAll(
            certificates
        );

        EventBus.emit(
            "certificateCreated",
            certificate
        );

        return certificate;

    },


    generateVerificationCode() {

        const random =
            Math.random()
                .toString(36)
                .substring(
                    2,
                    10
                )
                .toUpperCase();

        return `ADOPT-${random}`;

    }

};


/* ============================================================
   12. DASHBOARD STATISTICS
   ============================================================ */

const DashboardManager = {

    getStats() {

        const courses =
            CourseManager.getAll();

        const progress =
            ProgressManager.getAll();

        const certificates =
            CertificateManager.getAll();

        const completedCourses =
            courses.filter(
                course =>
                    progress[
                        course.id
                    ]?.completed
            ).length;

        const startedCourses =
            courses.filter(
                course =>
                    progress[
                        course.id
                    ]?.started
            ).length;

        const totalLessons =
            courses.reduce(
                (
                    total,
                    course
                ) => {

                    return (
                        total +
                        (
                            course.lessons ||
                            0
                        )
                    );

                },
                0
            );

        const completedLessons =
            courses.reduce(
                (
                    total,
                    course
                ) => {

                    return (
                        total +
                        (
                            progress[
                                course.id
                            ]?.completedLessons ||
                            0
                        )
                    );

                },
                0
            );

        return {

            totalCourses:
                courses.length,

            startedCourses,

            completedCourses,

            totalLessons,

            completedLessons,

            certificates:
                certificates.length,

            overallProgress:
                ProgressManager
                    .getOverallProgress()

        };

    },


    render() {

        const stats =
            this.getStats();

        const mappings = {

            totalCourses:
                [
                    "#totalCourses",
                    ".total-courses"
                ],

            startedCourses:
                [
                    "#startedCourses",
                    ".started-courses"
                ],

            completedCourses:
                [
                    "#completedCourses",
                    ".completed-courses"
                ],

            completedLessons:
                [
                    "#completedLessons",
                    ".completed-lessons"
                ],

            certificates:
                [
                    "#certificateCount",
                    ".certificate-count"
                ],

            overallProgress:
                [
                    "#overallProgress",
                    ".overall-progress"
                ]

        };

        Object.entries(
            mappings
        ).forEach(
            (
                [
                    key,
                    selectors
                ]
            ) => {

                selectors.forEach(
                    selector => {

                        const elements =
                            document.querySelectorAll(
                                selector
                            );

                        elements.forEach(
                            element => {

                                element.textContent =
                                    stats[key];

                                if (
                                    key ===
                                    "overallProgress"
                                ) {

                                    element.textContent +=
                                        "%";

                                }

                            }
                        );

                    }
                );

            }
        );

        this.updateProgressBars(
            stats.overallProgress
        );

    },


    updateProgressBars(
        percentage
    ) {

        const bars =
            document.querySelectorAll(
                "[data-overall-progress]"
            );

        bars.forEach(
            bar => {

                bar.style.width =
                    `${percentage}%`;

                bar.setAttribute(
                    "aria-valuenow",
                    percentage
                );

            }
        );

    }

};


/* ============================================================
   13. COURSE CARD RENDERER
   ============================================================ */

const CourseRenderer = {

    render(
        courses,
        container
    ) {

        if (!container) {

            return;

        }

        container.innerHTML = "";

        courses.forEach(
            course => {

                const progress =
                    ProgressManager
                        .get(
                            course.id
                        );

                const card =
                    this.createCard(
                        course,
                        progress
                    );

                container.appendChild(
                    card
                );

            }
        );

    },


    createCard(
        course,
        progress
    ) {

        const article =
            document.createElement(
                "article"
            );

        article.className =
            "course-card";

        article.dataset.category =
            course.category;

        article.dataset.courseId =
            course.id;

        article.innerHTML = `

            <div class="course-card-icon">

                ${course.icon}

            </div>

            <div class="course-card-content">

                <span class="course-level">

                    ${course.level}

                </span>

                <h3>

                    ${escapeHTML(
                        course.title
                    )}

                </h3>

                <p>

                    ${escapeHTML(
                        course.description
                    )}

                </p>

                <div class="course-meta">

                    <span>

                        ${course.duration}

                    </span>

                    <span>

                        ${course.lessons}
                        lessons

                    </span>

                </div>

                <div class="course-progress">

                    <div class="course-progress-track">

                        <div
                            class="course-progress-fill"
                            style="width:${progress.percentage}%"
                        ></div>

                    </div>

                    <span>

                        ${progress.percentage}%

                    </span>

                </div>

                <button
                    type="button"
                    class="start-course-btn"
                    data-course-id="${course.id}"
                >

                    ${
                        progress.completed
                            ? "Review Course"
                            : progress.started
                                ? "Continue Course"
                                : "Start Course"
                    }

                </button>

            </div>

        `;

        return article;

    }

};


/* ============================================================
   14. HTML ESCAPE FUNCTION
   ============================================================ */

function escapeHTML(value) {

    return String(value)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


/* ============================================================
   15. COURSE ACTION HANDLER
   ============================================================ */

function handleCourseAction(
    courseId
) {

    const course =
        CourseManager
            .getById(
                courseId
            );

    if (!course) {

        console.warn(
            "Course not found:",
            courseId
        );

        return;

    }

    ProgressManager
        .startCourse(
            courseId
        );

    /*
       DASHBOARD / COURSE ROUTING PLACEHOLDER

       Later replace this with your real course route.

       Example:

       window.location.href =
           `/courses/${courseId}`;

       Keep blank until the routing system is ready.
    */

    const COURSE_ROUTE_BASE = "";

    if (COURSE_ROUTE_BASE) {

        window.location.href =
            `${COURSE_ROUTE_BASE}/${courseId}`;

    } else {

        console.log(
            `Course selected: ${course.title}`
        );

    }

}


/* ============================================================
   16. EVENT DELEGATION FOR COURSE BUTTONS
   ============================================================ */

document.addEventListener(
    "click",
    event => {

        const button =
            event.target.closest(
                ".start-course-btn"
            );

        if (!button) {

            return;

        }

        const courseId =
            button.dataset.courseId;

        if (!courseId) {

            return;

        }

        handleCourseAction(
            courseId
        );

        if (
            typeof window.gtag ===
            "function"
        ) {

            window.gtag(
                "event",
                "course_start",
                {

                    course_id:
                        courseId

                }
            );

        }

    }
);


/* ============================================================
   17. COURSE SEARCH
   ============================================================ */

function initializeCourseSearch() {

    const searchInputs =
        document.querySelectorAll(
            ".course-search, #courseSearch"
        );

    const containers =
        document.querySelectorAll(
            ".course-grid"
        );

    if (
        !searchInputs.length ||
        !containers.length
    ) {

        return;

    }

    searchInputs.forEach(
        input => {

            input.addEventListener(
                "input",
                () => {

                    const results =
                        CourseManager
                            .search(
                                input.value
                            );

                    containers.forEach(
                        container => {

                            CourseRenderer
                                .render(
                                    results,
                                    container
                                );

                        }
                    );

                }
            );

        }
    );

}


/* ============================================================
   18. COURSE FILTERING
   ============================================================ */

function initializeCourseFilters() {

    const filters =
        document.querySelectorAll(
            "[data-category-filter]"
        );

    const containers =
        document.querySelectorAll(
            ".course-grid"
        );

    filters.forEach(
        filter => {

            filter.addEventListener(
                "click",
                () => {

                    filters.forEach(
                        item =>
                            item.classList
                                .remove(
                                    "active"
                                )
                    );

                    filter.classList.add(
                        "active"
                    );

                    const category =
                        filter.dataset
                            .categoryFilter;

                    const courses =
                        CourseManager
                            .filterByCategory(
                                category
                            );

                    containers.forEach(
                        container => {

                            CourseRenderer
                                .render(
                                    courses,
                                    container
                                );

                        }
                    );

                }
            );

        }
    );

}


/* ============================================================
   19. PROFILE RENDERER
   ============================================================ */

const ProfileRenderer = {

    render() {

        const user =
            UserManager.getUser();

        const nameElements =
            document.querySelectorAll(
                "[data-user-name]"
            );

        nameElements.forEach(
            element => {

                element.textContent =
                    user.name ||
                    "Student";

            }
        );


        const emailElements =
            document.querySelectorAll(
                "[data-user-email]"
            );

        emailElements.forEach(
            element => {

                element.textContent =
                    user.email ||
                    "";

            }
        );


        const levelElements =
            document.querySelectorAll(
                "[data-user-level]"
            );

        levelElements.forEach(
            element => {

                element.textContent =
                    user.level;

            }
        );


        const pointsElements =
            document.querySelectorAll(
                "[data-user-points]"
            );

        pointsElements.forEach(
            element => {

                element.textContent =
                    user.points;

            }
        );

    }

};


/* ============================================================
   20. PROFILE FORM
   ============================================================ */

function initializeProfileForm() {

    const form =
        document.querySelector(
            "#profileForm"
        );

    if (!form) {

        return;

    }

    form.addEventListener(
        "submit",
        event => {

            event.preventDefault();

            const formData =
                new FormData(
                    form
                );

            const name =
                String(
                    formData.get(
                        "name"
                    ) || ""
                ).trim();

            const email =
                String(
                    formData.get(
                        "email"
                    ) || ""
                ).trim();

            UserManager.updateUser({

                name:
                    name ||
                    "Student",

                email

            });

            showToast(
                "Profile updated successfully."
            );

        }
    );

}


/* ============================================================
   21. TOAST SYSTEM
   ============================================================ */

function showToast(
    message,
    type = "success"
) {

    let container =
        document.querySelector(
            "#toastContainer"
        );

    if (!container) {

        container =
            document.createElement(
                "div"
            );

        container.id =
            "toastContainer";

        container.className =
            "toast-container";

        document.body.appendChild(
            container
        );

    }

    const toast =
        document.createElement(
            "div"
        );

    toast.className =
        `toast toast-${type}`;

    toast.setAttribute(
        "role",
        "status"
    );

    toast.textContent =
        message;

    container.appendChild(
        toast
    );

    requestAnimationFrame(
        () => {

            toast.classList.add(
                "show"
            );

        }
    );

    setTimeout(
        () => {

            toast.classList.remove(
                "show"
            );

            setTimeout(
                () => {

                    toast.remove();

                },
                300
            );

        },
        3000
    );

}


/* ============================================================
   22. CERTIFICATE RENDERING
   ============================================================ */

function renderCertificates() {

    const containers =
        document.querySelectorAll(
            ".certificate-grid, #certificateList"
        );

    if (!containers.length) {

        return;

    }

    const certificates =
        CertificateManager
            .getAll();

    containers.forEach(
        container => {

            if (!certificates.length) {

                container.innerHTML = `

                    <div class="empty-state">

                        <h3>
                            No certificates yet
                        </h3>

                        <p>
                            Complete a course to earn your certificate.
                        </p>

                    </div>

                `;

                return;

            }

            container.innerHTML =
                certificates
                    .map(
                        certificate => `

                        <article
                            class="certificate-card"
                            data-certificate-id="${escapeHTML(
                                certificate.id
                            )}"
                        >

                            <div
                                class="certificate-icon"
                            >
                                🏆
                            </div>

                            <div
                                class="certificate-content"
                            >

                                <h3>

                                    ${escapeHTML(
                                        certificate.courseTitle
                                    )}

                                </h3>

                                <p>

                                    ${escapeHTML(
                                        certificate.studentName
                                    )}

                                </p>

                                <small>

                                    Verification:
                                    ${escapeHTML(
                                        certificate.verificationCode
                                    )}

                                </small>

                            </div>

                        </article>

                    `
                    )
                    .join("");

        }
    );

}


/* ============================================================
   23. PROGRESS PAGE
   ============================================================ */

function renderProgressPage() {

    const container =
        document.querySelector(
            "#progressList"
        );

    if (!container) {

        return;

    }

    const courses =
        CourseManager.getAll();

    container.innerHTML =
        courses
            .map(
                course => {

                    const progress =
                        ProgressManager
                            .get(
                                course.id
                            );

                    return `

                        <div
                            class="progress-row"
                            data-course-id="${course.id}"
                        >

                            <div>

                                <strong>

                                    ${escapeHTML(
                                        course.title
                                    )}

                                </strong>

                                <span>

                                    ${progress.completedLessons}
                                    /
                                    ${course.lessons}
                                    lessons

                                </span>

                            </div>

                            <div
                                class="progress-track"
                            >

                                <div
                                    class="progress-fill"
                                    style="width:${progress.percentage}%"
                                ></div>

                            </div>

                            <span>

                                ${progress.percentage}%

                            </span>

                        </div>

                    `;

                }
            )
            .join("");

}


/* ============================================================
   24. RECENT COURSE RENDERING
   ============================================================ */

function renderRecentCourses() {

    const containers =
        document.querySelectorAll(
            ".recent-courses"
        );

    if (!containers.length) {

        return;

    }

    const courses =
        ProgressManager
            .getRecentCourses();

    containers.forEach(
        container => {

            container.innerHTML =
                courses.length
                    ? courses
                        .map(
                            course => {

                                const progress =
                                    ProgressManager
                                        .get(
                                            course.id
                                        );

                                return `

                                    <div
                                        class="recent-course"
                                        data-course-id="${course.id}"
                                    >

                                        <span>

                                            ${course.icon}

                                        </span>

                                        <div>

                                            <strong>

                                                ${escapeHTML(
                                                    course.title
                                                )}

                                            </strong>

                                            <small>

                                                ${progress.percentage}%
                                                complete

                                            </small>

                                        </div>

                                    </div>

                                `;

                            }
                        )
                        .join("")
                    : `

                        <div class="empty-state">

                            No recently opened courses.

                        </div>

                    `;

        }
    );

}


/* ============================================================
   25. SETTINGS MANAGER
   ============================================================ */

const SettingsManager = {

    defaults: {

        theme: "dark",

        reducedMotion: false,

        notifications: true,

        soundEffects: true

    },


    get() {

        return StorageManager.get(
            STORAGE_KEYS.SETTINGS,
            this.defaults
        );

    },


    save(settings) {

        StorageManager.set(
            STORAGE_KEYS.SETTINGS,
            settings
        );

        EventBus.emit(
            "settingsUpdated",
            settings
        );

    },


    update(changes) {

        this.save({

            ...this.get(),

            ...changes

        });

    }

};


/* ============================================================
   26. SETTINGS UI
   ============================================================ */

function initializeSettings() {

    const settings =
        SettingsManager.get();

    const reducedMotionToggle =
        document.querySelector(
            "#reducedMotionToggle"
        );

    if (reducedMotionToggle) {

        reducedMotionToggle.checked =
            settings.reducedMotion;

        reducedMotionToggle.addEventListener(
            "change",
            () => {

                SettingsManager.update({

                    reducedMotion:
                        reducedMotionToggle.checked

                });

                document.documentElement
                    .classList.toggle(
                        "reduced-motion",
                        reducedMotionToggle.checked
                    );

            }
        );

    }


    const notificationToggle =
        document.querySelector(
            "#notificationToggle"
        );

    if (notificationToggle) {

        notificationToggle.checked =
            settings.notifications;

        notificationToggle.addEventListener(
            "change",
            () => {

                SettingsManager.update({

                    notifications:
                        notificationToggle.checked

                });

            }
        );

    }

}


/* ============================================================
   27. NOTIFICATION MANAGER
   ============================================================ */

const NotificationManager = {

    getAll() {

        return StorageManager.get(
            STORAGE_KEYS.NOTIFICATIONS,
            []
        );

    },


    save(notifications) {

        StorageManager.set(
            STORAGE_KEYS.NOTIFICATIONS,
            notifications
        );

    },


    add(
        title,
        message,
        type = "info"
    ) {

        const notifications =
            this.getAll();

        notifications.unshift({

            id:
                `notification-${Date.now()}`,

            title,

            message,

            type,

            read: false,

            createdAt:
                new Date().toISOString()

        });

        this.save(
            notifications.slice(
                0,
                50
            )
        );

        EventBus.emit(
            "notificationAdded"
        );

    },


    markAllRead() {

        const notifications =
            this.getAll()
                .map(
                    notification => ({

                        ...notification,

                        read: true

                    })
                );

        this.save(
            notifications
        );

        EventBus.emit(
            "notificationsUpdated"
        );

    },


    getUnreadCount() {

        return this
            .getAll()
            .filter(
                notification =>
                    !notification.read
            )
            .length;

    }

};


/* ============================================================
   28. NOTIFICATION UI
   ============================================================ */

function renderNotifications() {

    const container =
        document.querySelector(
            "#notificationList"
        );

    if (!container) {

        return;

    }

    const notifications =
        NotificationManager.getAll();

    if (!notifications.length) {

        container.innerHTML = `

            <div class="empty-state">

                No notifications.

            </div>

        `;

        return;

    }

    container.innerHTML =
        notifications
            .map(
                notification => `

                    <article
                        class="notification-item ${
                            notification.read
                                ? ""
                                : "unread"
                        }"
                    >

                        <strong>

                            ${escapeHTML(
                                notification.title
                            )}

                        </strong>

                        <p>

                            ${escapeHTML(
                                notification.message
                            )}

                        </p>

                    </article>

                `
            )
            .join("");

}


/* ============================================================
   29. NOTIFICATION BADGE
   ============================================================ */

function updateNotificationBadge() {

    const count =
        NotificationManager
            .getUnreadCount();

    const badges =
        document.querySelectorAll(
            ".notification-count, [data-notification-count]"
        );

    badges.forEach(
        badge => {

            badge.textContent =
                count;

            badge.hidden =
                count === 0;

        }
    );

}


/* ============================================================
   30. DATA EXPORT
   ============================================================ */

function exportAdoptSkillData() {

    const data = {

        app:
            ADOPT_CONFIG.APP_NAME,

        version:
            ADOPT_CONFIG.VERSION,

        user:
            UserManager.getUser(),

        progress:
            ProgressManager.getAll(),

        certificates:
            CertificateManager.getAll(),

        settings:
            SettingsManager.get(),

        exportedAt:
            new Date().toISOString()

    };

    const blob =
        new Blob(
            [
                JSON.stringify(
                    data,
                    null,
                    2
                )
            ],
            {
                type:
                    "application/json"
            }
        );

    const url =
        URL.createObjectURL(
            blob
        );

    const anchor =
        document.createElement(
            "a"
        );

    anchor.href =
        url;

    anchor.download =
        "adopt-skill-data.json";

    document.body.appendChild(
        anchor
    );

    anchor.click();

    anchor.remove();

    URL.revokeObjectURL(
        url
    );

}


/* ============================================================
   31. GLOBAL EXPORT BUTTON
   ============================================================ */

document.addEventListener(
    "click",
    event => {

        const button =
            event.target.closest(
                "[data-export-data]"
            );

        if (!button) {

            return;

        }

        exportAdoptSkillData();

    }
);


/* ============================================================
   32. APPLICATION INITIALIZATION
   ============================================================ */

function initializeAdoptSkill() {

    try {

        UserManager.initialize();

        CourseManager.initialize();

        initializeCourseSearch();

        initializeCourseFilters();

        initializeProfileForm();

        initializeSettings();

        ProfileRenderer.render();

        DashboardManager.render();

        renderCertificates();

        renderProgressPage();

        renderRecentCourses();

        renderNotifications();

        updateNotificationBadge();

        EventBus.emit(
            "applicationReady"
        );

        console.log(
            `${ADOPT_CONFIG.APP_NAME} initialized successfully.`
        );

    } catch (error) {

        console.error(
            "ADOPT SKILL initialization failed:",
            error
        );

    }

}


/* ============================================================
   33. EVENT-BASED REFRESH
   ============================================================ */

EventBus.on(
    "progressUpdated",
    () => {

        DashboardManager.render();

        renderProgressPage();

        renderRecentCourses();

    }
);


EventBus.on(
    "certificateCreated",
    certificate => {

        renderCertificates();

        showToast(
            `Certificate earned: ${certificate.courseTitle}`
        );

    }
);


EventBus.on(
    "userUpdated",
    () => {

        ProfileRenderer.render();

    }
);


EventBus.on(
    "notificationAdded",
    () => {

        renderNotifications();

        updateNotificationBadge();

    }
);


/* ============================================================
   34. DOM READY
   ============================================================ */

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeAdoptSkill
    );

} else {

    initializeAdoptSkill();

}


/* ============================================================
   PART 9 COMPLETE
   ============================================================

   CURRENTLY INCLUDED:

   ✓ Configuration structure
   ✓ Blank API key placeholders
   ✓ Blank backend URL placeholders
   ✓ User system
   ✓ Course database
   ✓ Course search
   ✓ Course filtering
   ✓ Course cards
   ✓ Course progress
   ✓ Lesson completion
   ✓ Overall progress
   ✓ Recent courses
   ✓ Dashboard statistics
   ✓ Certificates
   ✓ Certificate verification codes
   ✓ Profile rendering
   ✓ Profile editing
   ✓ Settings
   ✓ Notifications
   ✓ Notification badges
   ✓ Toast notifications
   ✓ Data export
   ✓ Event bus
   ✓ Analytics event structure
   ✓ Mobile-friendly DOM architecture
   ✓ Safe HTML escaping
   ✓ LocalStorage prototype database
   ✓ AI endpoint placeholder
   ✓ Backend endpoint placeholders

   NEXT PART:
   Part 10 can connect the complete application layer,
   including final routing, authentication-ready structure,
   production API communication, security boundaries,
   deployment configuration and final integration.

   IMPORTANT:
   Do NOT place private API keys in this frontend file.
   They should eventually be stored as server/environment secrets.
   ============================================================ */
   PART 10 — ADOPT SKILL FINAL INTEGRATION

IMPORTANT:
This is the final part of the 10-part JavaScript architecture.
Do not place real API keys, passwords, secret tokens, database credentials,
or private credentials in this file.

Use blank placeholders where credentials will later be configured.

==================================================
1. FINAL CONFIGURATION
==================================================

const APP_CONFIG = {
    appName: "ADOPT SKILL",

    dashboardUrl: "",

    apiBaseUrl: "",

    aiEndpoint: "",

    aiApiKey: "",

    analyticsId: "",

    adsensePublisherId: "",

    environment: "development",

    enableAnalytics: false,

    enableAI: false,

    enableAds: false,

    enableDebugLogs: true
};


==================================================
2. APPLICATION STATE
==================================================

const AppState = {
    currentPage: "dashboard",

    currentCourse: null,

    selectedCategory: "all",

    sidebarOpen: false,

    profileOpen: false,

    notificationsOpen: false,

    aiOpen: false,

    isLoading: false,

    isAIThinking: false,

    chatHistory: [],

    completedCourses: [],

    savedCourses: [],

    searchQuery: "",

    user: {
        name: "Student",
        email: "",
        avatar: ""
    }
};


==================================================
3. SAFE DOM HELPERS
==================================================

const $ = (selector, parent = document) => {
    return parent.querySelector(selector);
};

const $$ = (selector, parent = document) => {
    return Array.from(parent.querySelectorAll(selector));
};

const exists = selector => {
    return Boolean($(selector));
};


==================================================
4. SAFE CLASS HELPERS
==================================================

const addClass = (element, className) => {
    if (element) {
        element.classList.add(className);
    }
};

const removeClass = (element, className) => {
    if (element) {
        element.classList.remove(className);
    }
};

const toggleClass = (element, className, force) => {
    if (element) {
        element.classList.toggle(className, force);
    }
};


==================================================
5. SIDEBAR
==================================================

function openSidebar() {

    const sidebar = $(".sidebar");
    const overlay = $(".sidebar-overlay");

    addClass(sidebar, "mobile-open");
    addClass(overlay, "active");

    AppState.sidebarOpen = true;
}

function closeSidebar() {

    const sidebar = $(".sidebar");
    const overlay = $(".sidebar-overlay");

    removeClass(sidebar, "mobile-open");
    removeClass(overlay, "active");

    AppState.sidebarOpen = false;
}

function toggleSidebar() {

    if (AppState.sidebarOpen) {
        closeSidebar();
    } else {
        openSidebar();
    }
}


==================================================
6. SIDEBAR EVENTS
==================================================

function initializeSidebar() {

    const menuButton = $(".mobile-menu-btn");
    const overlay = $(".sidebar-overlay");

    if (menuButton) {
        menuButton.addEventListener("click", toggleSidebar);
    }

    if (overlay) {
        overlay.addEventListener("click", closeSidebar);
    }

    $$(".sidebar a").forEach(link => {

        link.addEventListener("click", () => {

            if (window.innerWidth <= 900) {
                closeSidebar();
            }

        });

    });
}


==================================================
7. PROFILE DROPDOWN
==================================================

function toggleProfile() {

    const dropdown = $(".profile-dropdown");

    if (!dropdown) {
        return;
    }

    AppState.profileOpen = !AppState.profileOpen;

    toggleClass(
        dropdown,
        "open",
        AppState.profileOpen
    );
}

function closeProfile() {

    const dropdown = $(".profile-dropdown");

    AppState.profileOpen = false;

    removeClass(dropdown, "open");
}


==================================================
8. NOTIFICATIONS
==================================================

function toggleNotifications() {

    const panel = $(".notification-panel");

    if (!panel) {
        return;
    }

    AppState.notificationsOpen =
        !AppState.notificationsOpen;

    toggleClass(
        panel,
        "open",
        AppState.notificationsOpen
    );
}

function closeNotifications() {

    const panel = $(".notification-panel");

    AppState.notificationsOpen = false;

    removeClass(panel, "open");
}


==================================================
9. CLICK OUTSIDE
==================================================

document.addEventListener("click", event => {

    const profile = $(".profile-dropdown");
    const notification = $(".notification-panel");

    if (
        profile &&
        !profile.contains(event.target)
    ) {
        closeProfile();
    }

    if (
        notification &&
        !notification.contains(event.target)
    ) {
        closeNotifications();
    }

});


==================================================
10. AI TUTOR
==================================================

function openAITutor() {

    const chatWindow = $(".ai-chat-window");

    if (!chatWindow) {
        return;
    }

    addClass(chatWindow, "open");

    AppState.aiOpen = true;

    focusAIInput();
}

function closeAITutor() {

    const chatWindow = $(".ai-chat-window");

    removeClass(chatWindow, "open");

    AppState.aiOpen = false;
}

function toggleAITutor() {

    if (AppState.aiOpen) {
        closeAITutor();
    } else {
        openAITutor();
    }
}


==================================================
11. AI INPUT
==================================================

function getAIInput() {

    return $(
        "#aiInput, .ai-input, .ai-chat-input"
    );
}

function focusAIInput() {

    const input = getAIInput();

    if (input) {
        setTimeout(() => {
            input.focus();
        }, 100);
    }
}


==================================================
12. CHAT HISTORY
==================================================

function saveChatHistory() {

    try {

        localStorage.setItem(
            "adoptSkillChatHistory",
            JSON.stringify(
                AppState.chatHistory
            )
        );

    } catch (error) {

        console.warn(
            "Chat history could not be saved."
        );

    }
}

function loadChatHistory() {

    try {

        const saved =
            localStorage.getItem(
                "adoptSkillChatHistory"
            );

        if (!saved) {
            return;
        }

        const parsed =
            JSON.parse(saved);

        if (Array.isArray(parsed)) {

            AppState.chatHistory = parsed;

        }

    } catch (error) {

        AppState.chatHistory = [];

    }
}


==================================================
13. CHAT MESSAGE CREATION
==================================================

function createChatMessage(
    message,
    sender = "user"
) {

    const messageElement =
        document.createElement("div");

    messageElement.className =
        `chat-message ${sender}`;

    const content =
        document.createElement("div");

    content.className =
        "chat-message-content";

    content.textContent = message;

    messageElement.appendChild(content);

    return messageElement;
}


==================================================
14. ADD CHAT MESSAGE
==================================================

function addChatMessage(
    message,
    sender
) {

    const container = $(
        ".ai-chat-messages"
    );

    if (!container) {
        return;
    }

    const element =
        createChatMessage(
            message,
            sender
        );

    container.appendChild(element);

    container.scrollTop =
        container.scrollHeight;

    AppState.chatHistory.push({
        message,
        sender,
        timestamp: Date.now()
    });

    saveChatHistory();
}


==================================================
15. RESTORE CHAT
==================================================

function restoreChatHistory() {

    const container =
        $(".ai-chat-messages");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    AppState.chatHistory.forEach(item => {

        const element =
            createChatMessage(
                item.message,
                item.sender
            );

        container.appendChild(element);

    });

    container.scrollTop =
        container.scrollHeight;
}


==================================================
16. TYPING INDICATOR
==================================================

function showTypingIndicator() {

    const container =
        $(".ai-chat-messages");

    if (!container) {
        return;
    }

    removeTypingIndicator();

    const indicator =
        document.createElement("div");

    indicator.className =
        "chat-message assistant typing-indicator";

    indicator.innerHTML = `
        <div class="typing-dots">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;

    container.appendChild(indicator);

    container.scrollTop =
        container.scrollHeight;
}

function removeTypingIndicator() {

    const indicator =
        $(".typing-indicator");

    if (indicator) {
        indicator.remove();
    }
}


==================================================
17. QUICK PROMPTS
==================================================

function initializeQuickPrompts() {

    $$(".quick-prompt").forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const prompt =
                    button.dataset.prompt ||
                    button.textContent.trim();

                const input =
                    getAIInput();

                if (input) {
                    input.value = prompt;
                    input.focus();
                }

            }
        );

    });
}


==================================================
18. AI SERVICE STRUCTURE
==================================================

async function requestAI(message) {

    if (!APP_CONFIG.enableAI) {

        return {
            success: true,

            response:
                "AI service is not connected yet. Add your approved AI service endpoint and credentials in the secure backend configuration later."
        };
    }

    if (!APP_CONFIG.aiEndpoint) {

        return {
            success: false,

            response:
                "AI service endpoint has not been configured."
        };
    }

    try {

        const response =
            await fetch(
                APP_CONFIG.aiEndpoint,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        message,
                        user: AppState.user,
                        course:
                            AppState.currentCourse
                    })
                }
            );

        if (!response.ok) {
            throw new Error(
                "AI service request failed."
            );
        }

        const data =
            await response.json();

        return {
            success: true,
            response:
                data.response ||
                data.message ||
                "No response was returned."
        };

    } catch (error) {

        console.error(
            "AI service error:",
            error
        );

        return {
            success: false,

            response:
                "The AI service is temporarily unavailable. Please try again later."
        };
    }
}


==================================================
19. SEND AI MESSAGE
==================================================

async function sendAIMessage() {

    const input =
        getAIInput();

    if (!input) {
        return;
    }

    const message =
        input.value.trim();

    if (!message) {
        return;
    }

    addChatMessage(
        message,
        "user"
    );

    input.value = "";

    AppState.isAIThinking = true;

    showTypingIndicator();

    const result =
        await requestAI(message);

    removeTypingIndicator();

    addChatMessage(
        result.response,
        "assistant"
    );

    AppState.isAIThinking = false;
}


==================================================
20. AI FORM
==================================================

function initializeAIChat() {

    const button =
        $(".ai-tutor-button");

    if (button) {
        button.addEventListener(
            "click",
            toggleAITutor
        );
    }

    const sendButton =
        $(".ai-send-btn");

    if (sendButton) {
        sendButton.addEventListener(
            "click",
            sendAIMessage
        );
    }

    const input =
        getAIInput();

    if (input) {

        input.addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "Enter" &&
                    !event.shiftKey
                ) {

                    event.preventDefault();

                    sendAIMessage();
                }

            }
        );

    }

    initializeQuickPrompts();

}


==================================================
21. COURSE FILTERING
==================================================

function filterCourses(category) {

    AppState.selectedCategory =
        category;

    const cards =
        $$(".course-card");

    cards.forEach(card => {

        const cardCategory =
            (
                card.dataset.category ||
                ""
            ).toLowerCase();

        const selected =
            category.toLowerCase();

        const show =
            selected === "all" ||
            cardCategory === selected;

        card.hidden = !show;

    });

    $$(".course-filter").forEach(button => {

        button.classList.toggle(
            "active",
            (
                button.dataset.category ||
                ""
            ).toLowerCase() ===
            category.toLowerCase()
        );

    });
}


==================================================
22. COURSE FILTER EVENTS
==================================================

function initializeCourseFilters() {

    $$(".course-filter").forEach(button => {

        button.addEventListener(
            "click",
            () => {

                filterCourses(
                    button.dataset.category ||
                    "all"
                );

            }
        );

    });

}


==================================================
23. COURSE SEARCH
==================================================

function searchCourses(query) {

    AppState.searchQuery =
        query.toLowerCase().trim();

    $$(".course-card").forEach(card => {

        const text =
            card.textContent.toLowerCase();

        const matches =
            !AppState.searchQuery ||
            text.includes(
                AppState.searchQuery
            );

        card.hidden = !matches;

    });

}


==================================================
24. SEARCH EVENTS
==================================================

function initializeSearch() {

    const input =
        $(".course-search");

    if (!input) {
        return;
    }

    input.addEventListener(
        "input",
        event => {

            searchCourses(
                event.target.value
            );

        }
    );

}


==================================================
25. START COURSE
==================================================

function startCourse(course) {

    AppState.currentCourse =
        course;

    const url =
        course?.url ||
        course?.dataset?.url ||
        "";

    if (url) {
        window.location.href = url;
        return;
    }

    console.log(
        "Course selected:",
        course
    );
}


==================================================
26. COURSE BUTTONS
==================================================

function initializeCourseButtons() {

    $$(".start-course-btn").forEach(button => {

        button.addEventListener(
            "click",
            event => {

                const card =
                    event.currentTarget
                        .closest(
                            ".course-card"
                        );

                startCourse(card);

            }
        );

    });

}


==================================================
27. SAVE COURSES
==================================================

function saveCourse(courseId) {

    if (!courseId) {
        return;
    }

    if (
        !AppState.savedCourses
            .includes(courseId)
    ) {

        AppState.savedCourses.push(
            courseId
        );

        localStorage.setItem(
            "adoptSkillSavedCourses",
            JSON.stringify(
                AppState.savedCourses
            )
        );

    }

}


==================================================
28. LOAD SAVED COURSES
==================================================

function loadSavedCourses() {

    try {

        const saved =
            localStorage.getItem(
                "adoptSkillSavedCourses"
            );

        if (saved) {

            const parsed =
                JSON.parse(saved);

            if (Array.isArray(parsed)) {

                AppState.savedCourses =
                    parsed;

            }

        }

    } catch (error) {

        AppState.savedCourses = [];

    }

}


==================================================
29. COMPLETION TRACKING
==================================================

function markCourseComplete(courseId) {

    if (!courseId) {
        return;
    }

    if (
        !AppState.completedCourses
            .includes(courseId)
    ) {

        AppState.completedCourses.push(
            courseId
        );

        localStorage.setItem(
            "adoptSkillCompletedCourses",
            JSON.stringify(
                AppState.completedCourses
            )
        );

    }

}


==================================================
30. LOAD COMPLETED COURSES
==================================================

function loadCompletedCourses() {

    try {

        const saved =
            localStorage.getItem(
                "adoptSkillCompletedCourses"
            );

        if (saved) {

            const parsed =
                JSON.parse(saved);

            if (Array.isArray(parsed)) {

                AppState.completedCourses =
                    parsed;

            }

        }

    } catch (error) {

        AppState.completedCourses = [];

    }

}


==================================================
31. THEME
==================================================

function initializeTheme() {

    const savedTheme =
        localStorage.getItem(
            "adoptSkillTheme"
        );

    if (savedTheme) {

        document.documentElement
            .dataset.theme =
            savedTheme;

    }

    const themeButton =
        $(".theme-toggle");

    if (!themeButton) {
        return;
    }

    themeButton.addEventListener(
        "click",
        () => {

            const current =
                document.documentElement
                    .dataset.theme ||
                "dark";

            const next =
                current === "dark"
                    ? "light"
                    : "dark";

            document.documentElement
                .dataset.theme =
                next;

            localStorage.setItem(
                "adoptSkillTheme",
                next
            );

        }
    );

}


==================================================
32. ESCAPE KEY
==================================================

document.addEventListener(
    "keydown",
    event => {

        if (event.key !== "Escape") {
            return;
        }

        closeSidebar();
        closeProfile();
        closeNotifications();
        closeAITutor();

    }
);


==================================================
33. ANALYTICS STRUCTURE
==================================================

function trackEvent(
    eventName,
    parameters = {}
) {

    if (
        typeof window.gtag !==
        "function"
    ) {
        return;
    }

    if (
        !APP_CONFIG.enableAnalytics
    ) {
        return;
    }

    window.gtag(
        "event",
        eventName,
        parameters
    );

}


==================================================
34. TRACK COURSE START
==================================================

function initializeAnalyticsEvents() {

    $$(".start-course-btn")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const card =
                        button.closest(
                            ".course-card"
                        );

                    trackEvent(
                        "course_start",
                        {
                            course:
                                card?.dataset
                                    ?.course ||
                                "unknown"
                        }
                    );

                }
            );

        });

}


==================================================
35. NOTIFICATION BUTTON
==================================================

function initializeNotifications() {

    const button =
        $(".notification-btn");

    if (button) {

        button.addEventListener(
            "click",
            event => {

                event.stopPropagation();

                toggleNotifications();

            }
        );

    }

}


==================================================
36. PROFILE BUTTON
==================================================

function initializeProfile() {

    const button =
        $(".profile-btn");

    if (button) {

        button.addEventListener(
            "click",
            event => {

                event.stopPropagation();

                toggleProfile();

            }
        );

    }

}


==================================================
37. LOADING STATE
==================================================

function setLoading(
    loading
) {

    AppState.isLoading =
        loading;

    document.body.classList.toggle(
        "is-loading",
        loading
    );

}


==================================================
38. NETWORK STATUS
==================================================

function initializeNetworkStatus() {

    const update =
        () => {

            document.body.classList.toggle(
                "offline",
                !navigator.onLine
            );

        };

    window.addEventListener(
        "online",
        update
    );

    window.addEventListener(
        "offline",
        update
    );

    update();

}


==================================================
39. RESPONSIVE STATE
==================================================

window.addEventListener(
    "resize",
    () => {

        if (
            window.innerWidth > 900 &&
            AppState.sidebarOpen
        ) {

            closeSidebar();

        }

    }
);


==================================================
40. PERFORMANCE
==================================================

function initializePerformance() {

    if (
        "loading" in
        document
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            () => {

                document.body.classList.add(
                    "page-ready"
                );

            }
        );

    }

}


==================================================
41. ERROR HANDLING
==================================================

window.addEventListener(
    "error",
    event => {

        if (
            APP_CONFIG.enableDebugLogs
        ) {

            console.error(
                "Application error:",
                event.error
            );

        }

    }
);


window.addEventListener(
    "unhandledrejection",
    event => {

        if (
            APP_CONFIG.enableDebugLogs
        ) {

            console.error(
                "Unhandled promise rejection:",
                event.reason
            );

        }

    }
);


==================================================
42. ACCESSIBILITY
==================================================

function initializeAccessibility() {

    $$(".course-card").forEach(card => {

        if (
            !card.hasAttribute(
                "tabindex"
            )
        ) {

            card.setAttribute(
                "tabindex",
                "0"
            );

        }

    });

}


==================================================
43. FINAL APPLICATION INITIALIZER
==================================================

function initializeApp() {

    initializeSidebar();

    initializeAIChat();

    initializeCourseFilters();

    initializeSearch();

    initializeCourseButtons();

    initializeTheme();

    initializeNotifications();

    initializeProfile();

    initializeAnalyticsEvents();

    initializeNetworkStatus();

    initializePerformance();

    initializeAccessibility();

    loadChatHistory();

    restoreChatHistory();

    loadSavedCourses();

    loadCompletedCourses();

    filterCourses(
        AppState.selectedCategory
    );

    console.log(
        "ADOPT SKILL initialized successfully."
    );

}


==================================================
44. START APPLICATION
==================================================

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeApp,
        {
            once: true
        }
    );

} else {

    initializeApp();

}


==================================================
45. SECURITY REMINDER
==================================================

DO NOT PUT PRIVATE AI API KEYS HERE.

DO NOT PUT DATABASE PASSWORDS HERE.

DO NOT PUT SECRET TOKENS HERE.

DO NOT PUT ADMIN CREDENTIALS HERE.

The browser exposes JavaScript to every visitor.

When the AI service is connected later,
the recommended architecture is:

Browser
   ↓
ADOPT SKILL frontend
   ↓
Your secure backend/API
   ↓
AI service
   ↓
Backend response
   ↓
Browser

Keep private credentials on the server,
not inside script.js.


==================================================
46. FUTURE DASHBOARD PLACEHOLDER
==================================================

const DASHBOARD_CONFIG = {

    dashboardUrl: "",

    dashboardApi: "",

    userEndpoint: "",

    progressEndpoint: "",

    certificatesEndpoint: "",

    coursesEndpoint: "",

    notificationsEndpoint: ""

};


==================================================
47. FINAL STATE
==================================================

window.AdoptSkill = {

    config: APP_CONFIG,

    state: AppState,

    openSidebar,

    closeSidebar,

    toggleSidebar,

    openAITutor,

    closeAITutor,

    toggleAITutor,

    sendAIMessage,

    filterCourses,

    searchCourses,

    startCourse,

    saveCourse,

    markCourseComplete,

    trackEvent

};


==================================================
END OF PART 10
==================================================

ADOPT SKILL FRONTEND ARCHITECTURE:

HTML
  ↓
CSS
  ↓
JavaScript
  ↓
Dashboard
  ↓
Courses
  ↓
Progress
  ↓
Certificates
  ↓
AI Tutor
  ↓
Secure Backend
  ↓
AI Service

All future keys/endpoints remain blank until
the backend and service configuration are ready.
