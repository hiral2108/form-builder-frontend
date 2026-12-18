<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-50 px-4">
    <div class="max-w-md w-full bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8 text-center">
      <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 text-2xl font-bold mb-4">
        404
      </div>
      <h1 class="text-2xl font-bold text-slate-800 mb-2">Page Not Found</h1>
      <p class="text-slate-500 text-sm mb-6">
        The page you are looking for doesn't exist or may have been moved.
      </p>
      <router-link
        to="/dashboard"
        class="inline-flex items-center justify-center bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg shadow-teal-500/30 hover:shadow-xl hover:shadow-teal-500/40 transition-all duration-200"
      >
        Go to Dashboard
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>