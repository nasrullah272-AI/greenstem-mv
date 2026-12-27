/** Settings from data/config.json. Kept apart from lib/curriculum.ts so that browser code can use them without carrying the curriculum records. */
import configJson from "../data/config.json";
import { configSchema, type AppConfig } from "./data-schema";

export const CONFIG: AppConfig = configSchema.parse(configJson);
