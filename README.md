# 🎓 UniBook — University Resource Booking System

<div align="center">

![Flask](https://img.shields.io/badge/Backend-Flask-black?style=for-the-badge&logo=flask)
![Python](https://img.shields.io/badge/Python-3.x-blue?style=for-the-badge&logo=python)
![Status](https://img.shields.io/badge/Status-Active-success?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-orange?style=for-the-badge)

### Smart • Interactive • Conflict-Free University Resource Booking

</div>

---

# ✨ Overview

**UniBook** is a modern Flask-based university resource booking platform designed for managing:

- 🏛 Seminar Halls
- 💻 Computer Labs
- 🧪 Laboratories
- 📅 Conference Rooms
- 🏫 Campus Facilities

The system provides:

✅ Interactive UI  
✅ Role-based authentication  
✅ Smart booking conflict detection  
✅ Calendar-based scheduling  
✅ Admin approval workflows  
✅ Booking reports & analytics

---

# 📸 Features

## 👨‍🎓 Department User Features

| Feature | Description |
|---|---|
| 🔐 Authentication | Secure Signup & Login |
| 🏢 Resource Browsing | View available university resources |
| 📆 Availability Check | Real-time slot availability |
| 📝 Booking Requests | Submit booking requests instantly |
| ⚡ Auto Conflict Detection | Overlapping bookings auto-rejected |
| 📊 Booking History | Filter by status |
| 🗓 Personal Calendar | Visual booking calendar |

---

## 👨‍💼 Admin Features

| Feature | Description |
|---|---|
| 📋 Booking Management | Approve/Reject requests |
| 🗓 Campus Calendar | View all campus bookings |
| 📈 Reports & Analytics | Booking statistics dashboard |
| ⚠ Conflict Monitoring | Monitor rejected/conflicting requests |

---

# 🧠 Smart Booking Logic

UniBook automatically prevents duplicate or overlapping reservations.

---

## ✅ Booking Status Flow

```mermaid
flowchart LR
    A[Booking Submitted] --> B{Conflict Exists?}

    B -- Yes --> C[Auto Rejected]
    B -- No --> D[Pending Admin Approval]

    D --> E[Approved]
    D --> F[Rejected]
```

---

## 📌 Status Definitions

| Status | Meaning |
|---|---|
| 🟡 Pending | Waiting for admin approval |
| 🟢 Approved | Approved by admin |
| 🔴 Rejected | Rejected manually or automatically |

---

## ⚡ Auto-Rejection Metadata

When conflicts occur:

```json
{
  "auto_rejected": true,
  "auto_reject_reason": "Time slot conflict with an existing booking"
}
```

---

# 🛠 Tech Stack

<div align="center">

| Technology | Usage |
|---|---|
| 🐍 Python | Backend Programming |
| 🌶 Flask | Web Framework |
| 🎨 HTML/CSS | Frontend UI |
| ⚡ JavaScript | Interactive Features |
| 🗂 JSON | Data Storage |

</div>

---

# 📂 Project Structure

```text
files (1)/
│
├── app.py
├── requirements.txt
│
├── data/
│   ├── users.json
│   └── bookings.json
│
├── static/
│   ├── css/
│   │   └── main.css
│   │
│   └── js/
│       └── main.js
│
└── templates/
    ├── base.html
    ├── login.html
    ├── signup.html
    ├── dashboard.html
    ├── resources.html
    ├── book.html
    ├── my_bookings.html
    ├── approvals.html
    └── reports.html
```

---

# 🚀 Installation Guide

## 1️⃣ Clone or Download Project

```bash
git clone <your-repository-url>
```

OR download ZIP and extract.

---

## 2️⃣ Open Project Folder

```bash
cd "files (1)"
```

---

## 3️⃣ Create Virtual Environment (Recommended)

```bash
python -m venv .venv
```

---

## 4️⃣ Activate Virtual Environment

### 🪟 Windows PowerShell

```bash
.\.venv\Scripts\Activate.ps1
```

### 🐧 Linux / macOS

```bash
source .venv/bin/activate
```

---

## 5️⃣ Install Dependencies

```bash
pip install -r requirements.txt
```

---

## 6️⃣ Run Application

```bash
python app.py
```

---

# 🌐 Open in Browser

```text
http://localhost:5000
```

---

# 🖥 UI Highlights

✨ Glassmorphism Login & Signup UI  
✨ Animated Loading Screen  
✨ Interactive Dashboards  
✨ Responsive Layout  
✨ Calendar Views  
✨ Live Conflict Validation

---

# 📊 System Workflow

```mermaid
sequenceDiagram
    participant User
    participant System
    participant Admin

    User->>System: Submit Booking Request

    alt Slot Conflict Exists
        System->>User: Auto Reject Booking
    else No Conflict
        System->>Admin: Send Pending Request
        Admin->>System: Approve/Reject
        System->>User: Update Booking Status
    end
```

---

# 📁 Data Storage

UniBook uses lightweight JSON-based storage.

| File | Purpose |
|---|---|
| `users.json` | Stores user accounts |
| `bookings.json` | Stores booking records |

---

# ⚠ Important Notes

- ✅ Data files are auto-created if missing
- ✅ Legacy `Auto-Rejected` records are normalized
- ✅ Runs on port `5000` by default
- ✅ Debug mode enabled during development

---

# 🔮 Future Improvements

- 📨 Email Notifications
- 🔔 Real-time Alerts
- 🗃 Database Integration (MySQL/PostgreSQL)
- 📱 Mobile Responsive Enhancements
- 👤 Role-based Departments
- 📊 Advanced Analytics Dashboard

---

# 🤝 Contributing

Contributions are welcome!

```bash
# Fork the repository
# Create your feature branch
git checkout -b feature-name

# Commit changes
git commit -m "Added new feature"

# Push branch
git push origin feature-name
```

Then create a Pull Request 🚀

---

# 📜 License

This project is licensed under the **MIT License**.

---

<div align="center">

## ⭐ If you like this project, give it a star ⭐

### Made with ❤️ using Flask

</div>