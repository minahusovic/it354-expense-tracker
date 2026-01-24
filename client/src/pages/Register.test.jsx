import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../auth/AuthContext";
import Register from "./Register";
import { describe, test, expect } from "vitest";

describe("Register page", () => {
  test("renders register form", () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <Register />
        </AuthProvider>
      </BrowserRouter>
    );

    expect(
      screen.getByRole("heading", { name: /registracija/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /registruj se/i })
    ).toBeInTheDocument();
  });
});
