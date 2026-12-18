import { ref, reactive, toRaw } from "vue";
import { storeToRefs } from "pinia";
import { useFormFieldSettingStore } from "@/stores/formFieldStore";
import { useFormStyleSettingStore } from "@/stores/formStyleStore";
import { useDisplayRuleSettingStore } from "@/stores/DisplayRuleStore";
import { useSubmissionSettingStore } from "@/stores/submissionStore";
import { useTimeDelaySettingStore } from "@/stores/timeDelaySetting";
import { useScrollBasedSettingStore } from "@/stores/scrollBasedSetting";
import { usePageRuleSettingStore } from "@/stores/pageRuleSetting";
import { useDateTimeSettingsStore } from "@/stores/dateTimeSettings";
import { useDayHourSettingsStore } from "@/stores/dayHourSettings";
import { useCountryTargetingStore } from "@/stores/countryTargeting";
import { useDevicesStore } from "@/stores/deviceSetting";
import FormSettingService from "@/services/api/form-setting-services";

const isWidgetDataLoading = ref(true);
const widgetLoadError = ref<string | null>(null);
const validationErrors = reactive<Record<string, string>>({});

export function formSetting() {
  const FormFieldSettingStore = useFormFieldSettingStore();
  const FormStyleSettingStore = useFormStyleSettingStore();
  const DisplayRuleSettingStore = useDisplayRuleSettingStore();
  const SubmissionSettingStore = useSubmissionSettingStore();
  const TimeDelaySettingStore = useTimeDelaySettingStore();
  const ScrollBasedSettingStore = useScrollBasedSettingStore();
  const PageRuleSettingStore = usePageRuleSettingStore();
  const DateTimeSettingsStore = useDateTimeSettingsStore();
  const DayHourSettingsStore = useDayHourSettingsStore();
  const CountryTargetingStore = useCountryTargetingStore();
  const deviceStore = useDevicesStore(); 

  const { formFieldSetting } = storeToRefs(FormFieldSettingStore);
  const { formStyleSetting } = storeToRefs(FormStyleSettingStore);
  const { displayRuleSetting } = storeToRefs(DisplayRuleSettingStore);
  const { submissionSetting } = storeToRefs(SubmissionSettingStore);
  const { timeDelaySetting } = storeToRefs(TimeDelaySettingStore);
  const { scrollBasedSetting } = storeToRefs(ScrollBasedSettingStore);
  const { pageRuleSetting } = storeToRefs(PageRuleSettingStore);
  const { dateTimeSetting } = storeToRefs(DateTimeSettingsStore);
  const { dayHourSetting } = storeToRefs(DayHourSettingsStore);
  const { countryTargeting } = storeToRefs(CountryTargetingStore);
  const { deviceSetting } = storeToRefs(deviceStore);

  const resetFormStores = () => {
    FormFieldSettingStore.$reset();
    FormStyleSettingStore.$reset();
    DisplayRuleSettingStore.$reset();
    SubmissionSettingStore.$reset();
    TimeDelaySettingStore.$reset();
    ScrollBasedSettingStore.$reset();
    PageRuleSettingStore.$reset();
    DateTimeSettingsStore.$reset();
    DayHourSettingsStore.$reset();
    CountryTargetingStore.$reset();
    deviceStore.$reset(); 
  };

  const isEmpty = (val: any): boolean => {
    if (val == null) return true;
    if (Array.isArray(val)) return val.length === 0;
    if (typeof val === "object") return Object.keys(val).length === 0;
    return false;
  };

  const withDefault = <T extends object>(value: T | null, fallback: T): T => {
    if (isEmpty(value)) {
      return structuredClone(toRaw(fallback)) as T;
    }

    const merged = structuredClone(toRaw(fallback)) as any;
    for (const key of Object.keys(value as any)) {
      const val = (value as any)[key];
      if (val !== null && val !== undefined && !isEmpty(val)) {
        merged[key] = val;
      }
    }
    return merged as T;
  };

  // Fetch form details and populate reactive Pinia stores
  const fetchWidgetSetting = async (uniqueId: string): Promise<boolean> => {
    resetFormStores();
    widgetLoadError.value = null;
    try {
      isWidgetDataLoading.value = true;
      if (!uniqueId || !uniqueId.trim()) {
        return false;
      }

      const response = await new FormSettingService().getWidgetSetting(uniqueId);

      if (!response) {
        widgetLoadError.value = "Failed to load form settings. Please try again.";
        return true;
      }

      if (!response.data) {
        const resAny = response as any;
        if (resAny.status !== undefined && resAny.status !== 1 && resAny.message !== "Form setting not found") {
          widgetLoadError.value = resAny.message || "Failed to load form settings. Please try again.";
          return true;
        }
        console.warn("Widget settings not found or response empty");
        return true;
      }

      const data = response.data;

      // Set values with fallback protection
      formFieldSetting.value = withDefault(data.form_field_setting, FormFieldSettingStore.formFieldSetting);
      formStyleSetting.value = withDefault(data.form_style_setting, FormStyleSettingStore.formStyleSetting);
      displayRuleSetting.value = withDefault(data.display_rule_setting, DisplayRuleSettingStore.displayRuleSetting);
      submissionSetting.value = withDefault(data.submission_setting, SubmissionSettingStore.submissionSetting);
      timeDelaySetting.value = withDefault(data.time_delay_setting, TimeDelaySettingStore.timeDelaySetting);
      scrollBasedSetting.value = withDefault(data.scroll_based_setting, ScrollBasedSettingStore.scrollBasedSetting);
      pageRuleSetting.value = withDefault(data.page_rule_setting, PageRuleSettingStore.pageRuleSetting);
      dateTimeSetting.value = withDefault(data.date_time_setting, DateTimeSettingsStore.dateTimeSetting);
      dayHourSetting.value = withDefault(data.day_hour_setting, DayHourSettingsStore.dayHourSetting);
      countryTargeting.value = withDefault(data.country_rule_setting, CountryTargetingStore.countryTargeting);
      deviceSetting.value = withDefault(data.device_setting, deviceStore.deviceSetting);

      return true;
    } catch (error: any) {
      console.error("Failed to load form details:", error);
      const status = error?.response?.status;
      if (status === 400 || status === 403 || status === 404) {
        return false;
      }
      widgetLoadError.value =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to load form settings. Please try again.";
      return true;
    } finally {
      isWidgetDataLoading.value = false;
    }
  };

  const clearValidation = () => {
    Object.keys(validationErrors).forEach((k) => delete validationErrors[k]);
  };

  return {
    isWidgetDataLoading,
    widgetLoadError,
    formFieldSetting,
    formStyleSetting,
    clearValidation,
    resetFormStores,
    validationErrors,
    displayRuleSetting,
    submissionSetting,
    timeDelaySetting,
    scrollBasedSetting,
    pageRuleSetting,
    dateTimeSetting,
    dayHourSetting,
    countryTargeting,
    deviceSetting,
    fetchWidgetSetting,
  };
}
