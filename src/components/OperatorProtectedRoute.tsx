import { Navigate } from "react-router-dom";
import { ReactNode } from "react";

const OPERATOR_KEY = "krushiraah_operator_auth";

export const isOperatorAuthenticated = (): boolean => {
  return sessionStorage.getItem(OPERATOR_KEY) === "true";
};

export const setOperatorAuth = (value: boolean) => {
  if (value) {
    sessionStorage.setItem(OPERATOR_KEY, "true");
  } else {
    sessionStorage.removeItem(OPERATOR_KEY);
  }
};

export const OperatorProtectedRoute = ({ children }: { children: ReactNode }) => {
  if (!isOperatorAuthenticated()) {
    return <Navigate to="/operator" replace />;
  }
  return <>{children}</>;
};
