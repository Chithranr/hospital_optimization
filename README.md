# Quantum-Enhanced Emergency Hospital Optimization System

CMNR Quantum Emergency Dashboard is a Phase 1 MVP hackathon project that simulates emergency hospital resource allocation using a Python Flask backend and a futuristic frontend.

## Tech Stack
- Frontend: HTML5, CSS3, JavaScript, Bootstrap
- Backend: Python Flask
- Database: MySQL
- Quantum Layer: Qiskit simulator
- Charts: Chart.js
- Map: Leaflet.js

## Project Structure
```
frontend/
  index.html
  style.css
  app.js
backend/
  app.py
  qiskit_optimizer.py
  database.py
  routes/
    api.py
    __init__.py
database/
  hospital.sql
requirements.txt
```

## Setup
1. Create the MySQL database and tables using `database/hospital.sql`.
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Configure database credentials using environment variables or defaults:
   - `DB_HOST`
   - `DB_PORT`
   - `DB_USER`
   - `DB_PASSWORD`
   - `DB_NAME`
4. Run the Flask backend from the `backend` folder:
   ```bash
   cd backend
   python app.py
   ```
5. Start the React frontend from the `medisync-frontend` folder:
   ```bash
   cd medisync-frontend
   npm install
   npm start
   ```

## API Testing
- Use Postman, browser, or Thunder Client to verify endpoint responses.
- Example backend endpoints:
  - `http://127.0.0.1:5000/`
  - `http://127.0.0.1:5000/api/hospitals`
  - `http://127.0.0.1:5000/api/patients`
  - `http://127.0.0.1:5000/api/alerts`
  - `http://127.0.0.1:5000/api/analytics/icu-utilization`
  - `http://127.0.0.1:5000/api/optimize`

> The JSON shown at `http://127.0.0.1:5000` is NOT an error. It means the Flask backend is running successfully and APIs are available.

## Features
- Dashboard cards and animated counters
- Hospital resource management
- Emergency patient intake form
- Smart hospital recommendation engine
- Qiskit-based quantum-inspired optimization
- ICU utilization and hospital load charts
- Emergency severity distribution
- Hospital heatmap visualization
