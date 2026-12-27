// ProtectedRoute.js
import React from "react";
import { Route, Redirect } from "react-router-dom";
import { getStoredUser } from "../config/authStorage";

const ProtectedRoute = ({ component: Component, ...rest }) => {
  const user = getStoredUser();

  return (
    <Route
      {...rest}
      render={(props) =>
        user ? (
          <Component {...props} />
        ) : (
          <Redirect to="/" />
        )
      }
    />
  );
};

export default ProtectedRoute;