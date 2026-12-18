import UserService from "@/services/api/user-services";
import { useUserStore } from "@/stores/user";
import { storeToRefs } from "pinia";

let inFlightUserRequest: Promise<void> | null = null;

export function useShopUser() {
  const userStore = useUserStore();

  const { id, name, email, next_reset_date, visitors, plan_id, created_at, plan_type } = storeToRefs(userStore);

  async function getCurrentUser(): Promise<void> {
    if (inFlightUserRequest) {
      return inFlightUserRequest;
    }

    inFlightUserRequest = (async () => {
      try {
        const data = await new UserService().getCurrentUser();

        id.value = data.id;
        name.value = data.name;
        email.value = data.email;
        next_reset_date.value = data.next_reset_date;
        visitors.value = data.visitors;
        plan_type.value = data.plan_type;
        plan_id.value = data.plan_id;
        created_at.value = data.created_at;
      } catch (err) {
        console.log("getCurrentUser error", err);
      } finally {
        inFlightUserRequest = null;
      }
    })();

    return inFlightUserRequest;
  }

  return {
    //state
    id,
    name,
    email,
    next_reset_date,
    visitors,
    plan_id,
    plan_type,
    created_at,

    //actions
    getCurrentUser,
  };
}
