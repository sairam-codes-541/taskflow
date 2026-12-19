
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Attach access token to every request
api.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem("accessToken");

        config.headers = config.headers || {};

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        } else {
            delete config.headers.Authorization;
        }


        return config;
    },
    (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach((promise) => {
        if (error) {
            promise.reject(error);
        } else {
            promise.resolve(token);
        }
    });

    failedQueue = [];
};

// Handle expired access tokens
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !originalRequest.url?.includes("auth/login/") &&
            !originalRequest.url?.includes("auth/refresh/")
        ) {
            
            const refreshToken = sessionStorage.getItem("refreshToken");

            if (!refreshToken) {
                sessionStorage.removeItem("accessToken");
                sessionStorage.removeItem("refreshToken");
                window.location.href = "/login";
                return Promise.reject(error);
            }

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then((token) => {
                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    return api(originalRequest);
                });
            }

            isRefreshing = true;

            try {
                const response = await axios.post(
                    `${BASE_URL}auth/refresh/`,
                    { refresh: refreshToken }
                );

                const newAccessToken = response.data.access;

                if (!newAccessToken) {
                    throw new Error("Refresh response has no access token");
                }


                sessionStorage.setItem("accessToken", newAccessToken);

                if (response.data.refresh) {
                    sessionStorage.setItem(
                        "refreshToken",
                        response.data.refresh
                    );
                }



                processQueue(null, newAccessToken);

                originalRequest.headers.Authorization =
                    `Bearer ${newAccessToken}`;

                return api(originalRequest);

            } catch (refreshError) {
                console.error("TOKEN REFRESH FAILED:", refreshError);
                processQueue(refreshError, null);

                sessionStorage.removeItem("accessToken");
                sessionStorage.removeItem("refreshToken");

                window.location.href = "/login";

                return Promise.reject(refreshError);

            } finally {
                isRefreshing = false;
            }
        }
        if (!error.response) {
            console.error("Network Error:", error.message);
        } else if (error.response.status >= 500) {
           console.error("Server Error:", error.response.data);
        }

        return Promise.reject(error);
    }
);

export default api;
