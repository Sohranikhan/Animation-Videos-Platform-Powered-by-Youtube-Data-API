# 🎬 Animation Videos Platform

A modern animation video platform powered by the **YouTube Data API**, built to provide an organized and engaging way to discover, browse, and manage animation movies and videos.

The platform includes a complete **authentication system and admin dashboard**, allowing authorized administrators to manage the movie catalogue with full CRUD functionality.

## ✨ Features

### 🎥 Animation Movie Platform

* Browse animation movies and videos
* Search and discover animation content
* YouTube video integration
* Dynamic thumbnails and metadata
* Movie details pages
* Featured movie/content support
* Responsive design for desktop, tablet, and mobile
* Modern and user-friendly interface

### 🔐 Authentication

* Secure user authentication
* Login and registration
* Protected admin routes
* Admin-only dashboard access
* Session-based authentication
* Authorization checks for administrative actions

### 🛠️ Admin Dashboard

Administrators can manage the entire movie catalogue from a dedicated dashboard.

* ➕ Add new movies
* ✏️ Edit existing movies
* 🔄 Update movie information
* 🗑️ Delete movies
* ⭐ Manage featured movies
* 🎬 Manage YouTube video IDs
* 🖼️ Manage movie thumbnails
* 📝 Update descriptions and metadata
* 📊 View and manage the movie catalogue

### 📺 YouTube Data API

The platform integrates with the **YouTube Data API** to work with YouTube video content and metadata.

It can use YouTube data such as:

* Video titles
* Video IDs
* Descriptions
* Thumbnails
* Channel information
* Publication dates
* YouTube video URLs

Videos are hosted and served by YouTube rather than being stored directly on the platform.

## 🧑‍💻 Technology Stack

* **Next.js**
* **React**
* **TypeScript**
* **Tailwind CSS**
* **Supabase**
* **YouTube Data API**
* **PostgreSQL**
* **JavaScript / TypeScript**

## 📁 Project Structure

```text
Animation-Videos-Platform/
├── app/
│   ├── admin/
│   ├── login/
│   ├── register/
│   └── ...
├── components/
├── lib/
├── public/
├── styles/
├── types/
├── .env.local
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

> The exact structure may vary depending on the current project implementation.

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Sohranikhan/Animation-Videos-Platform-Powered-by-Youtube-Data-API.git
```

Navigate into the project:

```bash
cd Animation-Videos-Platform-Powered-by-Youtube-Data-API
```

### 2. Install dependencies

```bash
npm install
```

Or with other package managers:

```bash
yarn install
```

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
YOUTUBE_API_KEY=your_youtube_api_key
```

Replace the values with your actual credentials.

**Never commit `.env.local` or API keys to GitHub.**

### 4. Run the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## 🔑 Admin Dashboard

After authentication, authorized administrators can access the admin dashboard to manage the animation movie catalogue.

The dashboard supports:

```text
Create
Read
Update
Delete
```

for movie records.

A typical movie record can contain information such as:

```text
Title
Description
Thumbnail
YouTube Video ID
Genre
Release Date
Featured Status
Rating
```

Only authorized users should be able to access administrative functionality.

## 🔒 Security

The project is designed with protected administrative functionality.

Important security considerations include:

* Protected admin routes
* Authentication before accessing the dashboard
* Authorization for admin actions
* Database security policies
* Environment variables for API credentials
* No API keys committed to the repository

If using Supabase Row Level Security, ensure appropriate policies are configured before deploying the application.

## 🚀 Production Build

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

## 🎯 Project Goals

The main goals of this project are to:

* Build a modern animation content platform
* Integrate YouTube Data API into a real-world application
* Create a manageable movie catalogue
* Implement authentication and authorization
* Provide an admin dashboard with CRUD functionality
* Practice modern full-stack development with Next.js and Supabase

## 📌 Important Note

This platform does not need to host the video files itself. YouTube is used for video hosting and playback, while the application manages and presents relevant movie/video information.

Make sure your use of YouTube content and API data follows the **YouTube API Services Terms of Service** and applicable content policies.

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository
2. Create a new branch

```bash
git checkout -b feature/new-feature
```

3. Make your changes
4. Commit your changes

```bash
git commit -m "Add new feature"
```

5. Push the branch

```bash
git push origin feature/new-feature
```

6. Open a Pull Request

## 📄 License

This project is intended for educational and development purposes. Add or update the license according to how you plan to distribute the project.

---

⭐ If you find this project useful, consider giving the repository a star!
