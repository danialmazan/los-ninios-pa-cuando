import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/ibarra-real-nova";
import "@fontsource-variable/commissioner";
import "./styles.css";
import { Methodology } from "./components/Methodology";
import type { Lang } from "./i18n";

const lang: Lang = document.documentElement.lang === "en" ? "en" : "es";
createRoot(document.getElementById("root")!).render(<StrictMode><Methodology lang={lang} /></StrictMode>);
