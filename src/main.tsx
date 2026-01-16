import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

// Add Amplify configuration
import { Amplify } from 'aws-amplify';
import amplifyOutputs from './amplifyconfiguration.json'; // v6 style config

Amplify.configure(amplifyOutputs);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
