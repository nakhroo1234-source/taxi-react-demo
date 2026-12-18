
import { useEffect } from "react";
import { API_URL } from "../config";
// const API_URL = "http://localhost/:5000";

export default function WebsiteSettings() {
  useEffect(() => {
    const updateWebsiteSettings = async () => {
      try {
        const response = await fetch(`${API_URL}/api/contact`);

        if (!response.ok) return;

        const data = await response.json();
        const company = data.contact;

        if (!company) return;

        // Dynamic website title
        if (company.company_name) {
          document.title = company.company_name;
        }

        // Dynamic favicon using admin logo
        if (company.logo) {
          const logoUrl = company.logo.startsWith("http")
            ? company.logo
            : `${API_URL}${company.logo.startsWith("/") ? "" : "/"}${company.logo}`;

          let favicon = document.getElementById("dynamic-favicon");
          if (!favicon) {
            favicon = document.createElement("link");
            favicon.id = "dynamic-favicon";
            favicon.rel = "icon";
            document.head.appendChild(favicon);
          }

          favicon.href = logoUrl;
        }
      } catch (error) {
        console.error("Website settings error:", error);
      }
    };

    updateWebsiteSettings();
  }, []);

  return null;
}
