import API from "./api";

const dashboardService = {

  getSummary: async (params = {}) => {
    const res = await API.get("/dashboard", { params });
    return res.data;
  },

  getRevenueChart: async (year, params = {}) => {
    const res = await API.get("/dashboard/revenue", {
      params: { ...params, ...(year ? { year } : {}) },
    });
    return res.data;
  },

  getMemberGrowth: async (year, params = {}) => {
    const res = await API.get("/dashboard/member-growth", {
      params: { ...params, ...(year ? { year } : {}) },
    });
    return res.data;
  },

  getAttendanceChart: async (params = {}) => {
    const res = await API.get("/dashboard/attendance", { params });
    return res.data;
  },

  getMembershipDistribution: async (params = {}) => {
    const res = await API.get(
      "/dashboard/membership-distribution",
      { params }
    );
    return res.data;
  },

  getRecentMembers: async (limit = 10, params = {}) => {
    const res = await API.get(
      "/dashboard/recent-members",
      { params: { ...params, limit } }
    );
    return res.data;
  },

  getRecentPayments: async (limit = 10, params = {}) => {
    const res = await API.get(
      "/dashboard/recent-payments",
      { params: { ...params, limit } }
    );
    return res.data;
  },

  getRecentAttendance: async (limit = 10, params = {}) => {
    const res = await API.get(
      "/dashboard/recent-attendance",
      { params: { ...params, limit } }
    );
    return res.data;
  },

};

export default dashboardService;