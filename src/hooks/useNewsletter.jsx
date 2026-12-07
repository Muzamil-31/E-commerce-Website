import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { subscribeNewsletter } from "../services/newsletterService";

export function useNewsletter() {
  return useMutation({
    mutationFn: subscribeNewsletter,

    onSuccess: () => {
      toast.success("Successfully subscribed!");
    },

    onError: (error) => {
      if (error.code === "permission-denied") {
        toast.error("Unable to subscribe. You may already be subscribed.");
        return;
      }

      toast.error("Subscription failed. Please try again.");
    },
  });
}
