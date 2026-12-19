
const getApiErrorMessage = (error) => {
    // Handle network errors or missing response
    if (!error?.response) {
        return "Unable to connect to the server. Check your internet connection.";
    }

    const { status, data } = error.response;

    // Handle Django REST Framework validation errors
    if (data && typeof data === "object" && !Array.isArray(data)) {

        if (data.detail) {
            return data.detail;
        }

        if (data.non_field_errors) {
            return data.non_field_errors.join(" ");
        }

        const fieldErrors = Object.entries(data).map(([field, messages]) => {
            const message = Array.isArray(messages)
                ? messages.join(" ")
                : String(messages);

            return `${field}: ${message}`;
        });

        if (fieldErrors.length > 0) {
            return fieldErrors.join(" | ");
        }
    }

    // Handle HTTP status codes
    if (status === 400) {
        return "Please check your input and try again.";
    }

    if (status === 401) {
        return "Your session has expired. Please log in again.";
    }

    if (status === 403) {
        return "You don't have permission to perform this action.";
    }

    if (status === 404) {
        return "The requested resource was not found.";
    }

    if (status >= 500) {
        return "Something went wrong on our server. Please try again later.";
    }

    return "Something went wrong. Please try again.";
};

export default getApiErrorMessage;
