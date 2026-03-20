import React, { useState, useEffect, useCallback, useRef } from "react";
import "./App.css";

const API_URL = "https://api.thedogapi.com/v1/images/search?limit=1";

const TrippinOnDawgs = () => {
  const [currentDog, setCurrentDog] = useState(null);
  const [bannedAttributes, setBannedAttributes] = useState([]);
  const [seenDogs, setSeenDogs] = useState([]);
  const [hasStarted, setHasStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const skipBanEnforcementOnceRef = useRef(false);

  const normalizeBreedName = (breedName) => {
    if (!breedName) return "Unknown Breed";
    return breedName;
  };

  // Fetch one random dog result with consistent attributes
  const fetchDogImage = useCallback(async () => {
    setIsLoading(true);
    let attempt = 0;
    while (attempt < 25) {
      try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Failed API request");
        const data = await response.json();
        const dogResult = data?.[0];

        if (!dogResult?.id) {
          attempt++;
          continue;
        }

        // Image search can omit breed metadata, so fetch full image details by id.
        const detailsResponse = await fetch(`https://api.thedogapi.com/v1/images/${dogResult.id}`);
        if (!detailsResponse.ok) throw new Error("Failed details request");
        const detailsData = await detailsResponse.json();
        const breedData = detailsData?.breeds?.[0];

        if (!dogResult?.url || !breedData) {
          attempt++;
          continue;
        }

        const result = {
          image: dogResult.url,
          breed: normalizeBreedName(breedData.name),
          temperament: breedData.temperament || "Unknown Temperament",
          lifeSpan: breedData.life_span || "Unknown Lifespan",
        };

        const attributeValues = [result.breed, result.temperament, result.lifeSpan];
        const hasBannedValue = attributeValues.some((value) =>
          bannedAttributes.includes(value)
        );

        if (!hasBannedValue) {
          setCurrentDog(result);

          // Keep a full session history and add newest result each discover click.
          setSeenDogs((prev) => [
            {
              image: result.image,
              breed: result.breed,
              temperament: result.temperament,
              lifeSpan: result.lifeSpan,
            },
            ...prev,
          ]);
          setIsLoading(false);
          return;
        }
      } catch (error) {
        console.error("Error fetching the dog image:", error);
      }
      attempt++;
    }
    setIsLoading(false);
  }, [bannedAttributes]);

  const handleDiscoverClick = () => {
    setHasStarted(true);
    fetchDogImage();
  };

  const addToBanList = (value) => {
    if (!value || bannedAttributes.includes(value)) return;
    setBannedAttributes((prev) => [...prev, value]);
  };

  const removeBan = (attributeValue) => {
    setBannedAttributes((prev) => prev.filter((value) => value !== attributeValue));
  };

  const toggleBanValue = (value) => {
    if (!value) return;
    if (bannedAttributes.includes(value)) {
      removeBan(value);
      return;
    }
    addToBanList(value);
  };

  const viewDogFromHistory = (dog) => {
    if (!dog) return;

    // Allow manually viewing a saved history item even if it matches the ban list.
    // We skip the next ban-enforcement run so the UI doesn't immediately refetch.
    skipBanEnforcementOnceRef.current = true;
    setHasStarted(true);
    setCurrentDog({
      image: dog.image,
      breed: dog.breed,
      temperament: dog.temperament,
      lifeSpan: dog.lifeSpan,
    });
  };

  useEffect(() => {
    if (!currentDog) return;
    const currentValues = [currentDog.breed, currentDog.temperament, currentDog.lifeSpan];
    const currentIsBanned = currentValues.some((value) => bannedAttributes.includes(value));
    if (currentIsBanned) {
      if (skipBanEnforcementOnceRef.current) {
        skipBanEnforcementOnceRef.current = false;
        return;
      }
      fetchDogImage();
    }
  }, [bannedAttributes, currentDog, fetchDogImage]);

  return (
    <div className="container">
      {/* Seen Dogs Sidebar */}
      {hasStarted && (
        <div className="history-sidebar">
          <h2>Session History</h2>
          {seenDogs.length === 0 ? (
            <p>No dogs seen yet</p>
          ) : (
            seenDogs.map((dog, index) => (
              <div key={index} className="seen-dog">
                <img className="seen-dog-img" src={dog.image} alt={dog.breed} />
                <button
                  className="attribute-buttons"
                  onClick={() => viewDogFromHistory(dog)}
                  title="View this dog again"
                  type="button"
                >
                  Breed: {dog.breed}
                </button>
                <button
                  className="attribute-buttons"
                  onClick={() => toggleBanValue(dog.temperament)}
                  title="Click to add/remove from ban list"
                  type="button"
                >
                  Temperament: {dog.temperament}
                </button>
                <button
                  className="attribute-buttons"
                  onClick={() => toggleBanValue(dog.lifeSpan)}
                  title="Click to add/remove from ban list"
                  type="button"
                >
                  Life Span: {dog.lifeSpan}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Main Content */}
      <div className="whole-page">
        <h1>Trippin' on Dawgs!</h1>
        <h2>By: Brianna Chung Z#:23744895</h2>
        <h3>Discover dogs from your wildest dreams!</h3>
        <div className="discover-container">
          <div className="listing-container">
            {!hasStarted && (
              <p className="cover-note">Click Discover to start your dog journey.</p>
            )}
            {isLoading && <p>Loading a new pup...</p>}
            {hasStarted && !isLoading && currentDog && (
              <>
                <img className="dog-pic" src={currentDog.image} alt={currentDog.breed} />
                <div className="buttons">
                  <button
                    onClick={() => toggleBanValue(currentDog.breed)}
                    className="attribute-buttons"
                  >
                    Breed: {currentDog.breed}
                  </button>
                  <button
                    onClick={() => toggleBanValue(currentDog.temperament)}
                    className="attribute-buttons"
                  >
                    Temperament: {currentDog.temperament}
                  </button>
                  <button
                    onClick={() => toggleBanValue(currentDog.lifeSpan)}
                    className="attribute-buttons"
                  >
                    Life Span: {currentDog.lifeSpan}
                  </button>
                </div>
                <div className="buttons">
                  <p>Click any attribute to add/remove it from ban list.</p>
                </div>
              </>
            )}
          </div>
          <button onClick={handleDiscoverClick} className="discover-btn">
            🔀 Discover!
          </button>
        </div>
      </div>

      {/* Ban List Sidebar */}
      <div className="sideNav">
        <h2>Ban List</h2>
        <h4>Values you have banned (click one to remove):</h4>
        {bannedAttributes.length === 0 ? (
          <p>No values banned yet</p>
        ) : (
          bannedAttributes.map((banned, index) => (
            <button
              key={index}
              className="banned-buttons"
              onClick={() => removeBan(banned)}
              title="Click to remove from ban list"
            >
              {banned} ❌
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default TrippinOnDawgs;
