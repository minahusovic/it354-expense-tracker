import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../auth/AuthContext";
import Login from "./Login";

describe("Login page", () => {
  it("renders login form", () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <Login />
        </AuthProvider>
      </BrowserRouter>
    );

    expect(
      screen.getByRole("button", { name: /uloguj se/i })
    ).toBeInTheDocument();
  });
});
