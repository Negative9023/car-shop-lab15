export type UserSession = {
  username: string;
  role: "ADMIN" | "USER";
  token: string;
};

export type Owner = {
  ownerid: number;
  firstname: string;
  lastname: string;
  car_count?: number;
};

export type Car = {
  id: number;
  brand: string;
  model: string;
  color: string;
  registration_number: string;
  model_year: number;
  price: number;
  owner_id: number;
  owner_name: string;
};

export type CarInput = Omit<Car, "id" | "owner_name">;
