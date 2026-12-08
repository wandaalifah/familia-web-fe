/** Admin and member sessions live in separate cookies, so both can be signed in at once. */
export type SessionScope = "admin" | "member";
