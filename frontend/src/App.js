import React, { useState } from "react";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first!");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://127.0.0.1:8000/predict/", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error("Error uploading file:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <h1>FoodVision AI 🍕🥗🍔</h1>
      <input type="file" onChange={handleFileChange} accept="image/*" />
      <button onClick={handleUpload} disabled={loading}>
        {loading ? "Processing..." : "Upload & Predict"}
      </button>

      {result && (
        <div className="result">
          <h2>Prediction Result:</h2>
          {result.predictions && result.predictions.length > 0 ? (
            result.predictions.map((item, index) => (
              <div key={index}>
                <h3>{item.food}</h3>
                <p>Calories: {item.nutrition.calories}</p>
                <p>Protein: {item.nutrition.protein}g</p>
                <p>Carbs: {item.nutrition.carbs}g</p>
                <p>Fat: {item.nutrition.fat}g</p>
                <p>Allergens: {item.nutrition.allergens.join(", ") || "None"}</p>
              </div>
            ))
          ) : (
            <p>No food detected.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
