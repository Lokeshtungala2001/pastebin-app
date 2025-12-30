# Pastebin Clone

A simple **Pastebin-like web application** built with **Node.js, Express, and PostgreSQL**.  
It allows users to **store and share text content** with a **unique shareable link**. Each paste can **expire automatically** based on **time** or **number of views**.  

## Features
- Create text pastes with optional expiry time and max views  
- Generate a unique shareable URL for each paste  
- View paste content and automatically track view counts  
- Expired or over-viewed pastes are deleted automatically  
- Built with a **backend-focused architecture** for interviews and deployment practice  

## Tech Stack
- **Backend:** Node.js, Express  
- **Database:** PostgreSQL (Neon)  
- **Environment Variables:** dotenv  
- **UUIDs:** uuid library for unique paste IDs
