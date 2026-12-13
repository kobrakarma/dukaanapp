
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.mrbjxayl
  api_key: process.env.282516766326218
  api_secret: process.env.hEaMzWjV62lWkNZtj-X_YcUDAUs
});

export default cloudinary;
