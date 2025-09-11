import type { Role, Session, User } from "@rocketo/domain";

export interface AuthService {
  getSession(): Promise<Session | null>;
  signUp(params: { email: string; password: string; role: Role }): Promise<User>;
  signIn(params: { email: string; password: string }): Promise<User>;
  signOut(): Promise<void>;
  requireRole(role: Role | Role[]): Promise<User>;
}

function mapClerkRoleToDbRole(clerkRole: string): Role {
  switch (clerkRole) {
    case "startup_unverified":
      return "startup_unverified";
    case "startup_verified":
      return "startup_verified";
    case "admin":
      return "admin";
    default:
      return "community";
  }
}

function getClerkFromWindow(): any | null {
  try {
    return typeof window !== "undefined" ? (window as any).Clerk : null;
  } catch {
    return null;
  }
}

class ClerkAuthService implements AuthService {
  async getSession(): Promise<Session | null> {
    const clerk = getClerkFromWindow();
    const clerkUser = clerk?.user;
    if (!clerkUser) {
      // Beta mode: Return a default session if no Clerk user
      return {
        user: {
          id: "beta-user",
          email: "beta@rocketo.com",
          role: "community",
          createdAt: new Date(),
        },
        accessToken: "",
      };
    }

    const selectedRole =
      (clerkUser.publicMetadata?.role as string) ||
      (typeof window !== "undefined" ? localStorage.getItem("selectedRole") : null) ||
      "community";
    const role = mapClerkRoleToDbRole(selectedRole);

    return {
      user: {
        id: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress || "",
        role,
        createdAt: new Date(clerkUser.createdAt || Date.now()),
      },
      accessToken: "",
    };
  }

  async signUp(): Promise<User> {
    throw new Error("Use Clerk UI components for sign up");
  }

  async signIn(): Promise<User> {
    throw new Error("Use Clerk UI components for sign in");
  }

  async signOut(): Promise<void> {
    throw new Error("Use Clerk UI components for sign out");
  }

  async requireRole(role: Role | Role[]): Promise<User> {
    const clerk = getClerkFromWindow();
    const clerkUser = clerk?.user;
    if (!clerkUser) {
      // Beta mode: Return a default user instead of throwing error
      return {
        id: "beta-user",
        email: "beta@rocketo.com",
        role: "community",
        createdAt: new Date(),
      };
    }

    const selectedRole =
      (clerkUser.publicMetadata?.role as string) ||
      (typeof window !== "undefined" ? localStorage.getItem("selectedRole") : null) ||
      "community";
    const dbRole = mapClerkRoleToDbRole(selectedRole);

    const requiredRoles: Role[] = Array.isArray(role) ? role : [role];
    if (!requiredRoles.includes(dbRole)) {
      throw new Error("Forbidden");
    }

    return {
      id: clerkUser.id,
      email: clerkUser.primaryEmailAddress?.emailAddress || "",
      role: dbRole,
      createdAt: new Date(clerkUser.createdAt || Date.now()),
    };
  }
}

export const authService = new ClerkAuthService();
