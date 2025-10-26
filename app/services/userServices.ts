import { TFI_BACKEND_URL } from "../lib/settings/constants";
import { User } from "../lib/types/user";

type BackendUser = {
  username: string;
  email: string;
  password: string;
  role: "empleador" | "trabajador";
  city?: string;
  postal_code?: string;
  phone_number?: string;
};

const users: BackendUser[] = [
  {
    username: "DAPerez Company",
    email: "daperezp1@gmail.com",
    password: "dani123456",
    role: "empleador",
    city: "CABA",
    postal_code: "1000",
    phone_number: "0000000000",
  },
  {
    username: "Daniel Perez",
    email: "daperezp11@gmail.com",
    password: "dani123456",
    role: "trabajador",
    city: "CABA",
    postal_code: "1000",
    phone_number: "0000000000",
  },
];

export const createUser = async (userData: User) => {
  await new Promise((r) => setTimeout(r, 500));
  const exists = users.find(u => u.email.trim().toLowerCase() === userData.email.trim().toLowerCase());
  if (exists) {
    throw new Error("Email already registered");
  }
  const newUser: BackendUser = {
    username: userData.name ?? userData.email,
    email: userData.email.trim(),
    password: userData.password ?? "",
    role: (userData.role as "empleador" | "trabajador") ?? "trabajador",
    city: userData.ciudad ?? "",
    postal_code: userData.cp ?? "",
    phone_number: userData.telefono ?? "",
  };
  users.push(newUser);
  return {
    username: newUser.username,
    email: newUser.email,
    role: newUser.role,
    city: newUser.city,
    postal_code: newUser.postal_code,
    phone_number: newUser.phone_number,
  };
};

export const loginUser = async (email: string, password: string) => {
  await new Promise((r) => setTimeout(r, 500));
  const found = users.find(u => u.email.trim().toLowerCase() === email.trim().toLowerCase() && u.password === password);
  if (!found) throw new Error("Failed to login");
  return {
    username: found.username,
    email: found.email,
    role: found.role,
    city: found.city,
    postal_code: found.postal_code,
    phone_number: found.phone_number,
  };
};

export const resetPassword = async (email: string, newPassword: string) => {
  await new Promise((r) => setTimeout(r, 500));
  const found = users.find(u => u.email.trim().toLowerCase() === email.trim().toLowerCase());
  if (!found) throw new Error("Failed to reset password");
  found.password = newPassword;
  return { success: true };
};
