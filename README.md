# 🛰️ 3D Satellite Orbit Simulator & Global Analyzer

A sophisticated 3D orbital mechanics simulator that models a "Digital Twin" of the Earth and various satellite constellations. Using the **SGP4 (Simplified General Perturbations)** model, it calculates high-precision X, Y, Z coordinates from raw TLE (Two-Line Element) data.

## 🌟 Advanced Features
- **3D Physics Engine:** Built with Three.js to visualize orbital planes in an Earth-Centered Inertial (ECI) coordinate system.
- **SGP4 Orbital Engine:** Custom backend module for converting raw NASA/NORAD TLE data into real-time 3D positions.
- **Sensor Footprint Visualization:** Simulates the "Line of Sight" (sensor cone) for satellites to model ground coverage area.
- **Time-Offset Simulation:** Features a temporal slider to predict future satellite positions up to 3 hours in advance.
- **Constellation Analyzer:** Support for multiple groups including GPS (Global Positioning System), Starlink, Weather, and Science satellites.
- **Real-Time Search & Filtering:** Client-side optimized filtering to search for specific satellites (e.g., Hubble, NOAA) within massive datasets.

## 🛠️ Technical Stack
- **Languages:** Python (Backend), JavaScript (Frontend)
- **3D Engine:** Three.js
- **Mathematical Libraries:** SGP4, NumPy (indirectly)
- **Framework:** Flask (Application Factory Pattern)
- **Data Source:** Celestrak (NASA/NORAD datasets)

## 🏗️ Professional Architecture
This project implements the **Application Factory Pattern** for scalability:
- `app/core/orbit_engine.py`: The "Brain" of the simulator handling TLE parsing and orbital math.
- `app/api/routes.py`: Modular blueprint for API endpoints.
- `app/static/js/script.js`: Handles 3D scene rendering, lighting, and real-time state management.

## ⚙️ Setup
1. Clone the repository.
2. Activate your virtual environment: `venv\Scripts\activate`
3. Install packages: `pip install -r requirements.txt`
4. Start the simulator: `python app.py`

---
*Focused on the intersection of Software Engineering and Space Situational Awareness (SSA).*
