import React, { useState, useEffect } from "react";
import "./App.css";

const API_URL = "https://api.thedogapi.com/v1/images/search";

const TrippinOnDawgs = () => {
  const [dogImage, setDogImage] = useState(null);
  const [breed, setBreed] = useState("");
  const [bannedBreeds, setBannedBreeds] = useState([]);
  const [seenDogs, setSeenDogs] = useState([]);

  // Fetch a new dog image
  const fetchDogImage = async () => {
    let attempt = 0;
    while (attempt < 10) { // Prevent infinite loop
      try {
        const response = await fetch(API_URL);
        const data = await response.json();
        const imageUrl = data.message;

        // Extract breed from the image URL
        const breedPath = imageUrl.split("/")[4];
        const breedName = breedPath.includes("-")
          ? breedPath.split("-").reverse().join(" ")
          : breedPath;

        // If breed is banned, try fetching again
        if (!bannedBreeds.includes(breedName)) {
          setDogImage(imageUrl);
          setBreed(breedName);

          // Add to "Seen" list if not already there
          if (!seenDogs.some((dog) => dog.breed === breedName)) {
            setSeenDogs([...seenDogs, { breed: breedName, image: imageUrl }]);
          }
          return; // Exit loop if a valid dog is found
        }
      } catch (error) {
        console.error("Error fetching the dog image:", error);
      }
      attempt++;
    }
  };

  // Ban breed handler
  const banBreed = () => {
    if (breed && !bannedBreeds.includes(breed)) {
      setBannedBreeds([...bannedBreeds, breed]);
      fetchDogImage(); // Fetch a new image immediately
    }
  };

  // Remove breed from the ban list
  const removeBan = (breedToRemove) => {
    setBannedBreeds(bannedBreeds.filter((b) => b !== breedToRemove));
  };

  useEffect(() => {
    fetchDogImage();
  }, []);

  return (
    <div className="container">
      {/* Seen Dogs Sidebar */}
      <div className="history-sidebar">
        <h2>Who Have We Seen So Far?</h2>
        {seenDogs.length === 0 ? (
          <p>No dogs seen yet</p>
        ) : (
          seenDogs.map((dog, index) => (
            <div key={index} className="seen-dog">
              <img className="seen-dog-img" src={dog.image} alt={dog.breed} />
              <p>{dog.breed}</p>
            </div>
          ))
        )}
      </div>

      {/* Main Content */}
      <div className="whole-page">
        <h1>Trippin' on Dawgs</h1>
        <h2>By: Brianna Chung Z#:23744895</h2>
        <h3>Discover dogs from your wildest dreams!</h3>
        <div className="discover-container">
          <div className="listing-container">
            {dogImage && (
              <>
                <h2>{breed}</h2>
                <img className="dog-pic" src={dogImage} alt="Random Dog" />
                <div className="buttons">
                  <button onClick={banBreed} className="ban-button">
                    🚫 Ban {breed}
                  </button>
                </div>
              </>
            )}
          </div>
          <button onClick={fetchDogImage} className="discover-btn">
            🔀 Discover!
          </button>
        </div>
      </div>

      {/* Ban List Sidebar */}
      <div className="sideNav">
        <h2>Ban List</h2>
        <h4>Breeds you have banned:</h4>
        {bannedBreeds.length === 0 ? (
          <p>No breeds banned yet</p>
        ) : (
          bannedBreeds.map((banned, index) => (
            <button key={index} className="banned-buttons" onClick={() => removeBan(banned)}>
              {banned} ❌
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default TrippinOnDawgs;
