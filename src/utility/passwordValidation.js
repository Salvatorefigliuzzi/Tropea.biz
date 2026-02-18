export const validatePassword = (password) => {
  const minLength = 10;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (password.length < minLength) return false;
  if (!hasUpperCase) return false;
  if (!hasNumber) return false;
  if (!hasSpecialChar) return false;

  return true;
};
