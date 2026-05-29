import { io } from "socket.io-client";

const socket = io("https://mern-saas-backend-1.onrender.com/");

export default socket;