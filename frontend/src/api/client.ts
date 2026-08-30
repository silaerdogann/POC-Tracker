import axios from "axios";

export const apiClient = axios.create({
    baseURL: "http://localhost:8080/api",
});

// Her giden isteğe, eğer bir token varsa otomatik olarak ekler.
// Böylece her servis fonksiyonunda (getCustomers, createPoc vs.) elle
// "token'ı da gönder" diye uğraşmamıza gerek kalmıyor — tek yerden hallediliyor.
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem("poc-tracker-token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});