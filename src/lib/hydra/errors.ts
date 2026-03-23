import type { AxiosError } from "axios";
import type { ErrorOAuth2, GenericError } from "./types";

export type UiError = {
  title: string;
  detail?: string;
  requestId?: string;
  status?: number;
};

export function mapHydraError(error?: unknown): UiError {
  if (!error) {
    return { title: "Unknown Hydra error" };
  }

  const axiosError = error as AxiosError<ErrorOAuth2 | GenericError>;
  const response = axiosError.response;
  const data = response?.data as ErrorOAuth2 | GenericError | undefined;

  if (data) {
    const title =
      (data as ErrorOAuth2).error ??
      (data as GenericError).message ??
      "Hydra error";
    const detail =
      (data as ErrorOAuth2).error_description ??
      (data as ErrorOAuth2).error_hint ??
      (data as GenericError).reason ??
      (data as GenericError).debug ??
      "Hydra did not include a detailed error description.";

    return {
      title,
      detail,
      requestId: (data as GenericError).request,
      status:
        (data as ErrorOAuth2).status_code ??
        (data as GenericError).code ??
        response?.status,
    };
  }

  if (error instanceof Error) {
    return { title: error.message };
  }

  return { title: "Unknown Hydra error" };
}
