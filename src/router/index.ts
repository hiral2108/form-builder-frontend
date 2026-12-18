import { createRouter, createWebHistory, type RouteLocationNormalized } from "vue-router";
import { showErrorMessage } from "@/utils";
import UserService from "@/services/api/user-services";
import { isRouteLoading } from "@/composable/useRouteLoader";

const routes = [
  {
    path: "/",
    redirect: "/login",
  },
  {
    path: "/",
    component: () => import("@/layouts/UserAuth.vue"),
    children: [
      {
        path: "login",
        name: "login",
        component: () => import("@/views/auth/UnAuthorized.vue"),
        meta: { guest: true, title: "Unauthorized" },
      },
      {
        path: "register",
        name: "register",
        component: () => import("@/views/auth/UserRegister.vue"),
        meta: { guest: true, title: "Register" },
      },
    ],
  },
  {
    path: "/",
    component: () => import("@/layouts/SettingPage.vue"),
    children: [
      {
        path: "/dashboard",
        name: "DashboardPage",
        component: () => import("@/views/sidebarSettingpages/DashboardPage.vue"),
        meta: { requireAuth: true, title: "Dashboard" },
      },
      {
        path: "/forms",
        name: "FormsPage",
        component: () => import("@/views/sidebarSettingpages/FormsListPage.vue"),
        meta: { requireAuth: true, title: "Forms" },
      },
      {
        path: "/submissions",
        name: "SubmissionsPage",
        component: () => import("@/views/sidebarSettingpages/SubmissionsPage.vue"),
        meta: { requireAuth: true, title: "Submissions" },
      },
      {
        path: "/plan",
        name: "PlanPage",
        component: () => import("@/views/sidebarSettingpages/PlanPage.vue"),
        meta: { requireAuth: true, title: "Plans" },
      },
      {
        path: "/plan/annual",
        name: "PlanAnnualReturn",
        component: () => import("@/views/sidebarSettingpages/PlanReturnPage.vue"),
        meta: { requireAuth: true, title: "Plan Confirmation" },
      },
      {
        path: "/plan/month",
        name: "PlanMonthReturn",
        component: () => import("@/views/sidebarSettingpages/PlanReturnPage.vue"),
        meta: { requireAuth: true, title: "Plan Confirmation" },
      },
      {
        path: "/form-settings/:uniqueId?",
        name: "FormSettingsPage",
        component: () => import("@/views/sidebarSettingpages/FormSettingsPage.vue"),
        meta: { requireAuth: true, title: "Form Settings" },
        beforeEnter: (to: RouteLocationNormalized) => {
          const id = to.params.uniqueId;
          if (typeof id !== "string" || !id.trim()) {
            return { path: "/forms" };
          }
          return true;
        },
      },
    ],
  },
  {
    path: "/shopify/auth",
    name: "ShopifyInstall",
    component: () => import("@/views/auth/ShopifyInstall.vue"),
    meta: { title: "Installing" },
  },
  {
    path: "/:pathMatch(.*)*",
    name: "NotFound",
    component: () => import("@/views/NotFound.vue"),
    meta: { title: "Page Not Found" },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (_to, _from, savedPosition) => {
    if (savedPosition) {
      return savedPosition;
    }
    return { left: 0, top: 0 };
  },
  routes,
});

router.beforeEach(async (to, _from) => {
  isRouteLoading.value = true;
  const requiresAuth = to.matched.some((record) => record.meta.requireAuth);
  const isGuestRoute = to.matched.some((record) => record.meta.guest);

  // 🔍 Check BOTH session and local storage
  const auth = sessionStorage.getItem("authToken") || localStorage.getItem("authToken");
  const redirectPath = sessionStorage.getItem("redirectPath") || localStorage.getItem("redirectPath");
  const shopParam = (to.query.shop as string) || sessionStorage.getItem("shop_url") || localStorage.getItem("shop_url");

  // 1. If user is already logged in and tries to go to Login/Register, honor redirectPath or go to Dashboard
  if (isGuestRoute && auth) {
    if (redirectPath) {
      sessionStorage.removeItem("redirectPath");
      localStorage.removeItem("redirectPath");
      return redirectPath;
    }
    return { path: "/dashboard" };
  }

  if (!requiresAuth) {
    return true;
  }

  // 2. Not logged in -> preserve full path (including query params) and re-auth Shopify if shop is known
  if (!auth) {
    sessionStorage.setItem("redirectPath", to.fullPath);
    localStorage.setItem("redirectPath", to.fullPath);
    if (shopParam) {
      return { path: "/shopify/auth", query: { shop: shopParam } };
    }
    return { path: "/login" };
  }

  if (requiresAuth) {
    let isVerifyToken = false;
    let isNetworkError = false;
    try {
      const res = await new UserService().getShopToken("verify-token");
      isVerifyToken = Boolean(res.verify_token);
      if (!isVerifyToken && res.message) {
        showErrorMessage(res.message);
      }
    } catch (err: any) {
      // If there is no response, the backend server is not running or unreachable
      if (!err.response) {
        isNetworkError = true;
      } else {
        showErrorMessage(err);
      }
      isVerifyToken = false;
    }

    if (!isVerifyToken) {
      // If it is a network error, show a message and cancel the page change.
      // The user stays on their current page, and their login token is NOT deleted.
      if (isNetworkError) {
        showErrorMessage("Network connection lost. Please check your internet connection.");
        return false; // Cancels navigation, keeping them safe on the current page
      }

      // If the server explicitly rejected the token, clear it and re-auth Shopify if shop is known
      sessionStorage.removeItem("authToken");
      localStorage.removeItem("authToken");
      sessionStorage.setItem("redirectPath", to.fullPath);
      localStorage.setItem("redirectPath", to.fullPath);
      if (shopParam) {
        return { path: "/shopify/auth", query: { shop: shopParam } };
      }
      return { path: "/login" };
    }

    if (redirectPath && auth && isVerifyToken) {
      sessionStorage.removeItem("redirectPath");
      localStorage.removeItem("redirectPath");
      return redirectPath;
    }

    return true;
  }
});

router.afterEach((to) => {
  const pageTitle = typeof to.meta?.title === "string" ? to.meta.title : "";
  document.title = pageTitle ? `${pageTitle} | Form Builder` : "Form Builder";

  // small delay prevents flicker
  setTimeout(() => {
    isRouteLoading.value = false;
  }, 300);
});

export default router;
