import { expect, test, type Page } from "@playwright/test";

// A real 1x1 PNG, used as the "photo".
const PNG = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
    "base64",
);

async function signInAsCustomer(page: Page, email: string) {
    await page.goto("/");
    await page.getByLabel("Email address").fill(email);
    await page.getByRole("button", { name: "Send my code" }).click();
    // Development mode shows the code on screen because no email service is configured.
    const code = (await page.locator("strong.font-mono").textContent())!.trim();
    await page.getByLabel("6-digit code").fill(code);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Your Orders" })).toBeVisible();
}

async function signInAsStaff(page: Page, email: string) {
    await page.goto("/");
    await page.getByRole("tab", { name: "Staff" }).click();
    await page.getByLabel("Work email").fill(email);
    await page.getByLabel("Password").fill("swiftos-demo-pass");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

test.describe.serial("returns, from customer to staff", () => {
    let reference = "";

    test("a customer submits a return and books a pickup", async ({ page }) => {
        await signInAsCustomer(page, "user@example.com");

        await page.getByRole("button", { name: /ORD-12345/ }).click();
        await page.getByText("Premium Cotton Tee").click();
        await page.getByText("Damaged item").click();
        await page.getByRole("button", { name: "Continue" }).click();

        await page.locator("#img-up").setInputFiles({ name: "item.png", mimeType: "image/png", buffer: PNG });
        await page.getByRole("button", { name: /^Continue/ }).click();
        await page.getByLabel("Describe the issue").fill("The zipper is stuck and the fabric is torn.");
        await page.getByRole("button", { name: "Check my photo" }).click();

        await expect(page.getByRole("heading", { name: "Your request is ready" })).toBeVisible();
        await page.getByRole("button", { name: /Exchange for credit/ }).click();

        await page.getByRole("radio").first().click();
        await page.getByRole("button", { name: /Confirm pickup/ }).click();

        await expect(page.getByRole("heading", { name: "You're all set" })).toBeVisible();
        reference = (await page.locator("dd.font-mono").textContent())!.trim();
        expect(reference).toMatch(/^RO-[A-Z0-9]{8}$/);
        await expect(page.getByAltText(`QR code for return ${reference}`)).toBeVisible();
    });

    test("the customer can follow the return and cannot request the same item twice", async ({ page }) => {
        await signInAsCustomer(page, "user@example.com");
        await page.getByRole("button", { name: "My Returns" }).click();
        await expect(page.getByText(reference)).toBeVisible();
        await expect(page.getByText("In review", { exact: true })).toBeVisible();

        await page.getByRole("button", { name: "Orders", exact: true }).click();
        await page.getByRole("button", { name: /ORD-12345/ }).click();
        await expect(page.getByText(`Return requested · ${reference}`)).toBeVisible();
        await expect(page.getByRole("button", { name: /Premium Cotton Tee/ })).toHaveAttribute("aria-disabled", "true");
    });

    test("staff review the return and see the customer's photo", async ({ page }) => {
        await signInAsStaff(page, "staff@swiftos.dev");
        await expect(page.getByRole("heading", { name: "Return requests" })).toBeVisible();

        await page.getByRole("button", { name: reference }).click();
        await expect(page.getByRole("heading", { name: reference })).toBeVisible();
        await expect(page.getByAltText("Customer's photo")).toBeVisible();
        const src = await page.getByAltText("Customer's photo").getAttribute("src");
        const photo = await page.request.get(src!);
        expect(photo.status()).toBe(200);
        expect(photo.headers()["content-type"]).toBe("image/png");
        expect((await photo.body()).equals(PNG)).toBe(true);

        await page.getByRole("button", { name: "Approve return" }).click();
        await expect(page.getByRole("button", { name: "Approved" })).toBeDisabled();
        // Staff do not get the admin dashboard.
        await expect(page.getByRole("button", { name: "Dashboard" })).toHaveCount(0);
    });

    test("the customer sees the decision", async ({ page }) => {
        await signInAsCustomer(page, "user@example.com");
        await page.getByRole("button", { name: "My Returns" }).click();
        await expect(page.getByText("Approved", { exact: true })).toBeVisible();
    });

    test("an admin sees the dashboard", async ({ page }) => {
        await signInAsStaff(page, "admin@swiftos.dev");
        await page.getByRole("button", { name: "Dashboard" }).click();
        await expect(page.getByRole("heading", { name: "SwiftOS Dashboard" })).toBeVisible();
        await expect(page.getByText("Total return requests")).toBeVisible();
        await expect(page.getByText("Revenue kept by exchanges")).toBeVisible();
    });
});

test.describe("sign-in and sessions", () => {
    test("a wrong code is rejected with a clear message", async ({ page }) => {
        await page.goto("/");
        await page.getByLabel("Email address").fill("wrongcode@example.com");
        await page.getByRole("button", { name: "Send my code" }).click();
        await page.getByLabel("6-digit code").fill("000000");
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        await expect(page.locator("p[role=alert]")).toContainText("isn't right");
    });

    test("a wrong staff password is rejected", async ({ page }) => {
        await page.goto("/");
        await page.getByRole("tab", { name: "Staff" }).click();
        await page.getByLabel("Work email").fill("staff@swiftos.dev");
        await page.getByLabel("Password").fill("wrong-password");
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        await expect(page.locator("p[role=alert]")).toContainText("Email or password is incorrect");
    });

    test("the session survives a reload and ends on sign out", async ({ page }) => {
        await signInAsCustomer(page, "reload@example.com");
        await page.reload();
        await expect(page.getByRole("heading", { name: "Your Orders" })).toBeVisible();
        await page.getByRole("button", { name: "Sign out" }).click();
        await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
        await page.reload();
        await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    });

    test("a new customer with no orders sees an empty state", async ({ page }) => {
        await page.goto("/");
        await page.getByLabel("Email address").fill("empty@example.com");
        await page.getByRole("button", { name: "Send my code" }).click();
        const code = (await page.locator("strong.font-mono").textContent())!.trim();
        await page.getByLabel("6-digit code").fill(code);
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        await expect(page.getByText("No orders yet")).toBeVisible();
    });

    test("the admin page asks signed-out visitors to sign in", async ({ page }) => {
        await page.goto("/admin");
        await expect(page.getByRole("heading", { name: "Admin sign-in required" })).toBeVisible();
    });

    test("a customer cannot read staff data from the API", async ({ page }) => {
        await signInAsCustomer(page, "api@example.com");
        const res = await page.request.get("/api/tickets");
        expect(res.status()).toBe(403);
    });
});

test.describe("mobile @mobile", () => {
    test("sign-in fits the screen without sideways scrolling", async ({ page }) => {
        await page.goto("/");
        await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
    });
});
