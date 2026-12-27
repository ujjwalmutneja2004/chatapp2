export const getStoredUser = () => {
  const raw =
    sessionStorage.getItem("userInfo") || localStorage.getItem("userInfo");
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearStoredUser = () => {
  localStorage.removeItem("userInfo");
  localStorage.removeItem("authToken");
  sessionStorage.removeItem("userInfo");
  sessionStorage.removeItem("authToken");
};

export const setStoredUser = (userData, { isSessionOnly = false } = {}) => {
  clearStoredUser();
  const storage = isSessionOnly ? sessionStorage : localStorage;
  storage.setItem("userInfo", JSON.stringify(userData));
  if (userData?.token) {
    storage.setItem("authToken", userData.token);
  }
};
