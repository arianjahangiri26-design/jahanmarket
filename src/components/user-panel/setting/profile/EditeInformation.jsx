"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useFetch } from "@/hooks/crud/UseCrud";

const PROFILE_URL = "/api/user-panel/profile";

const DEFAULT_VALUES = {
  name: "",
  email: "",
  phoneNumber: "",
};

const PROFILE_FIELDS = Object.keys(DEFAULT_VALUES);

function toText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizePhone(value) {
  return toText(value)
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\s-]+/g, "")
    .replace(/^\+98(?=9)/, "0");
}

function getProfileValues(profile) {
  return {
    name: toText(profile.name),
    email: toText(profile.email),
    phoneNumber: normalizePhone(profile.phoneNumber),
  };
}

// Handle both direct and wrapped API responses.
function readResponse(response, fallbackMessage) {
  const body = response?.data;

  if (!response?.success || body?.success === false) {
    throw new Error(
      toText(body?.message) ||
        toText(body?.error) ||
        toText(response?.message) ||
        toText(response?.error) ||
        fallbackMessage,
    );
  }

  return body?.data ?? body;
}

export default function useEditProfile() {
  const { request } = useFetch();
  const [attempt, setAttempt] = useState(0);
  const [loadState, setLoadState] = useState({ status: "loading", message: "" });
  const [feedback, setFeedback] = useState(null);
  const [savedValues, setSavedValues] = useState(DEFAULT_VALUES);

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({ defaultValues: DEFAULT_VALUES });

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response = await request({
          method: "GET",
          url: PROFILE_URL,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const profile = readResponse(response, "دریافت اطلاعات پروفایل ناموفق بود.");

        if (
          !profile ||
          typeof profile !== "object" ||
          !PROFILE_FIELDS.some((field) => Object.hasOwn(profile, field))
        ) {
          throw new Error("اطلاعات پروفایل با ساختار مورد انتظار دریافت نشد.");
        }

        // Set loaded values as the form's clean baseline.
        const values = getProfileValues(profile);
        setSavedValues(values);
        reset(values);
        setLoadState({ status: "ready", message: "" });
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadState({
            status: "error",
            message: error?.message || "ارتباط با سرور برقرار نشد.",
          });
        }
      }
    }

    void loadProfile();
    return () => controller.abort();
  }, [attempt, request, reset]);

  function retry() {
    setLoadState({ status: "loading", message: "" });
    setAttempt((previous) => previous + 1);
  }

  async function saveProfile(formValues) {
    setFeedback(null);
    const values = getProfileValues(formValues);

    // Send only changes after normalization.
    const changes = Object.fromEntries(
      PROFILE_FIELDS.filter((field) => values[field] !== savedValues[field]).map(
        (field) => [field, values[field]],
      ),
    );

    if (Object.keys(changes).length === 0) {
      reset(savedValues);
      return;
    }

    try {
      const response = await request({
        method: "PATCH",
        url: PROFILE_URL,
        data: changes,
      });

      readResponse(response, "ذخیرهٔ تغییرات ناموفق بود.");
      setSavedValues(values);
      reset(values);
      setFeedback({ type: "success", message: "تغییرات پروفایل ذخیره شد." });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error?.message || "ارتباط با سرور برقرار نشد.",
      });
    }
  }

  return {
    register,
    errors,
    isDirty,
    isSubmitting,
    loadState,
    feedback,
    retry,
    clearFeedback: () => setFeedback(null),
    onSubmit: handleSubmit(saveProfile),
  };
}
