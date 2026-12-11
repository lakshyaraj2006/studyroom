import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import NotFoundPage from "./NotFound";

export default function RouteErrorPage() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    const status = error.status;
    const defaultTitle =
      status === 404
        ? "Page not found"
        : status === 403
          ? "Access restricted"
          : status === 401
            ? "Sign in required"
            : "Something went wrong";

    return (
      <NotFoundPage
        statusCode={status}
        title={defaultTitle}
        message={
          typeof error.data === "string"
            ? error.data
            : error.statusText || "We couldn't complete that request."
        }
        onRetry={status >= 500 ? () => window.location.reload() : undefined}
      />
    );
  }

  const errMessage =
    error instanceof Error
      ? error.message
      : "An unexpected client error occurred.";

  return (
    <NotFoundPage
      statusCode={500}
      badge="APPLICATION ERROR"
      title="Something went wrong"
      message={errMessage}
      onRetry={() => window.location.reload()}
    />
  );
}
