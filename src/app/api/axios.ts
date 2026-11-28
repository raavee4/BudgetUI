import axios from "axios";

const api = axios.create({
  baseURL: "https://localhost:64878/api",
});

export default api;
