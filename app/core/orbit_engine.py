import requests
from sgp4.api import Satrec, jday
from datetime import datetime, timedelta
import time

# Celestrak Kategorileri
SOURCES = {
    "ISS": "https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=tle",
    "STARLINK": "https://celestrak.org/NORAD/elements/gp.php?GROUP=starlink&FORMAT=tle",
    "GPS": "https://celestrak.org/NORAD/elements/gp.php?GROUP=gps-ops&FORMAT=tle",
    "WEATHER": "https://celestrak.org/NORAD/elements/gp.php?GROUP=weather&FORMAT=tle",
    "SCIENCE": "https://celestrak.org/NORAD/elements/gp.php?GROUP=science&FORMAT=tle"
}

# Önbellek Ayarları (1 saat)
TLE_CACHE = {}
CACHE_DURATION = 3600 

# API Çökerse kullanılacak Fallback Verileri
FALLBACK_DATA = {
    "ISS": [{"name": "ISS (ZARYA) [OFFLINE]", "line1": "1 25544U 98067A   24096.53982639  .00018158  00000-0  32938-3 0  9997", "line2": "2 25544  51.6397 101.4072 0005232  31.5471  89.4716 15.49603517447441"}],
    "GPS": [{"name": "GPS BIIA-21 (PRN 09) [OFFLINE]", "line1": "1 22700U 93042A   24096.52085714 -.00000041  00000-0  00000-0 0  9993", "line2": "2 22700  55.4357  84.5323 0150937 259.9829 104.9926  2.00565813225893"}],
    "STARLINK": [{"name": "STARLINK-1007 [OFFLINE]", "line1": "1 44713U 19074A   24096.41667824  .00005700  00000-0  44158-3 0  9992", "line2": "2 44713  53.0543 148.0673 0001309  93.1895 266.9205 15.06400300238128"}]
}

def get_tle_data(category="ISS"):
    current_time = time.time()
    
    if category in TLE_CACHE and (current_time - TLE_CACHE[category]['time']) < CACHE_DURATION:
        return TLE_CACHE[category]['data']

    try:
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
        url = SOURCES.get(category, SOURCES["ISS"])
        response = requests.get(url, headers=headers, timeout=7)
        response.raise_for_status() 
        
        lines = response.text.strip().split('\n')
        satellites = []
        for i in range(0, len(lines) - 2, 3):
            satellites.append({
                "name": lines[i].strip(),
                "line1": lines[i+1].strip(),
                "line2": lines[i+2].strip()
            })
            
        result = satellites[:70] if category in ["STARLINK", "WEATHER", "SCIENCE"] else satellites
        TLE_CACHE[category] = {'time': current_time, 'data': result}
        return result

    except Exception as e:
        print(f"API Error ({category}): {e}. Using fallback.")
        return FALLBACK_DATA.get(category, FALLBACK_DATA["ISS"])

def calculate_position(tle_line1, tle_line2, minutes_offset=0):
    try:
        satellite = Satrec.twoline2rv(tle_line1, tle_line2)
        target_time = datetime.utcnow() + timedelta(minutes=minutes_offset)
        jd, fr = jday(target_time.year, target_time.month, target_time.day, 
                      target_time.hour, target_time.minute, target_time.second)
        error_code, position, velocity = satellite.sgp4(jd, fr)
        if error_code == 0:
            return {"x": position[0], "y": position[1], "z": position[2]}
        return None
    except Exception:
        return None