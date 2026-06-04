import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
	index("routes/home.tsx"),
	route("dashboard", "routes/dashboard.tsx"),
	route("products", "routes/products.tsx"),
	route("categories", "routes/categories.tsx"),
	route("materials", "routes/materials.tsx"),
	route("inventory", "routes/inventory.tsx"),
	route("branches", "routes/branches.tsx"),
	route("invoices", "routes/invoices.tsx"),
	route("revenue", "routes/revenue.tsx"),
	route("users", "routes/users.tsx"),
	route("profile", "routes/profile.tsx"),
	route("auth/login", "routes/auth.login.tsx"),
	route("auth/register", "routes/auth.register.tsx"),
] satisfies RouteConfig;
