import API from "./api";

// Create a new Membership Plan
export const createMembershipPlan = async (planData) => {
  const response = await API.post("/api/membership-plans", planData);
  return response.data;
};

// Get all Membership Plans
export const getMembershipPlans = async (params = {}) => {
  const response = await API.get("/api/membership-plans", { params });
  return response.data;
};

// Get a single Membership Plan
export const getMembershipPlan = async (id) => {
  const response = await API.get(`/api/membership-plans/${id}`);
  return response.data;
};

// Update a Membership Plan
export const updateMembershipPlan = async (id, planData) => {
  const response = await API.put(`/api/membership-plans/${id}`, planData);
  return response.data;
};

// Delete a Membership Plan
export const deleteMembershipPlan = async (id) => {
  const response = await API.delete(`/api/membership-plans/${id}`);
  return response.data;
};
