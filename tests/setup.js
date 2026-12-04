// Gives the tests a browser-like `window`, `document` and `localStorage` (happy-dom).
import { GlobalRegistrator } from "@happy-dom/global-registrator";

GlobalRegistrator.register({ url: "http://localhost:3000/" });
