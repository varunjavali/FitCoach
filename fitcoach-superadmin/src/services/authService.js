import API from "./api";

const authService = {
  login: async (email, password) => {
    const response = await API.post("/super-admin/login", {
      email,
      password,
    });

    return response.data;
  },

  register: async (name, email, password) => {
    const response = await API.post("/super-admin/register", {
      name,
      email,
      password,
    });

    return response.data;
  },

  getProfile: async () => {
    const response = await API.get("/super-admin/profile");
    return response.data;
  },

  changePassword: async (data) => {
    const response = await API.put("/super-admin/change-password", data);
    return response.data;
  },
};

export default authService;