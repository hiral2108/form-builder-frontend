<template>
  <div
    class="absolute inset-0 flex items-center justify-center bg-slate-50/80 backdrop-blur-[1.5px] z-[35] rounded-[20px]">
    <div class="flex flex-col items-center gap-4">
      <div class="meta-loader">
        <span></span>
        <span></span>
        <span></span>
        <span></span>
      </div>
      <span class="text-sm font-semibold text-slate-500 tracking-wide select-none">Loading...</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import PlanService from "@/services/api/plan-services";
import { showErrorMessage } from "@/utils";
import { useShopUser } from "@/composable/useShopUser";
import confetti from "canvas-confetti";

const route = useRoute();
const router = useRouter();
const { getCurrentUser } = useShopUser();

const triggerFireworks = () => {
  confetti({ particleCount: 250, spread: 360, zIndex: 111111 });
};

onMounted(async () => {
  const params = new URLSearchParams(window.location.search);
  const planSecretKey = (route.query.plan_secret_key as string) || params.get("plan_secret_key") || "";
  const chargeId = (route.query.charge_id as string) || params.get("charge_id") || "";
  const isAnnual = route.path.includes("/plan/annual");
  const checkoutAttempt = sessionStorage.getItem("checkoutInProgress");
  sessionStorage.removeItem("checkoutInProgress");

  try {
    const service = new PlanService();
    const res = isAnnual
      ? await service.annual({ planSecretKey, chargeId })
      : await service.month({ planSecretKey, chargeId });

    if (res?.status === 1) {
      await getCurrentUser();
      if (checkoutAttempt !== "cycle") {
        sessionStorage.setItem("planModalPending", checkoutAttempt === "pro" ? "pro" : "upgrade");
      }
      triggerFireworks();
      // showSuccessMessage("Your plan has been updated successfully!");
    } else {
      // Charge was declined or cancelled — show Cancel modal on PlanPage
      sessionStorage.setItem("planModalPending", "cancel");
      showErrorMessage(res?.message || "Plan update was cancelled or declined.");
    }
  } catch (e) {
    sessionStorage.setItem("planModalPending", "cancel");
    showErrorMessage(e);
  } finally {
    router.replace("/plan");
  }
});
</script>

<style scoped>
.meta-loader {
  position: relative;
  width: 48px;
  height: 48px;
}

.meta-loader span {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 3px solid transparent;
  border-top-color: #0d9488;
  animation: meta-spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
}

.meta-loader span:nth-child(1) {
  animation-delay: -0.45s;
  opacity: 1;
}

.meta-loader span:nth-child(2) {
  animation-delay: -0.3s;
  opacity: 0.7;
}

.meta-loader span:nth-child(3) {
  animation-delay: -0.15s;
  opacity: 0.4;
}

.meta-loader span:nth-child(4) {
  animation-delay: 0s;
  opacity: 0.2;
}

@keyframes meta-spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
