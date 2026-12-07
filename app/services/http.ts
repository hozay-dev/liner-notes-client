import axios from "axios";
// every call to our own server goes through here so the cookie always gets sent
const http = axios.create({ baseURL: "/api", withCredentials: true });
// turns an axios error into the message the server sent back
export const errorMessage = (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.data?.message) {
    return error.response.data.message as string;
  }
  return "Something went wrong, try again in a bit";
};
export default http;
