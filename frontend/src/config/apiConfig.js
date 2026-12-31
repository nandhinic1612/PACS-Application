const BASE_URL = "http://localhost:8080/api";

export async function apiRequest(
    endpoint, method = "GET", data = null
) {
    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (data !== null) {
        options.body = JSON.stringify(data);
    }

    let response;

    try {
        response = await fetch(
            `${BASE_URL}${endpoint}`,
            options
        );
    } catch {
        throw new Error("Unable to connect to the backend.");
    }

    if (!response.ok) {

        const error = await response.json()
            .catch(() => ({}));

        const defaultMessages = {
            400: "Invalid request.",
            401: "Authentication required.",
            403: "Access denied.",
            404: "Record not found.",
            409: "Record already exists.",
            500: "Internal server error."
        };

        throw new Error(
            error.message ||
            error.detail ||
            defaultMessages[response.status] ||
            `Request failed: ${response.status}`
        );
    }

    const text = await response.text();

    return text ? JSON.parse(text) : null;
}