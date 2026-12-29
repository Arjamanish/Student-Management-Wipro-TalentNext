import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";

const originalFetch = global.fetch;

beforeEach(() => {
  localStorage.clear();
  window.history.pushState(null, "", "/");
  global.fetch = jest.fn().mockImplementation((url: string) => {
    if (String(url).includes("/api/products/paged")) {
      return Promise.resolve(
        new Response(
          JSON.stringify({
            items: [
              {
                id: 1,
                name: "Studio Wireless Headphones",
                description: "ANC headphones",
                category: "Electronics",
                price: 149.99,
                stock: 18,
                status: "ACTIVE",
                averageRating: 4.8,
                reviewCount: 12,
              },
            ],
            page: 0,
            size: 6,
            totalElements: 1,
            totalPages: 1,
          }),
          { status: 200 }
        )
      );
    }
    if (String(url).includes("/api/categories")) {
      return Promise.resolve(
        new Response(
          JSON.stringify([
            {
              id: 1,
              name: "Electronics",
              description: "Audio & tech",
              active: true,
            },
          ]),
          { status: 200 }
        )
      );
    }
    if (String(url).includes("/api/auth/me")) {
      return Promise.resolve(
        new Response(
          JSON.stringify({
            id: 2,
            name: "Demo Customer",
            email: "customer@goodgoods.local",
            role: "CUSTOMER",
            active: true,
          }),
          { status: 200 }
        )
      );
    }
    if (String(url).includes("/api/cart/summary")) {
      return Promise.resolve(
        new Response(
          JSON.stringify({
            items: [
              {
                id: 10,
                userId: "2",
                productId: 1,
                productName: "Studio Wireless Headphones",
                price: 149.99,
                quantity: 1,
              },
            ],
            subtotal: 149.99,
            discount: 15.0,
            promoCode: "SAVE10",
            total: 134.99,
            itemCount: 1,
          }),
          { status: 200 }
        )
      );
    }
    if (String(url).includes("/api/wishlist")) {
      return Promise.resolve(new Response(JSON.stringify([]), { status: 200 }));
    }
    return Promise.resolve(new Response(JSON.stringify([]), { status: 200 }));
  }) as jest.Mock;
});

afterEach(() => {
  global.fetch = originalFetch;
});

test("renders retail landing page and demo quick-fill on login", async () => {
  render(<App />);
  expect(
    await screen.findByRole("heading", { name: /modern retail, engineered/i })
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /sign in & shop/i }));
  expect(
    screen.getByRole("heading", { name: /sign in to your account/i })
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /^customer$/i }));
  expect((screen.getByLabelText(/email/i) as HTMLInputElement).value).toBe(
    "customer@goodgoods.local"
  );
});

test("navigates to register form with password validation constraints", async () => {
  render(<App />);
  await screen.findByRole("heading", { name: /modern retail, engineered/i });

  fireEvent.click(
    screen.getByRole("button", { name: /create customer account/i })
  );
  expect(
    screen.getByRole("heading", { name: /create customer account/i })
  ).toBeInTheDocument();
  expect(screen.getByLabelText(/full name/i)).toBeRequired();
  expect(screen.getByLabelText(/password/i)).toHaveAttribute("minlength", "8");
});

test("redirects unauthenticated user from protected /orders route to /login", async () => {
  window.history.pushState(null, "", "/orders");
  render(<App />);
  await waitFor(() => {
    expect(
      screen.getByRole("heading", { name: /sign in to your account/i })
    ).toBeInTheDocument();
  });
});

test("displays backend-computed cart summary and blocks non-admin from /admin", async () => {
  localStorage.setItem("token", "fake.jwt.token");
  window.history.pushState(null, "", "/cart");
  render(<App />);

  expect(
    await screen.findByRole("heading", { name: /shopping cart/i })
  ).toBeInTheDocument();
  expect(
    await screen.findByRole("button", { name: /pay \$134\.99 & place order/i })
  ).toBeInTheDocument();

  act(() => {
    window.history.pushState(null, "", "/admin");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  expect(
    await screen.findByRole("heading", { name: /access denied/i })
  ).toBeInTheDocument();
});
