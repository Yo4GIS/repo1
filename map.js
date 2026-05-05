// Initialize Map
const map = L.map('map').setView([20.5937, 78.9629], 5); // Center of India
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

var marker=null;

document.getElementById('searchBtn').addEventListener('click', async () => {
    const pin = document.getElementById('pincodeInput').value;
    const resultsDiv = document.getElementById('results');
    
    if (pin.length !== 6) {
        //alert("Please enter a valid 6-digit pin code.");
        toastr.error('Please enter a valid 6-digit pin code.', 'Error');
        return;
    }

    resultsDiv.innerHTML = "Searching...";

    try {
        let url='https://api.zippopotam.us/in/';
        const response = await fetch(`https://api.zippopotam.us/in/${pin}`);
        const data = await response.json();

        if (data) {
            resultsDiv.innerHTML = "";
           



            
            const offices = data.places;
            console.log(offices);

            


            offices.forEach(office => {
                const div = document.createElement('div');
                div.className = 'location-item';
                div.innerHTML = `
                    <span><strong>${office['place name']}</strong><br><small>${office['state']}</small></span>
                     <button title='Display on Google' onclick="DisplayOnGoogle(${office.latitude},${office.longitude}, '${office['place name']}')">
                        <i class="fa-solid fa-globe"></i>
                    </button>
                    <button title='Zoom To Location' onclick="zoomToPnt(${office.latitude},${office.longitude}, '${office['place name']}')">
                     <i class="fas fa-location-arrow"></i>    
                   
                    </button>
                `;
                resultsDiv.appendChild(div);
             });

        } else {
            resultsDiv.innerHTML = "No results found.";
        }
    } catch (error) {
        resultsDiv.innerHTML = "Error fetching data.";
    }
});


async function DisplayOnGoogle(lat,lng,name) {
     const latLng = [lat, lng];
    console.log(latLng);
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    
    // Open the URL in a new browser tab
    window.open(url, '_blank');
}


async function zoomToPnt(lat,lng,name) {
    
    const latLng = [lat, lng];
    console.log(latLng);
     map.flyTo([lat, lng], 16);
     let temp = "Loading...";
    try {
        const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`);
        const weatherData = await weatherRes.json();
        console.log(weatherData);
        temp = weatherData.current_weather.temperature + "°C";
    } catch (error) {
        temp = "N/A";
        console.error("Weather fetch failed:", error);
    }


        
    //     map.setView(latLng, 14);
        if (marker) map.removeLayer(marker);
        // Define the styled popup content
       const popupContent = `
        <div class="custom-popup">
            <div class="popup-header">Location Details</div>
            <div class="popup-body">
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Temperature:</strong> <span style="color: #ffcc00;">${temp}</span></p>
            </div>
            <div class="popup-footer">
                <i class="fas fa-map-pin"></i> Coordinates: ${parseFloat(lat).toFixed(4)}, ${parseFloat(lng).toFixed(4)}
            </div>
        </div>
    `;

        marker = L.marker(latLng).addTo(map)
            .bindPopup(popupContent, { maxWidth: 250 })
            .openPopup();

}

// Function to navigate map using Geocoding
async function goToLocation(address) {
    const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${address}`);
    const geoData = await geoRes.json();

    if (geoData.length > 0) {
        const { lat, lon } = geoData[0];
        map.setView([lat, lon], 13);
        
        if (marker) map.removeLayer(marker);
        marker = L.marker([lat, lon]).addTo(map)
            .bindPopup(address)
            .openPopup();
    } else {
        alert("Location coordinates not found.");
    }
}