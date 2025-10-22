import { useState } from 'react'
import './App.css'

const ACCESS_KEY = import.meta.env.VITE_APP_ACCESS_KEY;

function App() {
  const [NasaImage, setNasaImage] = useState(null); 
  const [counter, setCounter] = useState(Math.floor(Math.random() * 10))
  const [visited, setVisited] = useState()
  const [bannedCenters, setBannedCenters] = useState([]);
  const [bannedPhotographers, setBannedPhotographers] = useState([]);
  const [bannedDates, setBannedDates] = useState([]);
 
  const discover = (e) => {
    e.preventDefault(); 
    const query = makeQuery();
    callAPI(query).catch(console.error);
  }
const callAPI = async (query) => {
  try {
    const response = await fetch(query);
    const json = await response.json();

    const items = json?.collection?.items ?? [];
    const len = items.length;

    if (len === 0) {
      alert("No items returned from API");
      return;
    }

    // helper to pick a valid random index
    const pickRandomIndex = () => Math.floor(Math.random() * len);

    // Try to find an item that is not banned and has a usable link.
    // Limit attempts to avoid infinite loop if everything is banned.
    const MAX_ATTEMPTS = Math.max(10, Math.floor(len * 0.25)); // at least 10 attempts or 25% of list
    let attempts = 0;
    let idx = pickRandomIndex();
    let item = items[idx];

    const isBannedOrInvalid = (it) => {
      if (!it) return true;
      const data0 = it.data?.[0] ?? {};
      const link0 = it.links?.[0] ?? null;

      // If no link or no href, treat as invalid
      if (!link0 || !link0.href) return true;

      // Check banned lists (ensure data fields exist)
      const centerVal = data0.center ?? "";
      const photographerVal = data0.photographer ?? "";
      const dateVal = data0.date_created ?? "";

      return (
        bannedCenters.includes(centerVal) ||
        bannedPhotographers.includes(photographerVal) ||
        bannedDates.includes(dateVal)
      );
    };

    // If initial pick is banned/invalid, loop until we find a good one or run out of attempts
    while (isBannedOrInvalid(item) && attempts < MAX_ATTEMPTS) {
      attempts += 1;
      idx = pickRandomIndex();
      item = items[idx];
    }

    if (isBannedOrInvalid(item)) {
      // No suitable image found after attempts
      alert("Could not find a suitable image (all results are banned or invalid).");
      return;
    }

    // Found a valid item — update state
    setCounter(idx);
    setNasaImage(item);

  } catch (err) {
    console.error("Failed to fetch/parse API:", err);
    alert("Error fetching images");
  }
};


  const makeQuery = () => {
    return `https://images-api.nasa.gov/search?media_type=image`;
  };
    
const handleClick = (param, string) => {
  const value = string
  if (param === "center") {
    if (bannedCenters.includes(value)) {
      // remove it
      setBannedCenters(bannedCenters.filter((item) => item !== value));
    } else {
      // add it
      setBannedCenters([...bannedCenters, value]);
    }
  }

  else if (param === "photographer") {
    if (bannedPhotographers.includes(value)) {
      setBannedPhotographers(bannedPhotographers.filter((item) => item !== value));
    } else {
      setBannedPhotographers([...bannedPhotographers, value]);
    }
  }

  else if (param === "date") {
    if (bannedDates.includes(value)) {
      setBannedDates(bannedDates.filter((item) => item !== value));
    } else {
      setBannedDates([...bannedDates, value]);
    }
  }
};

  return (
    <div>
      <h1>Nasa API</h1>
      <button className = "discover" type="button" onClick={discover}>DISCOVER!</button>
      <h2>Select an attribute to ban it</h2>
      <div className="ImageDetails">
        {NasaImage?<button type="button" onClick={() => handleClick("center",NasaImage.data[0].center )}>Center: {NasaImage.data[0].center? NasaImage.data[0].center: "N/A"}</button> : <></>}
        {NasaImage?<button type="button" onClick={() => handleClick("photographer", NasaImage.data[0].photographer)}>Photographer: {NasaImage.data[0].photographer? NasaImage.data[0].photographer : "N/A" }</button> : <></>}
        {NasaImage?<button type="button" onClick={() => handleClick("date", NasaImage.data[0].date_created)}>Date: {NasaImage.data[0].date_created? NasaImage.data[0].date_created : "N/A" }</button> : <></>}
      </div>
      {NasaImage?<h2>Title: {NasaImage.data[0].title? NasaImage.data[0].title : "N/A" }</h2> : <></>}
        {NasaImage?<img
        className="NasaImage"
        src={NasaImage.links[0].href}
        alt="Screenshot returned"
      />: <></>}
      {NasaImage?<p> {NasaImage.data[0].description? NasaImage.data[0].description : "N/A"  }</p> : <></>}
<h3>Banned Centers</h3>
{bannedCenters.map((item) =>(
  <button type="Button" onClick={() => handleClick("center", item)}> {item}</button>
)
  )}
  <h3>Banned Photographers</h3>
{bannedPhotographers.map((item) =>(
  <button type="Button" onClick={() => handleClick("photographer", item)}> {item}</button>
)
  )}
<h3>Banned Dates</h3>
{bannedDates.map((item) =>(
  <button type="Button" onClick={() => handleClick("date", item)}> {item}</button>
)
  )}
    </div>
  )
}

export default App
