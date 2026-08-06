import API from "./api";

const authService = {
  login: async (email, password) => {
    const response = await API.post("/auth/login", {
      email,
      password,
    });

    return response.data;
  },

  getProfile: async () => {
    const response = await API.get("/auth/profile");
    return response.data;
  },

  changePassword: async (data) => {
    const response = await API.put("/auth/change-password", data);
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await API.post("/auth/forgot-password", {
      email,
    });

    return response.data;
  },

  resetPassword: async (token, password, confirmPassword) => {
    const response = await API.post("/auth/reset-password", {
      token,
      password,
      confirmPassword,
    });

    return response.data;
  },
};

export default authService;